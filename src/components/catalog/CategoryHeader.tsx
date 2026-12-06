import { Text, View } from "nsh";
import { Button } from "nsh/base";

export function CategoryHeader(props: {
  initialLoading: () => boolean;
  total: () => number;
  refreshing: () => boolean;
  onRefresh: () => void;
  onCreate: () => void;
}) {
  return (
    <View class="flex-row items-end justify-between">
      <View class="gap-1">
        <Text class="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          operator / categories
        </Text>
        <Text class="text-2xl font-semibold tracking-[0.04em] text-foreground">
          类目管理
        </Text>
        <Text class="text-xs text-muted-foreground">
          {() =>
            props.initialLoading()
              ? "正在读取类目…"
              : `商品分类树，最多 3 级 · 共 ${props.total()} 个`
          }
        </Text>
      </View>

      <View class="flex-row items-center gap-3">
        {() =>
          props.refreshing() ? (
            <Text class="text-[11px] text-muted-foreground">刷新中…</Text>
          ) : null
        }
        <Button
          onPress={props.onRefresh}
          class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted"
        >
          <Text class="text-xs text-muted-foreground">刷新</Text>
        </Button>
        <Button
          testID="category-create-root"
          onPress={props.onCreate}
          class="rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90"
        >
          <Text class="text-xs font-semibold text-primary-foreground">
            新建类目
          </Text>
        </Button>
      </View>
    </View>
  );
}
