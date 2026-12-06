import { Text, View } from "nsh";
import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { X } from "nsh-icon-tabler";

import type { Brand } from "../../api/types";
import { formatDateTime } from "../../utils/format";
import { CatalogStatusBadge } from "../CatalogStatusBadge";
import { ContentDialog } from "../ContentDialog";
import { DetailField } from "../forms/FormBits";
import { BrandLogo } from "./BrandLogo";

export function BrandDetailDialog(props: {
  brand: Brand;
  submitting: boolean;
  onClose: () => void;
  onEdit: () => void;
  onToggleStatus: () => void;
  onDelete: () => void;
}) {
  const statusHint =
    props.brand.status === "active"
      ? "商品端正常展示该品牌"
      : "停用后商品端不会展示该品牌";

  return (
    <ContentDialog
      open
      onOpenChange={(open) => {
        if (!open) {
          props.onClose();
        }
      }}
      closeOnEscape={!props.submitting}
      closeOnBackdropPress={!props.submitting}
      widthClass="w-[720px]"
      class="flex-col overflow-hidden rounded-2xl border border-border bg-card"
    >
      <View class="flex-row items-start justify-between border-b border-border px-6 py-5">
        <View class="flex-row items-center gap-4">
          <BrandLogo
            name={props.brand.name}
            url={props.brand.logo_url}
            class="h-16 w-16"
            fallbackClass="text-xl"
          />

          <View class="gap-1.5">
            <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              品牌详情
            </Text>
            <View class="flex-row items-center gap-2.5">
              <Text class="text-xl font-semibold text-foreground">
                {props.brand.name}
              </Text>
              <CatalogStatusBadge status={props.brand.status} />
            </View>
            <Text class="font-mono text-[10px] text-muted-foreground">
              {props.brand.id}
            </Text>
          </View>
        </View>

        <Button
          testID="brand-detail-close"
          onPress={props.onClose}
          disabled={props.submitting}
          accessibilityLabel="关闭品牌详情"
          class="h-8 w-8 shrink-0 items-center justify-center rounded-md border border-transparent hover:border-border hover:bg-muted active:bg-muted disabled:opacity-40"
        >
          <Icon icon={X} size={16} class="text-muted-foreground" />
        </Button>
      </View>

      <View class="gap-4 p-6">
        <View class="rounded-xl border border-border bg-background/40 p-5">
          <View class="flex-row items-stretch gap-5">
            <View class="flex-1 gap-1">
              <Text class="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                商品数
              </Text>
              <View class="flex-row items-baseline gap-1.5">
                <Text class="text-3xl font-semibold text-foreground">
                  {props.brand.product_count}
                </Text>
                <Text class="text-xs text-muted-foreground">个</Text>
              </View>
              <Text class="text-[11px] text-muted-foreground">
                已关联商品
              </Text>
            </View>

            <View class="w-px bg-border" />

            <View class="flex-1 gap-1">
              <Text class="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                排序
              </Text>
              <Text class="text-3xl font-semibold text-foreground">
                {props.brand.sort_order}
              </Text>
              <Text class="text-[11px] text-muted-foreground">
                数字越小越靠前
              </Text>
            </View>
          </View>
        </View>

        <View class="rounded-xl border border-border bg-background/40 p-5">
          <View class="flex-row items-stretch gap-5">
            <View class="flex-1 gap-3">
              <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                品牌信息
              </Text>
              <DetailField label="名称" value={props.brand.name} />
              <DetailField
                label="Logo URL"
                value={props.brand.logo_url}
                mono
              />
              <View class="gap-1">
                <Text class="text-[10px] tracking-[0.08em] text-muted-foreground">
                  状态说明
                </Text>
                <Text class="text-xs leading-5 text-muted-foreground">
                  {statusHint}
                </Text>
              </View>
            </View>

            <View class="w-px bg-border" />

            <View class="flex-1 gap-3">
              <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                系统信息
              </Text>
              <DetailField
                label="品牌 ID"
                value={props.brand.id}
                mono
              />
              <DetailField
                label="创建时间"
                value={formatDateTime(props.brand.created_at)}
                mono
              />
              <DetailField
                label="更新时间"
                value={formatDateTime(props.brand.updated_at)}
                mono
              />
            </View>
          </View>
        </View>
      </View>

      <View class="flex-row items-center justify-between gap-3 border-t border-border px-6 py-4">
        <Button
          testID="brand-delete"
          onPress={props.onDelete}
          disabled={props.submitting}
          class="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 hover:bg-destructive/15 active:bg-destructive/20 disabled:opacity-40"
        >
          <Text class="text-xs text-destructive">删除品牌</Text>
        </Button>

        <View class="flex-row items-center gap-2">
          <Button
            testID="brand-toggle-status"
            onPress={props.onToggleStatus}
            disabled={props.submitting}
            class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
          >
            <Text class="text-xs text-muted-foreground">
              {props.brand.status === "active" ? "停用" : "启用"}
            </Text>
          </Button>
          <Button
            testID="brand-edit"
            onPress={props.onEdit}
            disabled={props.submitting}
            class="rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
          >
            <Text class="text-xs font-semibold text-primary-foreground">
              编辑
            </Text>
          </Button>
        </View>
      </View>
    </ContentDialog>
  );
}
