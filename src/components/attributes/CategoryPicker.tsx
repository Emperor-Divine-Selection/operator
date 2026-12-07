import { Scroll, Text, View } from "nsh";
import { Button } from "nsh/base";

import type { Category } from "../../api/types";
import { apiErrorMessage } from "../../utils/api-error";
import {
  buildCategoryTree,
  flattenCategoryTree,
} from "../../utils/category-tree";
import { StatusPill } from "../StatusPill";

export function CategoryPicker(props: {
  categories: () => Category[];
  loading: () => boolean;
  failure: () => unknown;
  selectedId: () => string | null;
  onSelect: (id: string) => void;
  onRetry: () => void;
}) {
  const rows = () => flattenCategoryTree(buildCategoryTree(props.categories()));

  return (
    <View class="flex w-[280px] shrink-0 flex-col overflow-hidden rounded-xl border border-border bg-card">
      <View class="flex-row items-center justify-between border-b border-border px-4 py-3">
        <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          类目
        </Text>
        <Text class="text-[10px] text-muted-foreground">
          {() => `${rows().length} 个`}
        </Text>
      </View>

      <Scroll class="flex-1">
        <View class="gap-0.5 p-2">
          {() => {
            if (props.loading() && props.categories().length === 0) {
              return (
                <Text class="px-3 py-4 text-xs text-muted-foreground">
                  正在读取类目…
                </Text>
              );
            }

            const failure = props.failure();
            if (failure !== undefined) {
              return (
                <View class="gap-2 px-2 py-3">
                  <Text class="text-[11px] text-destructive">
                    {apiErrorMessage(
                      failure,
                      "类目加载失败，请稍后重试",
                      { 1005: "没有查看类目的权限" },
                    )}
                  </Text>
                  <Button
                    onPress={props.onRetry}
                    class="items-start rounded-md border border-destructive/30 px-2 py-1 hover:bg-destructive/15 active:bg-destructive/20"
                  >
                    <Text class="text-[10px] text-destructive">重试</Text>
                  </Button>
                </View>
              );
            }

            if (rows().length === 0) {
              return (
                <Text class="px-3 py-4 text-xs text-muted-foreground">
                  暂无类目
                </Text>
              );
            }

            return rows().map((row) => (
              <View
                role="button"
                testID={`attribute-category-${row.id}`}
                accessibilityLabel={`选择类目：${row.name}`}
                onPress={() => props.onSelect(row.id)}
                style={{ paddingLeft: 12 + row.depth * 14 }}
                class={
                  props.selectedId() === row.id
                    ? "flex-row items-center justify-between gap-2 rounded-md bg-muted py-2 pr-2"
                    : "flex-row items-center justify-between gap-2 rounded-md py-2 pr-2 hover:bg-muted/60 active:bg-muted"
                }
              >
                <Text
                  class={
                    props.selectedId() === row.id
                      ? "min-w-0 flex-1 truncate text-sm text-foreground"
                      : "min-w-0 flex-1 truncate text-sm text-muted-foreground"
                  }
                >
                  {row.name}
                </Text>
                {() =>
                  row.status === "disabled" ? (
                    <StatusPill tone="neutral" label="停用" />
                  ) : null
                }
              </View>
            ));
          }}
        </View>
      </Scroll>
    </View>
  );
}
