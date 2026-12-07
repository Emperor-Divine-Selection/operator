import { Text, View } from "nsh";
import { Button } from "nsh/base";

export function AuditHeader(props: {
  total: () => number;
  initialLoading: () => boolean;
  refreshing: () => boolean;
  onRefresh: () => void;
}) {
  return (
    <View class="flex-row items-end justify-between">
      <View class="gap-1">
        <Text class="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          operator / audit
        </Text>
        <Text class="text-2xl font-semibold tracking-[0.04em] text-foreground">
          审计日志
        </Text>
        <Text class="text-xs text-muted-foreground">
          {() =>
            props.initialLoading()
              ? "正在读取审计日志…"
              : `共 ${props.total()} 条记录`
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
          testID="audit-refresh"
          onPress={props.onRefresh}
          class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted"
        >
          <Text class="text-xs text-muted-foreground">刷新</Text>
        </Button>
      </View>
    </View>
  );
}
