import { cleanup, signal, Text, View } from "nsh";
import { Button, Input } from "nsh/base";

import type { SpecValue } from "../../api/types";
import { apiErrorMessage } from "../../utils/api-error";
import { ContentDialog } from "../ContentDialog";
import { DialogHeader } from "../DialogHeader";
import { FormField } from "../forms/FormBits";

export type SpecValueDialogMode = "create" | "edit" | "delete";

export type SpecValueSubmit = {
  mode: SpecValueDialogMode;
  valueId: string | null;
  value: string;
  sortOrder: number;
};

export function SpecValueDialog(props: {
  mode: SpecValueDialogMode;
  groupName: string;
  value: SpecValue | null;
  onClose: () => void;
  onSubmit: (input: SpecValueSubmit) => Promise<void>;
}) {
  const rawValue = signal(
    props.mode === "edit" ? props.value?.value ?? "" : "",
  );
  const sort = signal(
    String(props.mode === "edit" ? props.value?.sort_order ?? 0 : 0),
  );
  const error = signal<string | null>(null);
  const submitting = signal(false);
  const closing = signal(false);
  const isDelete = props.mode === "delete";

  let closeTimer: ReturnType<typeof setTimeout> | undefined;

  cleanup(() => {
    if (closeTimer !== undefined) {
      clearTimeout(closeTimer);
    }
  });

  const title =
    props.mode === "create"
      ? "新建规格值"
      : props.mode === "edit"
        ? "编辑规格值"
        : "删除规格值";
  const description =
    props.mode === "create"
      ? `添加到「${props.groupName}」这个规格组。`
      : props.mode === "edit"
        ? `修改「${props.value?.value ?? ""}」的名称或排序。`
        : `删除「${props.value?.value ?? ""}」后不可恢复；被商品使用时会拒绝。`;

  function beginClose() {
    if (closing()) {
      return;
    }
    closing.set(true);
    closeTimer = setTimeout(() => {
      closeTimer = undefined;
      props.onClose();
    }, 200);
  }

  function close() {
    if (!submitting()) {
      beginClose();
    }
  }

  async function submit() {
    if (submitting() || closing()) {
      return;
    }

    let value = "";
    let sortValue = 0;

    if (!isDelete) {
      value = rawValue().trim();
      if (!value) {
        error.set("规格值不能为空");
        return;
      }
      if (value.length > 64) {
        error.set("规格值最多 64 个字符");
        return;
      }

      sortValue = Number(sort().trim());
      if (!Number.isInteger(sortValue) || sortValue < 0) {
        error.set("排序值必须是非负整数");
        return;
      }
    }

    submitting.set(true);
    error.set(null);

    try {
      await props.onSubmit({
        mode: props.mode,
        valueId: props.value?.id ?? null,
        value,
        sortOrder: sortValue,
      });
      beginClose();
    } catch (failure) {
      error.set(
        apiErrorMessage(failure, "操作失败，请稍后重试", {
          1003: "规格值信息不合法，请检查名称和排序",
          1004: "这个规格值已经存在",
          1005: "没有操作规格值的权限",
          1006: isDelete
            ? "这个规格值正在被商品使用，不能删除"
            : "规格值状态已经变化，请刷新后重试",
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
      closeOnEscape={!submitting() && !closing()}
      closeOnBackdropPress={!submitting() && !closing()}
      closing={closing}
      widthClass={isDelete ? "w-[420px]" : "w-[520px]"}
      class="gap-4 rounded-2xl border border-border bg-card p-6"
    >
      <DialogHeader
        title={title}
        description={description}
        closeTestID="spec-value-dialog-close"
        disabled={submitting() || closing()}
        onClose={close}
      />

      {isDelete ? null : (
        <View class="gap-4">
          <FormField label="规格值" hint="最多 64 个字符">
            <Input
              testID="spec-value"
              value={rawValue()}
              onChange={({ value }) => rawValue.set(value)}
              placeholder="例如：黑色"
              maxLength={64}
              class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
            />
          </FormField>
          <FormField label="排序" hint="非负整数">
            <Input
              testID="spec-value-sort"
              value={sort()}
              onChange={({ value }) => sort.set(value)}
              placeholder="0"
              class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
            />
          </FormField>
        </View>
      )}

      {() =>
        error() === null ? null : (
          <Text class="text-sm text-destructive">{error()}</Text>
        )
      }

      <View class="flex-row justify-end gap-2">
        <Button
          onPress={close}
          disabled={submitting() || closing()}
          class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
        >
          <Text class="text-xs text-muted-foreground">取消</Text>
        </Button>
        <Button
          testID={
            props.mode === "create"
              ? "spec-value-save-create"
              : props.mode === "edit"
                ? "spec-value-save-edit"
                : "spec-value-confirm-delete"
          }
          onPress={submit}
          disabled={submitting() || closing()}
          busy={submitting()}
          class={
            isDelete
              ? "rounded-md bg-destructive px-3 py-2 hover:bg-destructive/90 active:bg-destructive/90 disabled:opacity-40"
              : "rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
          }
        >
          <Text
            class={
              isDelete
                ? "text-xs font-semibold text-white"
                : "text-xs font-semibold text-primary-foreground"
            }
          >
            {submitting()
              ? "处理中…"
              : isDelete
                ? "确认删除"
                : "保存"}
          </Text>
        </Button>
      </View>
    </ContentDialog>
  );
}
