import { signal, Text, View } from "nsh";
import { Button, Input } from "nsh/base";

import type { AttributeOption, CategoryAttribute } from "../../api/types";
import { apiErrorMessage } from "../../utils/api-error";
import { ContentDialog } from "../ContentDialog";
import { DialogHeader } from "../DialogHeader";
import { FormField } from "../forms/FormBits";

export type AttributeOptionDialogMode = "create" | "edit" | "delete";

export type AttributeOptionDialogSubmit = {
  mode: AttributeOptionDialogMode;
  attribute: CategoryAttribute;
  option: AttributeOption | null;
  value: string;
  sortOrder: number;
};

export function AttributeOptionDialog(props: {
  mode: AttributeOptionDialogMode;
  attribute: CategoryAttribute;
  option: AttributeOption | null;
  onClose: () => void;
  onSubmit: (input: AttributeOptionDialogSubmit) => Promise<void>;
}) {
  const value = signal(
    props.mode === "edit" ? props.option?.value ?? "" : "",
  );
  const sort = signal(
    String(props.mode === "edit" ? props.option?.sort_order ?? 0 : 0),
  );
  const error = signal<string | null>(null);
  const submitting = signal(false);

  const isDelete = props.mode === "delete";
  const title =
    props.mode === "create"
      ? "新建参数选项"
      : props.mode === "edit"
        ? "编辑参数选项"
        : "删除参数选项";
  const description =
    props.mode === "create"
      ? `给「${props.attribute.name}」添加一个可选值。`
      : props.mode === "edit"
        ? `修改「${props.attribute.name}」下的选项。`
        : `删除「${props.option?.value ?? ""}」后不可恢复；选项被商品使用会被拒绝。`;

  function close() {
    if (!submitting()) {
      props.onClose();
    }
  }

  async function submit() {
    if (submitting()) {
      return;
    }

    let valueValue = "";
    let sortValue = 0;

    if (!isDelete) {
      valueValue = value().trim();
      if (!valueValue) {
        error.set("选项值不能为空");
        return;
      }
      if (valueValue.length > 64) {
        error.set("选项值不能超过 64 个字符");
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
        attribute: props.attribute,
        option: props.option,
        value: valueValue,
        sortOrder: sortValue,
      });
    } catch (failure) {
      error.set(
        apiErrorMessage(failure, "操作失败，请稍后重试", {
          1004: "这个参数选项已经存在",
          1005: "没有操作参数选项的权限",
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
      widthClass={isDelete ? "w-[420px]" : "w-[520px]"}
      class="gap-4 rounded-2xl border border-border bg-card p-6"
    >
      <DialogHeader
        title={title}
        description={description}
        closeTestID="attribute-option-dialog-close"
        disabled={submitting()}
        onClose={close}
      />

      {isDelete ? null : (
        <View class="gap-4">
          <FormField label="选项值" hint="最多 64 个字符">
            <Input
              testID="attribute-option-value"
              value={value()}
              onChange={({ value: next }) => {
                value.set(next);
                error.set(null);
              }}
              placeholder="例如：棉布"
              maxLength={64}
              class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
            />
          </FormField>

          <FormField label="排序" hint="非负整数">
            <Input
              testID="attribute-option-sort"
              value={sort()}
              onChange={({ value: next }) => {
                sort.set(next);
                error.set(null);
              }}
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
          disabled={submitting()}
          class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
        >
          <Text class="text-xs text-muted-foreground">取消</Text>
        </Button>
        <Button
          testID={
            props.mode === "create"
              ? "attribute-option-save-create"
              : props.mode === "edit"
                ? "attribute-option-save-edit"
                : "attribute-option-confirm-delete"
          }
          onPress={submit}
          disabled={submitting()}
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
            {() =>
              submitting()
                ? "处理中…"
                : isDelete
                  ? "确认删除"
                  : "保存"
            }
          </Text>
        </Button>
      </View>
    </ContentDialog>
  );
}
