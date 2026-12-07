import { signal, Text, View } from "nsh";
import { Button, Input, Select } from "nsh/base";

import type { CreateOperatorAccountInput, OperatorRole } from "../../api/types";
import { apiErrorMessage } from "../../utils/api-error";
import { ContentDialog } from "../ContentDialog";
import { DialogHeader } from "../DialogHeader";
import { FormField } from "../forms/FormBits";

const USERNAME_PATTERN = /^[a-z0-9_]+$/i;

export function AccountCreateDialog(props: {
  roles: OperatorRole[];
  onClose: () => void;
  onCreate: (input: CreateOperatorAccountInput) => Promise<void>;
}) {
  const manageableRoles = () =>
    props.roles.filter((role) => !role.is_protected);

  const username = signal("");
  const email = signal("");
  const password = signal("");
  const confirmPassword = signal("");
  const roleId = signal(manageableRoles()[0]?.id ?? "");
  const error = signal<string | null>(null);
  const submitting = signal(false);

  const roleItems = () =>
    manageableRoles().map((role) => ({
      value: role.id,
      title: role.name,
    }));

  const roleLabel = () =>
    manageableRoles().find((role) => role.id === roleId())?.name ??
    "选择角色组";

  function close() {
    if (!submitting()) {
      props.onClose();
    }
  }

  function clearError() {
    error.set(null);
  }

  async function submit() {
    if (submitting()) {
      return;
    }

    const usernameValue = username().trim();
    const emailValue = email().trim();
    const emailParts = emailValue.split("@");
    const passwordLength = Array.from(password()).length;

    if (
      usernameValue.length < 3 ||
      usernameValue.length > 32 ||
      !USERNAME_PATTERN.test(usernameValue)
    ) {
      error.set("用户名需要 3–32 个字符，只能包含字母、数字和下划线");
      return;
    }
    if (
      emailParts.length !== 2 ||
      emailParts[0] === "" ||
      emailParts[1] === "" ||
      emailValue.includes(" ")
    ) {
      error.set("请输入正确的邮箱地址");
      return;
    }
    if (passwordLength < 8 || passwordLength > 128) {
      error.set("密码需要在 8–128 个字符之间");
      return;
    }
    if (password() !== confirmPassword()) {
      error.set("两次输入的密码不一致");
      return;
    }
    if (!roleId()) {
      error.set("请选择角色组");
      return;
    }

    submitting.set(true);
    error.set(null);

    try {
      await props.onCreate({
        username: usernameValue,
        email: emailValue,
        password: password(),
        role_id: roleId(),
      });
    } catch (failure) {
      error.set(
        apiErrorMessage(failure, "创建账号失败，请稍后重试", {
          1004: "用户名或邮箱已被占用",
          1005: "没有管理运营账号的权限",
        }),
      );
    } finally {
      submitting.set(false);
    }
  }

  return (
    <ContentDialog
      open
      onOpenChange={(open) => {
        if (!open) {
          close();
        }
      }}
      closeOnEscape={!submitting()}
      closeOnBackdropPress={!submitting()}
      widthClass="w-[520px]"
      class="gap-4 rounded-2xl border border-border bg-card p-6"
    >
      <DialogHeader
        title="新建运营账号"
        description="创建后账号可以立即登录，但首次登录会要求修改初始密码。"
        closeTestID="account-create-close"
        disabled={submitting()}
        onClose={close}
      />

      <FormField label="用户名" hint="3–32 个字符">
        <Input
          testID="account-username"
          value={username()}
          onChange={({ value }) => {
            username.set(value);
            clearError();
          }}
          placeholder="字母、数字或下划线"
          maxLength={32}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username"
          class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
        />
      </FormField>

      <FormField label="邮箱">
        <Input
          testID="account-email"
          value={email()}
          onChange={({ value }) => {
            email.set(value);
            clearError();
          }}
          placeholder="name@example.com"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
        />
      </FormField>

      <FormField label="初始密码" hint="8–128 个字符">
        <Input
          testID="account-password"
          value={password()}
          onChange={({ value }) => {
            password.set(value);
            clearError();
          }}
          masked
          autoComplete="new-password"
          placeholder="输入初始密码"
          maxLength={128}
          class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
        />
      </FormField>

      <FormField label="确认密码">
        <Input
          testID="account-confirm-password"
          value={confirmPassword()}
          onChange={({ value }) => {
            confirmPassword.set(value);
            clearError();
          }}
          masked
          autoComplete="new-password"
          placeholder="再输入一次初始密码"
          maxLength={128}
          class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
        />
      </FormField>

      <FormField label="角色组" hint="只能选择自建角色组">
        <Select
          items={roleItems()}
          value={roleId()}
          onChange={({ value }) => {
            roleId.set(value ?? "");
            clearError();
          }}
          disabled={manageableRoles().length === 0}
          popupClass="w-[360px] rounded-lg border border-border bg-popover p-1 shadow-lg"
          listClass="gap-0.5"
          itemClass="rounded-md px-2.5 py-2 text-xs text-muted-foreground hover:bg-muted selected:bg-muted selected:text-foreground disabled:opacity-40"
          trigger={
            <View class="flex-row items-center justify-between rounded-lg border border-border bg-background px-3 py-2.5">
              <Text class="text-sm text-foreground">{roleLabel()}</Text>
              <Text class="text-[10px] text-muted-foreground">▾</Text>
            </View>
          }
        />
      </FormField>

      {() =>
        manageableRoles().length === 0 ? (
          <Text class="text-xs text-muted-foreground">
            还没有自建角色组，请先去运营角色组创建。
          </Text>
        ) : null
      }

      {() =>
        error() === null ? null : (
          <Text class="text-sm text-destructive">{error()}</Text>
        )
      }

      <View class="flex-row justify-end gap-2">
        <Button
          onPress={close}
          disabled={submitting()}
          class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
        >
          <Text class="text-xs text-muted-foreground">取消</Text>
        </Button>
        <Button
          testID="account-create-submit"
          onPress={submit}
          disabled={submitting() || manageableRoles().length === 0}
          busy={submitting()}
          class="rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
        >
          <Text class="text-xs font-semibold text-primary-foreground">
            {() => (submitting() ? "创建中…" : "创建账号")}
          </Text>
        </Button>
      </View>
    </ContentDialog>
  );
}
