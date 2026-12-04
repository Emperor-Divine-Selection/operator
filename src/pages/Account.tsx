import { Picker, Scroll, signal, Text, type JSX, View } from "nsh";
import { Button, Input, Tooltip } from "nsh/base";

import { ApiError } from "../api/client";
import {
  changeOperatorPassword,
  deleteOperatorAvatar,
  updateOperatorNickname,
  uploadOperatorAvatar,
} from "../api/operator-account";
import { ContentDialog } from "../components/ContentDialog";
import { UserAvatar } from "../components/UserAvatar";
import { auth } from "../stores/auth";
import { toast } from "../stores/toast";
import {
  displayName,
  permissionLabel,
  roleLabel,
} from "../utils/operator";

type AccountSection = "profile" | "security";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

const SECTIONS: { key: AccountSection; label: string }[] = [
  { key: "profile", label: "基本资料" },
  { key: "security", label: "安全设置" },
];

function FormRow(props: {
  label: string;
  hint?: string;
  children?: JSX.Element;
}) {
  return (
    <View class="flex-row items-start gap-4">
      <View class="w-24 shrink-0 gap-0.5 pt-2.5">
        <Text class="text-xs text-muted-foreground">{props.label}</Text>
        {props.hint ? (
          <Text class="text-[10px] text-muted-foreground/60">
            {props.hint}
          </Text>
        ) : null}
      </View>
      <View class="flex-1">{props.children}</View>
    </View>
  );
}

function MetaField(props: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <View class="gap-0.5">
      <Text class="text-[10px] text-muted-foreground">{props.label}</Text>
      <Text
        class={
          props.mono
            ? "font-mono text-[11px] text-foreground"
            : "text-xs text-foreground"
        }
      >
        {props.value || "—"}
      </Text>
    </View>
  );
}

function accountErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (error.code === 1001) {
      return "当前密码不正确";
    }
    if (error.code === 1002) {
      return "登录已失效，请重新登录";
    }
    if (error.code === 1003) {
      return error.message || "提交的内容不合法";
    }
    if (error.code === 1006) {
      return "状态已变化，请刷新后重试";
    }
    if (error.code === 1007) {
      return "尝试次数过多，请 15 分钟后再试";
    }
    if (error.message) {
      return error.message;
    }
  }

  return fallback;
}

export function Account() {
  const initialUser = auth.currentUser();

  const section = signal<AccountSection>("profile");
  const nickname = signal(initialUser?.nickname ?? "");

  const avatarUploading = signal(false);
  const avatarRemoving = signal(false);
  const confirmRemove = signal(false);
  const avatarError = signal<string | null>(null);

  const profileSaving = signal(false);
  const profileError = signal<string | null>(null);

  const oldPassword = signal("");
  const newPassword = signal("");
  const confirmPassword = signal("");
  const passwordSaving = signal(false);
  const passwordError = signal<string | null>(null);

  const user = () => auth.currentUser();

  const profileDirty = () => {
    const current = user();
    return nickname().trim() !== (current?.nickname ?? "").trim();
  };

  async function chooseAvatar() {
    if (avatarUploading() || avatarRemoving()) {
      return;
    }

    avatarError.set(null);

    let picked;
    try {
      picked = await Picker.pickImages({
        multiple: false,
        maxDimension: 1024,
        quality: 0.9,
      });
    } catch {
      avatarError.set("无法打开图片选择器");
      return;
    }

    const image = picked[0];
    if (image === undefined) {
      return;
    }

    if (image.file.size > MAX_AVATAR_BYTES) {
      avatarError.set("图片不能超过 5 MB");
      return;
    }

    avatarUploading.set(true);
    try {
      const url = await uploadOperatorAvatar(image.file);
      auth.patchUser({ avatar_url: url });
      toast.success("头像已更新");
    } catch (failure) {
      avatarError.set(accountErrorMessage(failure, "头像上传失败"));
      if (failure instanceof ApiError && failure.code === 1002) {
        auth.refresh();
      }
    } finally {
      avatarUploading.set(false);
    }
  }

  async function removeAvatar() {
    if (avatarUploading() || avatarRemoving()) {
      return;
    }

    avatarRemoving.set(true);
    avatarError.set(null);

    try {
      await deleteOperatorAvatar();
      auth.patchUser({ avatar_url: "" });
      confirmRemove.set(false);
      toast.success("头像已移除");
    } catch (failure) {
      avatarError.set(accountErrorMessage(failure, "移除头像失败"));
      if (failure instanceof ApiError && failure.code === 1002) {
        auth.refresh();
      }
    } finally {
      avatarRemoving.set(false);
    }
  }

  async function saveProfile() {
    if (profileSaving() || !profileDirty()) {
      return;
    }

    const value = nickname().trim();
    if (value.length > 0 && value.length < 2) {
      profileError.set("昵称至少 2 个字符");
      return;
    }
    if (value.length > 32) {
      profileError.set("昵称最多 32 个字符");
      return;
    }

    profileSaving.set(true);
    profileError.set(null);

    try {
      const saved = await updateOperatorNickname(value);
      auth.patchUser({ nickname: saved });
      nickname.set(saved);
      toast.success("昵称已更新");
    } catch (failure) {
      profileError.set(accountErrorMessage(failure, "昵称更新失败"));
      if (failure instanceof ApiError && failure.code === 1002) {
        auth.refresh();
      }
    } finally {
      profileSaving.set(false);
    }
  }

  async function savePassword() {
    if (passwordSaving()) {
      return;
    }

    const oldValue = oldPassword();
    const newValue = newPassword();

    if (!oldValue || !newValue || !confirmPassword()) {
      passwordError.set("请完整填写三个密码字段");
      return;
    }
    if (newValue.length < 8) {
      passwordError.set("新密码至少 8 个字符");
      return;
    }
    if (newValue.length > 128) {
      passwordError.set("新密码最多 128 个字符");
      return;
    }
    if (newValue === oldValue) {
      passwordError.set("新密码不能和当前密码相同");
      return;
    }
    if (newValue !== confirmPassword()) {
      passwordError.set("两次输入的新密码不一致");
      return;
    }

    passwordSaving.set(true);
    passwordError.set(null);

    try {
      await changeOperatorPassword(oldValue, newValue);
      toast.success("密码已修改", "所有设备已退出登录，请用新密码重新登录");

      try {
        await auth.signOut();
      } catch {
        // signOut 的 finally 已经清掉本地状态
      }
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 1006) {
        passwordError.set("密码已在其他设备修改，请重新登录");
        auth.refresh();
      } else {
        passwordError.set(accountErrorMessage(failure, "修改密码失败"));
        if (failure instanceof ApiError && failure.code === 1002) {
          auth.refresh();
        }
      }
    } finally {
      passwordSaving.set(false);
    }
  }

  return (
    <View class="w-full flex-1 gap-5 bg-background p-6">
      <View class="gap-1">
        <Text class="text-2xl font-semibold tracking-[0.04em] text-foreground">
          个人中心
        </Text>
        <Text class="text-xs text-muted-foreground">
          管理账号资料与登录安全
        </Text>
      </View>

      <Scroll class="flex-1">
        <View class="gap-5 pb-2">
          <View class="flex-row items-center justify-between rounded-xl border border-border bg-card px-6 py-5">
            <View class="flex-row items-center gap-4">
              {() => {
                const current = user();
                return current ? (
                  <UserAvatar
                    user={current}
                    class="h-16 w-16"
                    fallbackClass="text-xl"
                  />
                ) : null;
              }}

              <View class="gap-1">
                <View class="flex-row items-center gap-2">
                  <Text class="text-xl font-semibold text-foreground">
                    {() => {
                      const current = user();
                      return current ? displayName(current) : "";
                    }}
                  </Text>
                  <View class="rounded-full border border-border bg-muted px-2 py-0.5">
                    <Text class="text-[10px] text-muted-foreground">
                      {() => {
                        const current = user();
                        return current ? roleLabel(current) : "";
                      }}
                    </Text>
                  </View>
                </View>
                <Text class="text-xs text-muted-foreground">
                  {() => {
                    const current = user();
                    return current
                      ? `${current.username} · ${current.email}`
                      : "";
                  }}
                </Text>
              </View>
            </View>

            <View class="items-end gap-1.5">
              <View class="flex-row items-center gap-2">
                <Button
                  testID="account-upload-avatar"
                  onPress={chooseAvatar}
                  disabled={avatarUploading() || avatarRemoving()}
                  busy={avatarUploading()}
                  class="rounded-md border border-border bg-background px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
                >
                  <Text class="text-xs text-foreground">
                    {avatarUploading() ? "上传中…" : "上传头像"}
                  </Text>
                </Button>

                {() => {
                  const current = user();
                  if (!current?.avatar_url) {
                    return null;
                  }
                  return (
                    <Button
                      testID="account-remove-avatar"
                      onPress={() => confirmRemove.set(true)}
                      disabled={avatarUploading() || avatarRemoving()}
                      class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
                    >
                      <Text class="text-xs text-muted-foreground">移除</Text>
                    </Button>
                  );
                }}
              </View>

              {avatarError() !== null ? (
                <Text class="text-[11px] text-destructive">
                  {avatarError()}
                </Text>
              ) : null}
            </View>
          </View>

          <View class="flex-row items-stretch overflow-hidden rounded-xl border border-border bg-card">
            <View class="w-[180px] shrink-0 border-r border-border p-3">
              <Text class="px-3 pb-2 text-[10px] tracking-[0.2em] text-muted-foreground">
                账号设置
              </Text>

              <Each of={SECTIONS} key={(item) => item.key}>
                {(item) => (
                  <View
                    role="button"
                    testID={`account-section-${item().key}`}
                    accessibilityLabel={item().label}
                    onPress={() => section.set(item().key)}
                    class={
                      section() === item().key
                        ? "rounded-lg bg-muted px-3 py-2.5"
                        : "rounded-lg px-3 py-2.5 hover:bg-muted/60 active:bg-muted"
                    }
                  >
                    <Text
                      class={
                        section() === item().key
                          ? "text-sm font-medium text-foreground"
                          : "text-sm text-muted-foreground"
                      }
                    >
                      {item().label}
                    </Text>
                  </View>
                )}
              </Each>
            </View>

            <View class="flex-1">
              {() =>
                section() === "profile" ? (
                  <View class="gap-6 p-6">
                    <View class="gap-0.5">
                      <Text class="text-sm font-medium text-foreground">
                        基本信息
                      </Text>
                      <Text class="text-[11px] text-muted-foreground">
                        修改昵称，查看平台维护的账号字段
                      </Text>
                    </View>

                    <View class="flex-row items-start gap-8">
                      <View class="max-w-[520px] flex-1 gap-4">
                        <FormRow label="昵称" hint="2–32 个字符">
                          <Input
                            testID="account-nickname"
                            value={nickname()}
                            onChange={({ value }) => nickname.set(value)}
                            placeholder="留空则显示用户名"
                            maxLength={32}
                            class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
                          />
                        </FormRow>

                        <View class="h-px bg-border" />

                        <FormRow label="用户名">
                          <Text class="font-mono text-sm text-foreground">
                            {user()?.username ?? ""}
                          </Text>
                        </FormRow>
                        <FormRow label="邮箱">
                          <Text class="text-sm text-foreground">
                            {user()?.email ?? ""}
                          </Text>
                        </FormRow>
                        <FormRow label="角色">
                          <Text class="text-sm text-foreground">
                            {() => {
                              const current = user();
                              return current
                                ? `${roleLabel(current)}（${current.role}）`
                                : "";
                            }}
                          </Text>
                        </FormRow>

                        {profileError() !== null ? (
                          <Text class="text-xs text-destructive">
                            {profileError()}
                          </Text>
                        ) : null}
                      </View>

                      <View class="w-[300px] shrink-0 gap-3 border-l border-border pl-6">
                        <Text class="text-sm font-medium text-foreground">
                          账号信息
                        </Text>

                        <MetaField
                          label="账号 ID"
                          value={user()?.id ?? ""}
                          mono
                        />
                        <MetaField
                          label="角色代码"
                          value={user()?.role ?? ""}
                          mono
                        />

                        <View class="gap-1">
                          <Text class="text-[10px] text-muted-foreground">
                            权限
                          </Text>
                          {() => {
                            const permissions = user()?.permissions ?? [];
                            if (permissions.length === 0) {
                              return (
                                <Text class="text-xs text-muted-foreground">
                                  —
                                </Text>
                              );
                            }
                            return (
                              <View class="flex-row flex-wrap gap-1">
                                <Each
                                  of={permissions}
                                  key={(permission) => permission}
                                >
                                  {(permission) => (
                                    <View
                                      class="rounded border border-border bg-background px-1.5 py-0.5"
                                      tooltip={
                                        <Tooltip class="rounded-md border border-border bg-popover px-2 py-1 font-mono text-[10px] text-muted-foreground shadow-lg">
                                          {permission()}
                                        </Tooltip>
                                      }
                                    >
                                      <Text class="text-[10px] text-muted-foreground">
                                        {permissionLabel(permission())}
                                      </Text>
                                    </View>
                                  )}
                                </Each>
                              </View>
                            );
                          }}
                        </View>

                        <View class="gap-0.5">
                          <Text class="text-[10px] text-muted-foreground">
                            头像 URL
                          </Text>
                          {() => {
                            const url = user()?.avatar_url;
                            if (!url) {
                              return (
                                <Text class="text-xs text-muted-foreground">
                                  —
                                </Text>
                              );
                            }
                            return (
                              <Text
                                class="truncate font-mono text-[10px] text-muted-foreground"
                                tooltip={
                                  <Tooltip class="max-w-[420px] rounded-md border border-border bg-popover px-2 py-1 font-mono text-[10px] text-muted-foreground shadow-lg">
                                    {url}
                                  </Tooltip>
                                }
                              >
                                {url}
                              </Text>
                            );
                          }}
                        </View>
                      </View>
                    </View>

                    <View class="flex-row items-center justify-between border-t border-border pt-4">
                      <Text class="text-[11px] text-muted-foreground">
                        留空会回退显示用户名
                      </Text>
                      <Button
                        testID="account-save-profile"
                        onPress={saveProfile}
                        disabled={!profileDirty() || profileSaving()}
                        busy={profileSaving()}
                        class="rounded-md bg-primary px-4 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
                      >
                        <Text class="text-xs font-semibold text-primary-foreground">
                          {profileSaving() ? "保存中…" : "保存修改"}
                        </Text>
                      </Button>
                    </View>
                  </View>
                ) : (
                  <View class="gap-6 p-6">
                    <View class="gap-0.5">
                      <Text class="text-sm font-medium text-foreground">
                        修改密码
                      </Text>
                      <Text class="text-[11px] text-muted-foreground">
                        修改成功后所有设备会退出登录
                      </Text>
                    </View>

                    <View class="flex-row items-start gap-8">
                      <View class="max-w-[520px] flex-1 gap-4">
                        <FormRow label="当前密码">
                          <Input
                            testID="account-old-password"
                            value={oldPassword()}
                            onChange={({ value }) => oldPassword.set(value)}
                            masked
                            autoComplete="current-password"
                            placeholder="输入当前密码"
                            class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
                          />
                        </FormRow>

                        <FormRow label="新密码" hint="8–128 个字符">
                          <Input
                            testID="account-new-password"
                            value={newPassword()}
                            onChange={({ value }) => newPassword.set(value)}
                            masked
                            autoComplete="new-password"
                            placeholder="输入新密码"
                            class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
                          />
                        </FormRow>

                        <FormRow label="确认新密码">
                          <Input
                            testID="account-confirm-password"
                            value={confirmPassword()}
                            onChange={({ value }) =>
                              confirmPassword.set(value)
                            }
                            masked
                            autoComplete="new-password"
                            placeholder="再输入一次新密码"
                            class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
                          />
                        </FormRow>

                        {passwordError() !== null ? (
                          <Text class="text-xs text-destructive">
                            {passwordError()}
                          </Text>
                        ) : null}
                      </View>

                      <View class="w-[300px] shrink-0 gap-2 border-l border-border pl-6">
                        <Text class="text-sm font-medium text-foreground">
                          修改后会发生什么
                        </Text>
                        <Text class="text-xs leading-5 text-muted-foreground">
                          • 当前登录会话立即失效
                        </Text>
                        <Text class="text-xs leading-5 text-muted-foreground">
                          • 所有设备需要重新登录
                        </Text>
                        <Text class="text-xs leading-5 text-muted-foreground">
                          • 旧密码不能再用于登录
                        </Text>
                      </View>
                    </View>

                    <View class="flex-row items-center justify-between border-t border-border pt-4">
                      <Text class="text-[11px] text-muted-foreground">
                        新密码 8–128 个字符
                      </Text>
                      <Button
                        testID="account-save-password"
                        onPress={savePassword}
                        disabled={passwordSaving()}
                        busy={passwordSaving()}
                        class="rounded-md bg-primary px-4 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
                      >
                        <Text class="text-xs font-semibold text-primary-foreground">
                          {passwordSaving() ? "修改中…" : "修改密码"}
                        </Text>
                      </Button>
                    </View>
                  </View>
                )
              }
            </View>
          </View>
        </View>
      </Scroll>

      <ContentDialog
        open={confirmRemove()}
        onOpenChange={(open) => {
          if (!open) {
            confirmRemove.set(false);
          }
        }}
        closeOnEscape={!avatarRemoving()}
        closeOnBackdropPress={!avatarRemoving()}
        class="gap-4 rounded-2xl border border-border bg-card p-6"
      >
        <Text class="text-lg text-foreground">移除头像</Text>
        <Text class="text-sm text-muted-foreground">
          移除后将显示昵称首字，可以随时重新上传。
        </Text>

        {avatarError() !== null ? (
          <Text class="text-sm text-destructive">{avatarError()}</Text>
        ) : null}

        <View class="flex-row justify-end gap-2">
          <Button
            onPress={() => confirmRemove.set(false)}
            disabled={avatarRemoving()}
            class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
          >
            <Text class="text-xs text-muted-foreground">取消</Text>
          </Button>
          <Button
            testID="account-confirm-remove-avatar"
            onPress={removeAvatar}
            disabled={avatarRemoving()}
            busy={avatarRemoving()}
            class="rounded-md bg-destructive px-3 py-2 hover:bg-destructive/90 active:bg-destructive/90 disabled:opacity-40"
          >
            <Text class="text-xs font-semibold text-white">
              {avatarRemoving() ? "移除中…" : "确认移除"}
            </Text>
          </Button>
        </View>
      </ContentDialog>
    </View>
  );
}
