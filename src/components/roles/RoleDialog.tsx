import { Scroll, signal, Text, View } from "nsh";
import { Button, Input } from "nsh/base";
import { Icon } from "nsh-icon";
import { Check } from "nsh-icon-tabler";

import type { OperatorPermission, OperatorRole } from "../../api/types";
import { apiErrorMessage } from "../../utils/api-error";
import { groupPermissions } from "../../utils/permissions";
import { ContentDialog } from "../ContentDialog";
import { FormField } from "../forms/FormBits";

export type RoleDialogSubmit = {
  name: string;
  permissions: string[];
};

export function RoleDialog(props: {
  mode: "create" | "edit";
  role: OperatorRole | null;
  permissions: () => OperatorPermission[];
  onClose: () => void;
  onSubmit: (input: RoleDialogSubmit) => Promise<void>;
}) {
  const name = signal(props.mode === "edit" ? props.role?.name ?? "" : "");
  const selected = signal<string[]>(
    props.mode === "edit"
      ? props.role?.permissions.filter((code) => code !== "*") ?? []
      : [],
  );
  const error = signal<string | null>(null);
  const submitting = signal(false);

  const groups = () => groupPermissions(props.permissions(), true);
  const assignable = () =>
    groups().flatMap((group) =>
      group.permissions.map((permission) => permission.code),
    );
  const allSelected = () => {
    const codes = assignable();
    return (
      codes.length > 0 &&
      codes.every((code) => selected().includes(code))
    );
  };

  function toggle(code: string) {
    if (selected().includes(code)) {
      selected.set(selected().filter((item) => item !== code));
    } else {
      selected.set([...selected(), code]);
    }
    error.set(null);
  }

  function toggleAll() {
    selected.set(allSelected() ? [] : assignable());
    error.set(null);
  }

  function close() {
    if (!submitting()) {
      props.onClose();
    }
  }

  async function submit() {
    if (submitting()) {
      return;
    }

    const value = name().trim();
    if (value.length < 2 || value.length > 32) {
      error.set("角色组名称需要在 2–32 个字符之间");
      return;
    }

    submitting.set(true);
    error.set(null);

    try {
      await props.onSubmit({
        name: value,
        permissions: selected(),
      });
    } catch (failure) {
      error.set(
        apiErrorMessage(failure, "保存失败，请稍后重试", {
          1004: "角色组名称已存在",
          1005: "没有管理角色组的权限",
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
      <View class="gap-1">
        <Text class="text-lg text-foreground">
          {props.mode === "create" ? "新建角色组" : "编辑角色组"}
        </Text>
        <Text class="text-xs leading-5 text-muted-foreground">
          只列出可分配给自建组的权限；平台管理类权限只能由超级管理员拥有。
        </Text>
      </View>

      <FormField label="名称" hint="2–32 个字符">
        <Input
          testID="role-name"
          value={name()}
          onChange={({ value }) => {
            name.set(value);
            error.set(null);
          }}
          placeholder="例如：内容审核"
          maxLength={32}
          class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
        />
      </FormField>

      <View class="gap-2">
        <View class="flex-row items-center justify-between gap-3">
          <Text class="text-xs text-muted-foreground">
            权限 · 已选 {() => selected().length} 项
          </Text>
          <Button
            testID="role-permissions-toggle-all"
            onPress={toggleAll}
            disabled={submitting()}
            class="rounded-md border border-border px-2.5 py-1.5 hover:bg-muted active:bg-muted disabled:opacity-40"
          >
            <Text class="text-[11px] text-muted-foreground">
              {() => (allSelected() ? "清空" : "全选")}
            </Text>
          </Button>
        </View>

        <Scroll class="max-h-[360px] rounded-lg border border-border bg-background/40 p-2">
          <View class="gap-3">
            {() =>
              groups().map((group) => (
                <View class="gap-1">
                  <Text class="px-2 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                    {group.name}
                  </Text>
                  {group.permissions.map((permission) => (
                    <Button
                      testID={`role-permission-${permission.code}`}
                      onPress={() => toggle(permission.code)}
                      disabled={submitting()}
                      accessibilityLabel={`${permission.label}权限`}
                      class="flex-row items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted active:bg-muted disabled:opacity-40"
                    >
                      <View
                        class={
                          selected().includes(permission.code)
                            ? "h-4 w-4 items-center justify-center rounded border border-primary bg-primary"
                            : "h-4 w-4 items-center justify-center rounded border border-border bg-background"
                        }
                      >
                        {() =>
                          selected().includes(permission.code) ? (
                            <Icon
                              icon={Check}
                              size={11}
                              class="text-primary-foreground"
                            />
                          ) : null
                        }
                      </View>
                      <Text class="text-xs text-foreground">
                        {permission.label}
                      </Text>
                    </Button>
                  ))}
                </View>
              ))
            }
          </View>
        </Scroll>
      </View>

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
          testID={
            props.mode === "create" ? "role-create-submit" : "role-edit-submit"
          }
          onPress={submit}
          disabled={submitting()}
          busy={submitting()}
          class="rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
        >
          <Text class="text-xs font-semibold text-primary-foreground">
            {() => (submitting() ? "保存中…" : "保存")}
          </Text>
        </Button>
      </View>
    </ContentDialog>
  );
}
