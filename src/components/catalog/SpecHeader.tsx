import { Text, View } from "nsh";
import { Button } from "nsh/base";

export function SpecHeader(props: {
  initialLoading: () => boolean;
  groupCount: () => number;
  valueCount: () => number;
  canCreateGroup: boolean;
  onCreateGroup: () => void;
  onRefresh: () => void;
}) {
  return (
    <View class="flex-row items-end justify-between">
      <View class="gap-1">
        <Text class="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          operator / specs
        </Text>
        <Text class="text-2xl font-semibold tracking-[0.04em] text-foreground">
          规格管理
        </Text>
        <Text class="text-xs text-muted-foreground">
          {() =>
            props.initialLoading()
              ? "正在读取规格…"
              : `商品规格组与值 · ${props.groupCount()} 组 / ${props.valueCount()} 个值`
          }
        </Text>
      </View>

      <View class="flex-row items-center gap-2">
        {props.canCreateGroup ? (
          <Button
            testID="spec-group-create"
            onPress={props.onCreateGroup}
            class="rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90"
          >
            <Text class="text-xs font-semibold text-primary-foreground">
              新建规格组
            </Text>
          </Button>
        ) : null}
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
