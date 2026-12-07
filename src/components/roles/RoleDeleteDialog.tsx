import { signal, Text, View } from "nsh";
import { Button } from "nsh/base";

import type { OperatorRole } from "../../api/types";
import { apiErrorMessage } from "../../utils/api-error";
import { ContentDialog } from "../ContentDialog";
import { DialogHeader } from "../DialogHeader";

export function RoleDeleteDialog(props: {
  role: OperatorRole;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const error = signal<string | null>(null);
  const submitting = signal(false);

  function close() {
    if (!submitting()) {
      props.onClose();
    }
  }

  async function confirm() {
    if (submitting()) {
      return;
    }

    submitting.set(true);
    error.set(null);

    try {
      await props.onConfirm();
    } catch (failure) {
      error.set(
        apiErrorMessage(failure, "删除失败，请稍后重试", {
          1005: "没有管理角色组的权限",
          1006: "角色组里还有账号，不能删除",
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
      class="gap-4 rounded-2xl border border-border bg-card p-6"
    >
      <DialogHeader
        title="删除角色组"
        description={`删除「${props.role.name}」后不可恢复；组里还有账号时会被拒绝。`}
        closeTestID="role-delete-close"
        disabled={submitting()}
        onClose={close}
      />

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
          testID="role-delete-confirm"
          onPress={confirm}
          disabled={submitting()}
          busy={submitting()}
          class="rounded-md bg-destructive px-3 py-2 hover:bg-destructive/90 active:bg-destructive/90 disabled:opacity-40"
        >
          <Text class="text-xs font-semibold text-white">
            {() => (submitting() ? "删除中…" : "确认删除")}
          </Text>
        </Button>
      </View>
    </ContentDialog>
  );
}
