import { Scroll, Text, View } from "nsh";
import { Button } from "nsh/base";

import type { SpecGroup, SpecValue } from "../../api/types";
import { formatDateTime } from "../../utils/format";

export function SpecValuePanel(props: {
  group: () => SpecGroup | null;
  canEditGroup: boolean;
  canDeleteGroup: boolean;
  canCreateValue: boolean;
  canEditValue: boolean;
  canDeleteValue: boolean;
  onEditGroup: () => void;
  onDeleteGroup: () => void;
  onCreateValue: () => void;
  onEditValue: (value: SpecValue) => void;
  onDeleteValue: (value: SpecValue) => void;
}) {
  return (
    <View class="flex flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card">
      <View class="flex-row items-start justify-between gap-3 border-b border-border px-5 py-4">
        <View class="gap-1">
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

        {() => {
          if (props.group() === null) {
            return null;
          }
          return (
            <View class="flex-row flex-wrap items-center justify-end gap-2">
              {props.canEditGroup ? (
                <Button
                  testID="spec-group-edit"
                  onPress={props.onEditGroup}
                  class="rounded-md border border-border px-2.5 py-1.5 hover:bg-muted active:bg-muted"
                >
                  <Text class="text-[11px] text-muted-foreground">编辑组</Text>
                </Button>
              ) : null}
              {props.canDeleteGroup ? (
                <Button
                  testID="spec-group-delete"
                  onPress={props.onDeleteGroup}
                  class="rounded-md border border-destructive/30 bg-destructive/10 px-2.5 py-1.5 hover:bg-destructive/15 active:bg-destructive/20"
                >
                  <Text class="text-[11px] text-destructive">删除组</Text>
                </Button>
              ) : null}
              {props.canCreateValue ? (
                <Button
                  testID="spec-value-create"
                  onPress={props.onCreateValue}
                  class="rounded-md bg-primary px-2.5 py-1.5 hover:bg-primary/90 active:bg-primary/90"
                >
                  <Text class="text-[11px] font-semibold text-primary-foreground">
                    新建值
                  </Text>
                </Button>
              ) : null}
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
                        排序 {value().sort_order} · 更新{" "}
                        {formatDateTime(value().updated_at)}
                      </Text>
                    </View>

                    {props.canEditValue || props.canDeleteValue ? (
                      <View class="flex-row items-center gap-2">
                        {props.canEditValue ? (
                          <Button
                            testID={`spec-value-edit-${value().id}`}
                            onPress={() => props.onEditValue(value())}
                            class="rounded-md border border-border px-2 py-1 hover:bg-muted active:bg-muted"
                          >
                            <Text class="text-[10px] text-muted-foreground">
                              编辑
                            </Text>
                          </Button>
                        ) : null}
                        {props.canDeleteValue ? (
                          <Button
                            testID={`spec-value-delete-${value().id}`}
                            onPress={() => props.onDeleteValue(value())}
                            class="rounded-md border border-destructive/30 bg-destructive/10 px-2 py-1 hover:bg-destructive/15 active:bg-destructive/20"
                          >
                            <Text class="text-[10px] text-destructive">
                              删除
                            </Text>
                          </Button>
                        ) : null}
                      </View>
                    ) : null}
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
