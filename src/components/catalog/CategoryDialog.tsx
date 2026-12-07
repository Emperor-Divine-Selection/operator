import { cleanup, signal, Text, View } from "nsh";
import { Button, Input, Select } from "nsh/base";

import type { Category } from "../../api/types";
import type { CategoryParentOption } from "../../utils/category-tree";
import { apiErrorMessage } from "../../utils/api-error";
import { ContentDialog } from "../ContentDialog";
import { DialogHeader } from "../DialogHeader";
import { FormField } from "../forms/FormBits";

export type CategoryDialogMode = "create" | "edit" | "move" | "delete";

export type CategoryDialogSubmit = {
  mode: CategoryDialogMode;
  categoryId: string | null;
  parentId: string | null;
  name: string;
  sortOrder: number;
};

export function CategoryDialog(props: {
  mode: CategoryDialogMode;
  category: Category | null;
  initialParentId: string | null;
  parentOptions: CategoryParentOption[];
  onClose: () => void;
  onSubmit: (input: CategoryDialogSubmit) => Promise<void>;
}) {
  const name = signal(
    props.mode === "edit" ? props.category?.name ?? "" : "",
  );
  const sort = signal(
    String(
      props.mode === "edit" ? props.category?.sort_order ?? 0 : 0,
    ),
  );
  const parent = signal(
    props.mode === "move"
      ? props.category?.parent_id ?? ""
      : props.initialParentId ?? "",
  );
  const error = signal<string | null>(null);
  const submitting = signal(false);
  const closing = signal(false);

  let closeTimer: ReturnType<typeof setTimeout> | undefined;

  cleanup(() => {
    if (closeTimer !== undefined) {
      clearTimeout(closeTimer);
    }
  });

  const isDelete = props.mode === "delete";
  const title =
    props.mode === "create"
      ? "新建类目"
      : props.mode === "edit"
        ? "编辑类目"
        : props.mode === "move"
          ? "移动类目"
          : "删除类目";
  const description =
    props.mode === "create"
      ? "新类目会挂在选中的父级下；根类目不需要父级。"
      : props.mode === "edit"
        ? `修改「${props.category?.name ?? ""}」的名称或排序。`
        : props.mode === "move"
          ? `把「${props.category?.name ?? ""}」移动到新的父级下。`
          : `删除「${props.category?.name ?? ""}」后不可恢复；有子类目或商品时会被拒绝。`;

  function parentLabel(): string {
    const id = parent();
    if (!id) {
      return "根类目";
    }
    return (
      props.parentOptions.find((option) => option.value === id)?.title ??
      "未知父级"
    );
  }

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

    let nameValue = "";
    let sortValue = 0;

    if (!isDelete && props.mode !== "move") {
      nameValue = name().trim();
      if (!nameValue) {
        error.set("类目名不能为空");
        return;
      }
      if (nameValue.length > 64) {
        error.set("类目名不能超过 64 个字符");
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
        categoryId: props.category?.id ?? null,
        parentId: parent() || null,
        name: nameValue,
        sortOrder: sortValue,
      });
      beginClose();
    } catch (failure) {
      error.set(apiErrorMessage(failure, "操作失败，请稍后重试"));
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
        closeTestID="category-dialog-close"
        disabled={submitting() || closing()}
        onClose={close}
      />

      {isDelete ? null : (
        <View class="gap-4">
          {props.mode === "create" || props.mode === "move" ? (
            <FormField
              label={props.mode === "create" ? "父级" : "新父级"}
            >
              <Select
                testID="category-parent"
                value={parent()}
                items={props.parentOptions}
                onChange={({ value }) => parent.set(value ?? "")}
                popupClass="w-[360px] rounded-lg border border-border bg-popover p-1 shadow-lg"
                listClass="gap-0.5"
                itemClass="rounded-md px-2.5 py-2 text-xs text-muted-foreground hover:bg-muted selected:bg-muted selected:text-foreground disabled:opacity-40"
                trigger={
                  <View class="flex-row items-center justify-between rounded-lg border border-border bg-background px-3 py-2.5">
                    <Text class="text-sm text-foreground">
                      {parentLabel()}
                    </Text>
                    <Text class="text-[10px] text-muted-foreground">
                      ▾
                    </Text>
                  </View>
                }
              />
            </FormField>
          ) : null}

          {props.mode === "create" || props.mode === "edit" ? (
            <View class="gap-4">
              <FormField label="名称" hint="最多 64 个字符">
                <Input
                  testID="category-name"
                  value={name()}
                  onChange={({ value }) => name.set(value)}
                  placeholder="输入类目名"
                  maxLength={64}
                  class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
                />
              </FormField>
              <FormField label="排序" hint="非负整数">
                <Input
                  testID="category-sort"
                  value={sort()}
                  onChange={({ value }) => sort.set(value)}
                  placeholder="0"
                  class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
                />
              </FormField>
            </View>
          ) : null}
        </View>
      )}

      {error() !== null ? (
        <Text class="text-sm text-destructive">{error()}</Text>
      ) : null}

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
              ? "category-save-create"
              : props.mode === "edit"
                ? "category-save-edit"
                : props.mode === "move"
                  ? "category-save-move"
                  : "category-confirm-delete"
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
