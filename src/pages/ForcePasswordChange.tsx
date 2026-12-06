import { signal, Text, View } from "nsh";
import { Button, Input } from "nsh/base";
import { Icon } from "nsh-icon";
import { Moon, Sun } from "nsh-icon-tabler";

import { ApiError } from "../api/client";
import { changeOperatorPassword } from "../api/operator-account";
import { auth } from "../stores/auth";
import { theme } from "../stores/theme";
import { toast } from "../stores/toast";
import { apiErrorMessage } from "../utils/api-error";
import { FormField } from "../components/forms/FormBits";

export function ForcePasswordChange() {
  const user = auth.currentUser();
  const oldPassword = signal("");
  const newPassword = signal("");
  const confirmPassword = signal("");
  const submitting = signal(false);
  const error = signal<string | null>(null);

  async function submit() {
    if (submitting()) {
      return;
    }

    const oldValue = oldPassword();
    const newValue = newPassword();

    if (!oldValue || !newValue || !confirmPassword()) {
      error.set("请完整填写三个密码字段");
      return;
    }
    if (newValue.length < 8) {
      error.set("新密码至少 8 个字符");
      return;
    }
    if (newValue.length > 128) {
      error.set("新密码最多 128 个字符");
      return;
    }
    if (newValue === oldValue) {
      error.set("新密码不能和当前密码相同");
      return;
    }
    if (newValue !== confirmPassword()) {
      error.set("两次输入的新密码不一致");
      return;
    }

    submitting.set(true);
    error.set(null);

    try {
      await changeOperatorPassword(oldValue, newValue);
      toast.success("密码已修改", "请使用新密码重新登录");
      try {
        await auth.signOut();
      } catch {
        // signOut 的 finally 已经清掉本地状态
      }
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 1006) {
        error.set("密码已在其他设备修改，请重新登录");
      } else {
        error.set(
          apiErrorMessage(failure, "修改密码失败", {
            1001: "当前密码不正确",
            1003: "新密码不合法，请检查长度和是否与当前密码相同",
            1007: "尝试次数过多，请 15 分钟后再试",
          }),
        );
        if (failure instanceof ApiError && failure.code === 1002) {
          auth.refresh();
        }
      }
    } finally {
      submitting.set(false);
    }
  }

  async function signOut() {
    if (submitting()) {
      return;
    }
    try {
      await auth.signOut();
    } catch {
      // 本地状态已经清空
    }
  }

  return (
    <View class="relative flex-1 items-center justify-center bg-background px-6">
      <View class="absolute right-4 top-4">
        <Button
          testID="force-password-theme"
          onPress={() => theme.toggle()}
          accessibilityLabel={
            theme.mode() === "dark" ? "切换为白昼秘仪" : "切换为暗夜秘仪"
          }
          class="rounded-md border border-border bg-card px-3 py-1.5 active:bg-muted"
        >
          <View class="flex-row items-center gap-1.5">
            <Icon
              icon={theme.mode() === "dark" ? Sun : Moon}
              size={14}
              class="text-muted-foreground"
            />
            <Text class="text-xs text-muted-foreground">
              {theme.mode() === "dark" ? "白昼" : "夜间"}
            </Text>
          </View>
        </Button>
      </View>

      <View class="w-full max-w-[460px] gap-5 rounded-2xl border border-border bg-card p-8">
        <View class="gap-1.5">
          <Text class="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            首次登录
          </Text>
          <Text class="text-2xl font-semibold text-foreground">
            修改初始密码
          </Text>
          <Text class="text-xs leading-5 text-muted-foreground">
            为了保护账号安全，请先设置一个新密码。修改成功后所有设备都会退出登录。
          </Text>
          {user ? (
            <Text class="text-xs text-muted-foreground">
              当前账号：{user.username}
            </Text>
          ) : null}
        </View>

        <View class="gap-4">
          <FormField label="当前密码">
            <Input
              testID="force-password-old"
              value={oldPassword()}
              onChange={({ value }) => oldPassword.set(value)}
              masked
              autoComplete="current-password"
              placeholder="输入初始密码"
              class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
            />
          </FormField>

          <FormField label="新密码" hint="8–128 个字符">
            <Input
              testID="force-password-new"
              value={newPassword()}
              onChange={({ value }) => newPassword.set(value)}
              masked
              autoComplete="new-password"
              placeholder="输入新密码"
              class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
            />
          </FormField>

          <FormField label="确认新密码">
            <Input
              testID="force-password-confirm"
              value={confirmPassword()}
              onChange={({ value }) => confirmPassword.set(value)}
              masked
              autoComplete="new-password"
              placeholder="再输入一次新密码"
              class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
            />
          </FormField>
        </View>

        {() =>
          error() === null ? null : (
            <Text class="text-sm text-destructive">{error()}</Text>
          )
        }

        <View class="gap-2">
          <Button
            testID="force-password-submit"
            onPress={submit}
            disabled={submitting()}
            busy={submitting()}
            class="items-center rounded-lg bg-primary px-4 py-3 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
          >
            <Text class="text-sm font-semibold text-primary-foreground">
              {submitting() ? "修改中…" : "修改并重新登录"}
            </Text>
          </Button>

          <Button
            testID="force-password-signout"
            onPress={signOut}
            disabled={submitting()}
            class="items-center rounded-lg px-4 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
          >
            <Text class="text-xs text-muted-foreground">退出登录</Text>
          </Button>
        </View>
      </View>
    </View>
  );
}
