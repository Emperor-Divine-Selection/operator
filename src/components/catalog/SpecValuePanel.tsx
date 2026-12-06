import { Scroll, Text, View } from "nsh";

import type { SpecGroup } from "../../api/types";
import { formatDateTime } from "../../utils/format";

export function SpecValuePanel(props: { group: () => SpecGroup | null }) {
  return (
    <View class="flex flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card">
      <View class="gap-1 border-b border-border px-5 py-4">
        <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          规格值
        </Text>
        {() => {
          const group = props.group();
          if (group === null) {
            return (
              <Text class="text-sm text-muted-foreground">
                先选择一个规格组
              </Text>
            );
          }
          return (
            <View class="gap-0.5">
              <View class="flex-row items-center gap-2.5">
                <Text class="text-xl font-semibold text-foreground">
                  {group.name}
                </Text>
                <Text class="text-[11px] text-muted-foreground">
                  {group.values.length} 个值
                </Text>
              </View>
              <Text class="font-mono text-[10px] text-muted-foreground">
                排序 {group.sort_order} · 更新{" "}
                {formatDateTime(group.updated_at)}
              </Text>
            </View>
          );
        }}
      </View>

      <Scroll class="flex-1">
        <View class="gap-2 p-5">
          {() => {
            const group = props.group();
            if (group === null || group.values.length === 0) {
              return (
                <Text class="text-sm text-muted-foreground">
                  这个规格组还没有值
                </Text>
              );
            }

            return (
              <Each of={group.values} key={(value) => value.id}>
                {(value) => (
                  <View class="flex-row items-center justify-between gap-4 rounded-lg border border-border bg-background/30 px-4 py-3">
                    <View class="gap-0.5">
                      <Text class="text-sm text-foreground">
                        {value().value}
                      </Text>
                      <Text class="font-mono text-[10px] text-muted-foreground">
                        排序 {value().sort_order}
                      </Text>
                    </View>
                    <Text class="text-[11px] text-muted-foreground">
                      {formatDateTime(value().updated_at)}
                    </Text>
                  </View>
                )}
              </Each>
            );
          }}
        </View>
      </Scroll>
    </View>
  );
}
