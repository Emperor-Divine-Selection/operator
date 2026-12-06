import { Text, View } from "nsh";
import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { X } from "nsh-icon-tabler";

import type { Category } from "../../api/types";
import { formatDateTime } from "../../utils/format";
import { CatalogStatusBadge } from "../CatalogStatusBadge";
import { ContentDialog } from "../ContentDialog";
import { DefinitionRow } from "../forms/FormBits";

export function CategoryDetailDialog(props: {
  category: Category;
  parentName: string;
  submitting: boolean;
  onClose: () => void;
  onAddChild: () => void;
  onEdit: () => void;
  onMove: () => void;
  onToggleStatus: () => void;
  onDelete: () => void;
}) {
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
      widthClass="w-[520px]"
      class="gap-5 rounded-2xl border border-border bg-card p-6"
    >
      <View class="flex-row items-start justify-between">
        <View class="gap-1">
          <Text class="text-lg font-semibold text-foreground">
            {props.category.name}
          </Text>
          <Text class="font-mono text-[10px] text-muted-foreground">
            {props.category.id}
          </Text>
        </View>
        <Button
          testID="category-detail-close"
          onPress={props.onClose}
          disabled={props.submitting}
          accessibilityLabel="关闭类目详情"
          class="h-8 w-8 shrink-0 items-center justify-center rounded-md border border-transparent hover:border-border hover:bg-muted active:bg-muted disabled:opacity-40"
        >
          <Icon icon={X} size={16} class="text-muted-foreground" />
        </Button>
      </View>

      <View class="gap-3">
        <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          类目信息
        </Text>
        <View class="gap-3 rounded-lg border border-border bg-background/40 p-4">
          <DefinitionRow label="名称" value={props.category.name} />
          <DefinitionRow label="父级" value={props.parentName} />
          <DefinitionRow
            label="父级 ID"
            value={props.category.parent_id}
            mono
          />
          <DefinitionRow
            label="排序"
            value={String(props.category.sort_order)}
          />
          <View class="flex-row items-start gap-4">
            <Text class="w-24 shrink-0 text-xs text-muted-foreground">
              状态
            </Text>
            <CatalogStatusBadge status={props.category.status} />
          </View>
          <DefinitionRow
            label="子类目"
            value={`${props.category.child_count} 个`}
          />
          <DefinitionRow
            label="商品"
            value={`${props.category.product_count} 个`}
          />
          <DefinitionRow
            label="创建时间"
            value={formatDateTime(props.category.created_at)}
            mono
          />
          <DefinitionRow
            label="更新时间"
            value={formatDateTime(props.category.updated_at)}
            mono
          />
        </View>
      </View>

      <View class="flex-row flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
        <Button
          testID="category-add-child"
          onPress={props.onAddChild}
          disabled={props.submitting}
          class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
        >
          <Text class="text-xs text-foreground">添加子类目</Text>
        </Button>

        <View class="flex-row flex-wrap items-center gap-2">
          <Button
            testID="category-edit"
            onPress={props.onEdit}
            disabled={props.submitting}
            class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
          >
            <Text class="text-xs text-muted-foreground">编辑</Text>
          </Button>
          <Button
            testID="category-move"
            onPress={props.onMove}
            disabled={props.submitting}
            class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
          >
            <Text class="text-xs text-muted-foreground">移动</Text>
          </Button>
          <Button
            testID="category-toggle-status"
            onPress={props.onToggleStatus}
            disabled={props.submitting}
            class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
          >
            <Text class="text-xs text-muted-foreground">
              {props.category.status === "active" ? "停用" : "启用"}
            </Text>
          </Button>
          <Button
            testID="category-delete"
            onPress={props.onDelete}
            disabled={props.submitting}
            class="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 hover:bg-destructive/15 active:bg-destructive/20 disabled:opacity-40"
          >
            <Text class="text-xs text-destructive">删除</Text>
          </Button>
        </View>
      </View>
    </ContentDialog>
  );
}
