import { Picker, signal, Text, View } from "nsh";
import { Button, Input } from "nsh/base";

import type { Brand, BrandLogo } from "../../api/types";
import { apiErrorMessage } from "../../utils/api-error";
import { BrandLogo as BrandLogoView } from "./BrandLogo";
import { ContentDialog } from "../ContentDialog";
import { DialogHeader } from "../DialogHeader";
import { FormField } from "../forms/FormBits";

export type BrandDialogMode = "create" | "edit" | "delete";

export type BrandDialogSubmit = {
  mode: BrandDialogMode;
  brandId: string | null;
  name: string;
  sortOrder: number;
  logoKey?: string;
};

const MAX_LOGO_BYTES = 5 * 1024 * 1024;

export function BrandDialog(props: {
  mode: BrandDialogMode;
  brand: Brand | null;
  onClose: () => void;
  onSubmit: (input: BrandDialogSubmit) => Promise<void>;
  onUploadLogo: (file: File) => Promise<BrandLogo>;
}) {
  const name = signal(
    props.mode === "edit" ? props.brand?.name ?? "" : "",
  );
  const sort = signal(
    String(
      props.mode === "edit" ? props.brand?.sort_order ?? 0 : 0,
    ),
  );
  const logoKey = signal<string | undefined>(undefined);
  const logoUrl = signal(
    props.mode === "edit" ? props.brand?.logo_url ?? "" : "",
  );
  const logoUploading = signal(false);
  const error = signal<string | null>(null);
  const submitting = signal(false);

  const isDelete = props.mode === "delete";
  const title =
    props.mode === "create"
      ? "新建品牌"
      : props.mode === "edit"
        ? "编辑品牌"
        : "删除品牌";
  const description =
    props.mode === "create"
      ? "创建品牌后可以在商品里选择它。"
      : props.mode === "edit"
        ? `修改「${props.brand?.name ?? ""}」的名称、排序或 Logo。`
        : `删除「${props.brand?.name ?? ""}」后不可恢复；品牌下还有商品时会被拒绝。`;

  function close() {
    if (!submitting()) {
      props.onClose();
    }
  }

  async function chooseLogo() {
    if (logoUploading() || submitting()) {
      return;
    }

    error.set(null);

    let picked;
    try {
      picked = await Picker.pickImages({
        multiple: false,
        maxDimension: 512,
        quality: 0.9,
      });
    } catch {
      error.set("无法打开图片选择器");
      return;
    }

    const image = picked[0];
    if (image === undefined) {
      return;
    }

    if (image.file.size > MAX_LOGO_BYTES) {
      error.set("Logo 不能超过 5 MB");
      return;
    }

    logoUploading.set(true);
    try {
      const uploaded = await props.onUploadLogo(image.file);
      logoKey.set(uploaded.logo_key);
      logoUrl.set(uploaded.logo_url);
    } catch (failure) {
      error.set(apiErrorMessage(failure, "Logo 上传失败"));
    } finally {
      logoUploading.set(false);
    }
  }

  function removeLogo() {
    logoKey.set("");
    logoUrl.set("");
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
        error.set("品牌名不能为空");
        return;
      }
      if (nameValue.length > 64) {
        error.set("品牌名不能超过 64 个字符");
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
        brandId: props.brand?.id ?? null,
        name: nameValue,
        sortOrder: sortValue,
        logoKey: logoKey(),
      });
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
      closeOnEscape={!submitting()}
      closeOnBackdropPress={!submitting()}
      class="gap-4 rounded-2xl border border-border bg-card p-6"
    >
      <DialogHeader
        title={title}
        description={description}
        closeTestID="brand-dialog-close"
        disabled={submitting()}
        onClose={close}
      />

      {isDelete ? null : (
        <View class="gap-4">
          <View class="flex-row items-center gap-4">
            {() => (
              <BrandLogoView
                name={name() || "品"}
                url={logoUrl()}
                class="h-16 w-16"
                fallbackClass="text-lg"
              />
            )}

            <View class="flex-1 gap-2">
              <View class="flex-row flex-wrap items-center gap-2">
                <Button
                  testID="brand-upload-logo"
                  onPress={chooseLogo}
                  disabled={logoUploading() || submitting()}
                  busy={logoUploading()}
                  class="rounded-md border border-border bg-background px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
                >
                  <Text class="text-xs text-foreground">
                    {logoUploading() ? "上传中…" : "上传 Logo"}
                  </Text>
                </Button>
                {() =>
                  logoUrl() ? (
                    <Button
                      testID="brand-remove-logo"
                      onPress={removeLogo}
                      disabled={logoUploading() || submitting()}
                      class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
                    >
                      <Text class="text-xs text-muted-foreground">
                        移除
                      </Text>
                    </Button>
                  ) : null
                }
              </View>
              <Text class="text-[11px] text-muted-foreground">
                JPG / PNG / WebP，最大 5 MB
              </Text>
            </View>
          </View>

          <FormField label="名称" hint="最多 64 个字符">
            <Input
              testID="brand-name"
              value={name()}
              onChange={({ value }) => name.set(value)}
              placeholder="输入品牌名"
              maxLength={64}
              class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
            />
          </FormField>

          <FormField label="排序" hint="非负整数">
            <Input
              testID="brand-sort"
              value={sort()}
              onChange={({ value }) => sort.set(value)}
              placeholder="0"
              class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
            />
          </FormField>
        </View>
      )}

      {error() !== null ? (
        <Text class="text-sm text-destructive">{error()}</Text>
      ) : null}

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
              ? "brand-save-create"
              : props.mode === "edit"
                ? "brand-save-edit"
                : "brand-confirm-delete"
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
