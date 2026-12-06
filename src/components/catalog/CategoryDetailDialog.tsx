import { Text, View } from "nsh";
import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { X } from "nsh-icon-tabler";

import type { Category } from "../../api/types";
import { formatDateTime } from "../../utils/format";
import { CatalogStatusBadge } from "../CatalogStatusBadge";
import { ContentDialog } from "../ContentDialog";
import { DetailField } from "../forms/FormBits";

export function CategoryDetailDialog(props: {
  category: Category;
  parentName: string;
  submitting: boolean;
  closing: () => boolean;
  onClose: () => void;
  onAddChild: () => void;
  onEdit: () => void;
  onMove: () => void;
  onToggleStatus: () => void;
  onDelete: () => void;
}) {
  const initial =
    props.category.name.trim().slice(0, 1) || "类";
  const disabled = () => props.submitting || props.closing();

  return (
    <ContentDialog
      open
      onOpenChange={(open) => {
        if (!open && !disabled()) {
          props.onClose();
        }
      }}
      closeOnEscape={!disabled()}
      closeOnBackdropPress={!disabled()}
      closing={props.closing}
      widthClass="w-[720px]"
      class="flex-col gap-0 overflow-hidden rounded-2xl border border-border bg-card"
    >
      <View class="flex-row items-start justify-between border-b border-border px-6 py-5">
        <View class="flex-row items-center gap-4">
          <View class="h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/30">
            <Text class="text-lg font-semibold text-foreground">
              {initial}
            </Text>
          </View>

          <View class="gap-1.5">
            <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              类目详情
            </Text>
            <View class="flex-row items-center gap-2.5">
              <Text class="text-xl font-semibold text-foreground">
                {props.category.name}
              </Text>
              <CatalogStatusBadge status={props.category.status} />
            </View>
            <Text class="font-mono text-[10px] text-muted-foreground">
              {props.category.id}
            </Text>
          </View>
        </View>

        <Button
          testID="category-detail-close"
          onPress={props.onClose}
          disabled={disabled()}
          accessibilityLabel="关闭类目详情"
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
                子类目
              </Text>
              <View class="flex-row items-baseline gap-1.5">
                <Text class="text-3xl font-semibold text-foreground">
                  {props.category.child_count}
                </Text>
                <Text class="text-xs text-muted-foreground">个</Text>
              </View>
              <Text class="text-[11px] text-muted-foreground">
                直接子类目
              </Text>
            </View>

            <View class="w-px bg-border" />

            <View class="flex-1 gap-1">
              <Text class="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                商品
              </Text>
              <View class="flex-row items-baseline gap-1.5">
                <Text class="text-3xl font-semibold text-foreground">
                  {props.category.product_count}
                </Text>
                <Text class="text-xs text-muted-foreground">个</Text>
              </View>
              <Text class="text-[11px] text-muted-foreground">
                已关联商品
              </Text>
            </View>
          </View>
        </View>

        <View class="rounded-xl border border-border bg-background/40 p-5">
          <View class="flex-row items-stretch gap-5">
            <View class="flex-1 gap-3">
              <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                类目信息
              </Text>
              <DetailField label="名称" value={props.category.name} />
              <DetailField label="父级" value={props.parentName} />
              <DetailField
                label="父级 ID"
                value={props.category.parent_id}
                mono
              />
              <DetailField
                label="排序"
                value={String(props.category.sort_order)}
              />
            </View>

            <View class="w-px bg-border" />

            <View class="flex-1 gap-3">
              <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                系统信息
              </Text>
              <View class="items-start gap-1">
                <Text class="text-[10px] tracking-[0.08em] text-muted-foreground">
                  状态
                </Text>
                <CatalogStatusBadge status={props.category.status} />
              </View>
              <DetailField
                label="类目 ID"
                value={props.category.id}
                mono
              />
              <DetailField
                label="创建时间"
                value={formatDateTime(props.category.created_at)}
                mono
              />
              <DetailField
                label="更新时间"
                value={formatDateTime(props.category.updated_at)}
                mono
              />
            </View>
          </View>
        </View>

        <Text class="text-xs leading-5 text-muted-foreground">
          同级类目名称不可重复；还有子类目或关联商品时不能删除。
        </Text>
      </View>

      <View class="flex-row flex-wrap items-center justify-between gap-2 border-t border-border px-6 py-4">
        <Button
          testID="category-add-child"
          onPress={props.onAddChild}
          disabled={disabled()}
          class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
        >
          <Text class="text-xs text-foreground">添加子类目</Text>
        </Button>

        <View class="flex-row flex-wrap items-center gap-2">
          <Button
            testID="category-move"
            onPress={props.onMove}
            disabled={disabled()}
            class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
          >
            <Text class="text-xs text-muted-foreground">移动</Text>
          </Button>
          <Button
            testID="category-toggle-status"
            onPress={props.onToggleStatus}
            disabled={disabled()}
            class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
          >
            <Text class="text-xs text-muted-foreground">
              {props.category.status === "active" ? "停用" : "启用"}
            </Text>
          </Button>
          <Button
            testID="category-delete"
            onPress={props.onDelete}
            disabled={disabled()}
            class="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 hover:bg-destructive/15 active:bg-destructive/20 disabled:opacity-40"
          >
            <Text class="text-xs text-destructive">删除</Text>
          </Button>
          <Button
            testID="category-edit"
            onPress={props.onEdit}
            disabled={disabled()}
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
