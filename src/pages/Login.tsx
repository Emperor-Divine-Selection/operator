import { type InputRef, signal, Text, View } from "nsh";
import { Button, Input } from "nsh/base";
import { Icon } from "nsh-icon";
import { Eye, EyeOff, Moon, Sparkles, Sun } from "nsh-icon-tabler";

import { ApiError } from "../api/client";
import { auth } from "../stores/auth";
import { theme } from "../stores/theme";

function loginErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === 1001) {
      return "用户名或密码错误";
    }
    if (error.code === 1002) {
      return "账号不可用，请联系管理员";
    }
    if (error.code === 1003) {
      return "用户名或密码格式不正确";
    }
  }
  return "登录失败，请检查运营服务是否启动";
}

export function Login() {
  const username = signal("");
  const password = signal("");
  const passwordVisible = signal(false);
  const submitting = signal(false);
  const error = signal<string | null>(null);

  let passwordInput!: InputRef;

  async function submit() {
    if (submitting()) {
      return;
    }

    const name = username().trim();
    if (!name || !password()) {
      error.set("请输入用户名和密码");
      return;
    }

    submitting.set(true);
    error.set(null);

    try {
      await auth.signIn(name, password());
    } catch (failure) {
      error.set(loginErrorMessage(failure));
    } finally {
      submitting.set(false);
    }
  }

  return (
    <View class="relative flex-1 items-center justify-center overflow-hidden bg-background px-6">
      <View
        style={{ pointerEvents: "none" }}
        class="absolute inset-0 items-center justify-center opacity-40"
      >
        <View class="h-[620px] w-[620px] rounded-full border border-border" />
        <View class="absolute h-[460px] w-[460px] rounded-full border border-primary" />
        <View class="absolute h-[300px] w-[300px] rotate-45 border border-accent" />
        <View class="absolute h-[8px] w-[8px] rounded-full bg-primary" />
      </View>

      <View class="absolute right-4 top-4">
        <Button
          onPress={() => theme.toggle()}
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

      <View class="w-full max-w-[420px] gap-6 rounded-2xl border border-border bg-card p-8">
        <View class="items-center gap-2">
          <Text class="text-[11px] uppercase tracking-[0.5em] text-muted-foreground">
            runeshop
          </Text>
          <Text class="text-3xl font-semibold tracking-[0.2em] text-foreground">
            ARCANA
          </Text>
          <Text class="text-xs tracking-[0.3em] text-primary">
            OPERATOR CONSOLE
          </Text>
          <View class="mt-2 flex-row items-center gap-2">
            <View class="h-px w-10 bg-border" />
            <Icon icon={Sparkles} size={12} class="text-accent" />
            <View class="h-px w-10 bg-border" />
          </View>
        </View>

        <View class="gap-4">
          <View class="gap-1.5">
            <Text class="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              用户名
            </Text>
            <Input
              value={username()}
              onChange={({ value }) => username.set(value)}
              placeholder="请输入用户名"
              autoFocus
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmit={() => passwordInput.focus()}
              class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
            />
          </View>

          <View class="gap-1.5">
            <Text class="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              密码
            </Text>
            <View class="relative">
              <Input
                ref={passwordInput}
                value={password()}
                onChange={({ value }) => password.set(value)}
                masked={!passwordVisible()}
                placeholder="输入密码"
                autoComplete="current-password"
                returnKeyType="go"
                onSubmit={submit}
                class="rounded-lg border border-border bg-background px-3 py-2.5 pr-10 text-foreground placeholder:text-muted-foreground focus:border-primary"
              />
              <View
                role="button"
                accessibilityLabel={passwordVisible() ? "隐藏密码" : "显示密码"}
                onPress={() => passwordVisible.update((visible) => !visible)}
                class="absolute bottom-0 right-0 top-0 items-center justify-center px-3 active:opacity-60"
              >
                <Icon
                  icon={passwordVisible() ? EyeOff : Eye}
                  size={16}
                  class="text-muted-foreground"
                />
              </View>
            </View>
          </View>
        </View>

        <View class="min-h-5">
          {error() !== null ? (
            <Text class="text-sm text-destructive">{error()}</Text>
          ) : null}
        </View>

        <Button
          onPress={submit}
          disabled={submitting()}
          busy={submitting()}
          class="items-center rounded-lg bg-primary px-4 py-3 active:bg-primary/90 disabled:opacity-50"
        >
          <Text class="text-sm font-semibold tracking-[0.2em] text-primary-foreground">
            {submitting() ? "连接中…" : "进入终端"}
          </Text>
        </Button>

        <Text class="text-center text-[11px] tracking-[0.15em] text-muted-foreground">
          仅限授权运营人员
        </Text>
      </View>
    </View>
  );
}
