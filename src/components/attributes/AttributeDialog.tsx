import { signal, Text, View } from "nsh";
import { Button, Input, Select, Switch } from "nsh/base";

import type {
  AttributeInputType,
  CategoryAttribute,
} from "../../api/types";
import { apiErrorMessage } from "../../utils/api-error";
import { ContentDialog } from "../ContentDialog";
import { DialogHeader } from "../DialogHeader";
import { FormField } from "../forms/FormBits";

export type AttributeDialogMode = "create" | "edit" | "delete";

export type AttributeDialogSubmit = {
  mode: AttributeDialogMode;
  attributeId: string | null;
  name: string;
  inputType: AttributeInputType;
  isRequired: boolean;
  sortOrder: number;
};

const TYPE_ITEMS = [
  { value: "text", title: "文本" },
  { value: "number", title: "数字" },
  { value: "select", title: "单选" },
];

function typeLabel(value: string): string {
  return TYPE_ITEMS.find((item) => item.value === value)?.title ?? "文本";
}

export function AttributeDialog(props: {
  mode: AttributeDialogMode;
  attribute: CategoryAttribute | null;
  onClose: () => void;
  onSubmit: (input: AttributeDialogSubmit) => Promise<void>;
}) {
  const name = signal(
    props.mode === "edit" ? props.attribute?.name ?? "" : "",
  );
  const inputType = signal<AttributeInputType>(
    props.mode === "edit" ? props.attribute?.input_type ?? "text" : "text",
  );
  const required = signal(
    props.mode === "edit" ? props.attribute?.is_required ?? false : false,
  );
  const sort = signal(
    String(props.mode === "edit" ? props.attribute?.sort_order ?? 0 : 0),
  );
  const error = signal<string | null>(null);
  const submitting = signal(false);

  const isDelete = props.mode === "delete";
  const title =
    props.mode === "create"
      ? "新建类目参数"
      : props.mode === "edit"
        ? "编辑类目参数"
        : "删除类目参数";
  const description =
    props.mode === "create"
      ? "参数会出现在该叶子类目的商品编辑表单里；单选参数可以继续添加选项。"
      : props.mode === "edit"
        ? "参数被商品使用后不能改输入类型；有选项时先删选项再改。"
        : `删除「${props.attribute?.name ?? ""}」后不可恢复；参数被商品使用会被拒绝。`;

  function close() {
    if (!submitting()) {
      props.onClose();
    }
  }

  async function submit() {
    if (submitting()) {
      return;
    }

    let nameValue = "";
    let sortValue = 0;

    if (!isDelete) {
      nameValue = name().trim();
      if (!nameValue) {
        error.set("参数名不能为空");
        return;
      }
      if (nameValue.length > 64) {
        error.set("参数名不能超过 64 个字符");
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
        attributeId: props.attribute?.id ?? null,
        name: nameValue,
        inputType: inputType(),
        isRequired: required(),
        sortOrder: sortValue,
      });
    } catch (failure) {
      error.set(
        apiErrorMessage(failure, "操作失败，请稍后重试", {
          1004: "这个类目下已有同名参数",
          1005: "没有操作类目参数的权限",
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
        closeTestID="attribute-dialog-close"
        disabled={submitting()}
        onClose={close}
      />

      {isDelete ? null : (
        <View class="gap-4">
          <FormField label="参数名" hint="最多 64 个字符">
            <Input
              testID="attribute-name"
              value={name()}
              onChange={({ value }) => {
                name.set(value);
                error.set(null);
              }}
              placeholder="例如：材质"
              maxLength={64}
              class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
            />
          </FormField>

          <FormField label="输入类型" hint="被商品使用后不能改">
            <Select
              testID="attribute-type"
              items={TYPE_ITEMS}
              value={inputType()}
              onChange={({ value }) => {
                if (
                  value === "text" ||
                  value === "number" ||
                  value === "select"
                ) {
                  inputType.set(value);
                  error.set(null);
                }
              }}
              popupClass="w-[360px] rounded-lg border border-border bg-popover p-1 shadow-lg"
              listClass="gap-0.5"
              itemClass="rounded-md px-2.5 py-2 text-xs text-muted-foreground hover:bg-muted selected:bg-muted selected:text-foreground disabled:opacity-40"
              trigger={
                <View class="flex-row items-center justify-between rounded-lg border border-border bg-background px-3 py-2.5">
                  <Text class="text-sm text-foreground">
                    {typeLabel(inputType())}
                  </Text>
                  <Text class="text-[10px] text-muted-foreground">▾</Text>
                </View>
              }
            />
          </FormField>

          <View class="flex-row items-center justify-between gap-4 rounded-lg border border-border bg-background/40 px-3 py-2.5">
            <View class="gap-0.5">
              <Text class="text-xs text-foreground">必填参数</Text>
              <Text class="text-[10px] text-muted-foreground">
                商品上架时必须填写这个参数
              </Text>
            </View>
            <Switch
              testID="attribute-required"
              checked={required()}
              onChange={({ checked }) => required.set(checked)}
              accessibilityLabel="必填参数"
              trackClass="h-5 w-9 rounded-full border border-border bg-muted checked:border-primary checked:bg-primary transition-colors"
              thumbClass="h-4 w-4 rounded-full bg-background shadow checked:translate-x-4 transition-transform"
            />
          </View>

          <FormField label="排序" hint="非负整数">
            <Input
              testID="attribute-sort"
              value={sort()}
              onChange={({ value }) => {
                sort.set(value);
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
              ? "attribute-save-create"
              : props.mode === "edit"
                ? "attribute-save-edit"
                : "attribute-confirm-delete"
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
