import { Picker, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh/base";

import { ApiError } from "../api/client";
import {
  changeOperatorPassword,
  deleteOperatorAvatar,
  updateOperatorNickname,
  uploadOperatorAvatar,
} from "../api/operator-account";
import { AccountHero } from "../components/account/AccountHero";
import { ProfilePanel } from "../components/account/ProfilePanel";
import { SecurityPanel } from "../components/account/SecurityPanel";
import { ContentDialog } from "../components/ContentDialog";
import { DialogHeader } from "../components/DialogHeader";
import { auth } from "../stores/auth";
import { toast } from "../stores/toast";
import { apiErrorMessage } from "../utils/api-error";

type AccountSection = "profile" | "security";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

const SECTIONS: { key: AccountSection; label: string }[] = [
  { key: "profile", label: "基本资料" },
  { key: "security", label: "安全设置" },
];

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
      avatarError.set(apiErrorMessage(failure, "头像上传失败"));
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
      avatarError.set(apiErrorMessage(failure, "移除头像失败"));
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
      profileError.set(apiErrorMessage(failure, "昵称更新失败"));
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
        passwordError.set(
          apiErrorMessage(failure, "修改密码失败", {
            1001: "当前密码不正确",
            1003: "新密码不合法，请检查长度和是否与旧密码相同",
            1007: "尝试次数过多，请 15 分钟后再试",
          }),
        );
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
          <AccountHero
            user={user}
            uploading={avatarUploading}
            removing={avatarRemoving}
            error={avatarError}
            onUpload={chooseAvatar}
            onRemove={() => confirmRemove.set(true)}
          />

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
                  <ProfilePanel
                    user={user}
                    nickname={nickname}
                    onNicknameChange={nickname.set}
                    dirty={profileDirty}
                    saving={profileSaving}
                    error={profileError}
                    onSave={saveProfile}
                  />
                ) : (
                  <SecurityPanel
                    oldPassword={oldPassword}
                    newPassword={newPassword}
                    confirmPassword={confirmPassword}
                    onOldPasswordChange={oldPassword.set}
                    onNewPasswordChange={newPassword.set}
                    onConfirmPasswordChange={confirmPassword.set}
                    saving={passwordSaving}
                    error={passwordError}
                    onSave={savePassword}
                  />
                )
              }
            </View>
          </View>
        </View>
      </Scroll>

      {() =>
        confirmRemove() ? (
          <ContentDialog
            open
            onOpenChange={(open) => {
              if (!open) {
                confirmRemove.set(false);
              }
            }}
            closeOnEscape={!avatarRemoving()}
            closeOnBackdropPress={!avatarRemoving()}
            class="gap-4 rounded-2xl border border-border bg-card p-6"
          >
            <DialogHeader
              title="移除头像"
              description="移除后将显示昵称首字，可以随时重新上传。"
              closeTestID="account-avatar-close"
              disabled={avatarRemoving()}
              onClose={() => {
                if (!avatarRemoving()) {
                  confirmRemove.set(false);
                }
              }}
            />

            {() =>
              avatarError() === null ? null : (
                <Text class="text-sm text-destructive">
                  {avatarError()}
                </Text>
              )
            }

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
        ) : null
      }
    </View>
  );
}
