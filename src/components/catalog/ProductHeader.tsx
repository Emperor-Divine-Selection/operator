import { Text, View } from "nsh";
import { Button } from "nsh/base";

export function ProductHeader(props: {
  total: () => number;
  initialLoading: () => boolean;
  refreshing: () => boolean;
  archived: () => boolean;
  onToggleArchived: () => void;
  onRefresh: () => void;
}) {
  return (
    <View class="flex-row items-end justify-between">
      <View class="gap-1">
        <Text class="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          operator / products
        </Text>
        <Text class="text-2xl font-semibold tracking-[0.04em] text-foreground">
          商品监管
        </Text>
        <Text class="text-xs text-muted-foreground">
          {() =>
            props.initialLoading()
              ? "正在读取商品…"
              : `全平台商品 · 共 ${props.total()} 个`
          }
        </Text>
      </View>

      <View class="flex-row items-center gap-2">
        {() =>
          props.refreshing() ? (
            <Text class="text-[11px] text-muted-foreground">
              刷新中…
            </Text>
          ) : null
        }
        <Button
          testID="product-archived"
          onPress={props.onToggleArchived}
          class={
            props.archived()
              ? "rounded-md border border-primary/40 bg-primary/10 px-3 py-2 hover:bg-primary/15 active:bg-primary/20"
              : "rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted"
          }
        >
          <Text
            class={
              props.archived()
                ? "text-xs text-primary"
                : "text-xs text-muted-foreground"
            }
          >
            只看归档
          </Text>
        </Button>
        <Button
          onPress={props.onRefresh}
          class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted"
        >
          <Text class="text-xs text-muted-foreground">刷新</Text>
        </Button>
      </View>
    </View>
  );
}
