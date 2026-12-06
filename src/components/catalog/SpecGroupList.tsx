import { Scroll, Text, View } from "nsh";

import type { SpecGroup } from "../../api/types";

export function SpecGroupList(props: {
  groups: () => SpecGroup[];
  selectedId: () => string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <View class="flex w-[300px] shrink-0 flex-col overflow-hidden rounded-xl border border-border bg-card">
      <View class="flex-row items-center justify-between border-b border-border px-4 py-3">
        <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          规格组
        </Text>
        <Text class="text-[10px] text-muted-foreground">
          {() => `${props.groups().length} 组`}
        </Text>
      </View>

      <Scroll class="flex-1">
        <View class="gap-1 p-2">
          <Each of={props.groups()} key={(group) => group.id}>
            {(group) => (
              <View
                role="button"
                testID={`spec-group-${group().id}`}
                accessibilityLabel={`查看规格组：${group().name}`}
                onPress={() => props.onSelect(group().id)}
                class={
                  props.selectedId() === group().id
                    ? "gap-0.5 rounded-lg bg-muted px-3 py-2.5"
                    : "gap-0.5 rounded-lg px-3 py-2.5 hover:bg-muted/60 active:bg-muted"
                }
              >
                <View class="flex-row items-center justify-between gap-2">
                  <Text class="text-sm text-foreground">
                    {group().name}
                  </Text>
                  <Text class="text-[10px] text-muted-foreground">
                    {group().values.length} 个值
                  </Text>
                </View>
                <Text class="text-[10px] text-muted-foreground">
                  排序 {group().sort_order}
                </Text>
              </View>
            )}
          </Each>
        </View>
      </Scroll>
    </View>
  );
}
