import { Text, View } from "nsh";
import { Button } from "nsh/base";

export function RoleHeader(props: {
  total: () => number;
  initialLoading: () => boolean;
  refreshing: () => boolean;
  canCreate: () => boolean;
  onRefresh: () => void;
  onCreate: () => void;
}) {
  return (
    <View class="flex-row items-end justify-between">
      <View class="gap-1">
        <Text class="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          operator / roles
        </Text>
        <Text class="text-2xl font-semibold tracking-[0.04em] text-foreground">
          运营角色组
        </Text>
        <Text class="text-xs text-muted-foreground">
          {() =>
            props.initialLoading()
              ? "正在读取角色组…"
              : `共 ${props.total()} 个角色组`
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
          testID="role-refresh"
          onPress={props.onRefresh}
          class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted"
        >
          <Text class="text-xs text-muted-foreground">刷新</Text>
        </Button>
        <Button
          testID="role-create"
          onPress={props.onCreate}
          disabled={!props.canCreate()}
          class="rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
        >
          <Text class="text-xs font-semibold text-primary-foreground">
            新建角色组
          </Text>
        </Button>
      </View>
    </View>
  );
}
