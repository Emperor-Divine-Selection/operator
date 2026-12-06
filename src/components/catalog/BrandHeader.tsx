import { Text, View } from "nsh";
import { Button } from "nsh/base";

export function BrandHeader(props: {
  total: () => number;
  loading: () => boolean;
  initialLoading: () => boolean;
  onRefresh: () => void;
  onCreate: () => void;
}) {
  return (
    <View class="flex-row items-end justify-between">
      <View class="gap-1">
        <Text class="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          operator / brands
        </Text>
        <Text class="text-2xl font-semibold tracking-[0.04em] text-foreground">
          品牌管理
        </Text>
        <Text class="text-xs text-muted-foreground">
          {() =>
            props.initialLoading()
              ? "正在读取品牌…"
              : `商品品牌库 · 共 ${props.total()} 个`
          }
        </Text>
      </View>

      <View class="flex-row items-center gap-3">
        {() =>
          props.loading() ? (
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
          testID="brand-create"
          onPress={props.onCreate}
          class="rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90"
        >
          <Text class="text-xs font-semibold text-primary-foreground">
            新建品牌
          </Text>
        </Button>
      </View>
    </View>
  );
}
