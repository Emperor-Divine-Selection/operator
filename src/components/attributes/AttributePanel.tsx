import { Scroll, Text, View } from "nsh";
import { Button } from "nsh/base";

import type {
  AttributeOption,
  Category,
  CategoryAttribute,
} from "../../api/types";
import { apiErrorMessage } from "../../utils/api-error";
import { AttributeCard } from "./AttributeCard";

export function AttributePanel(props: {
  category: () => Category | null;
  attributes: () => CategoryAttribute[] | undefined;
  loading: () => boolean;
  failure: () => unknown;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canOptionCreate: boolean;
  canOptionEdit: boolean;
  canOptionDelete: boolean;
  onCreate: () => void;
  onEdit: (attribute: CategoryAttribute) => void;
  onDelete: (attribute: CategoryAttribute) => void;
  onCreateOption: (attribute: CategoryAttribute) => void;
  onEditOption: (
    attribute: CategoryAttribute,
    option: AttributeOption,
  ) => void;
  onDeleteOption: (
    attribute: CategoryAttribute,
    option: AttributeOption,
  ) => void;
  onRefresh: () => void;
}) {
  const items = () => props.attributes() ?? [];
  const category = () => props.category();

  return (
    <View class="flex flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card">
      <View class="flex-row items-start justify-between gap-3 border-b border-border px-5 py-4">
        <View class="min-w-0 gap-1">
          <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            类目参数
          </Text>
          {() => {
            const current = category();
            if (current === null) {
              return (
                <Text class="text-sm text-muted-foreground">
                  先选择一个类目
                </Text>
              );
            }
            return (
              <View class="gap-0.5">
                <View class="flex-row items-center gap-2.5">
                  <Text class="truncate text-xl font-semibold text-foreground">
                    {current.name}
                  </Text>
                  <Text class="text-[11px] text-muted-foreground">
                    {items().length} 个参数
                  </Text>
                </View>
                <Text class="text-[10px] text-muted-foreground">
                  参数会出现在该叶子类目的商品编辑表单里
                </Text>
              </View>
            );
          }}
        </View>

        {() =>
          category() === null ? null : (
            <View class="flex-row shrink-0 items-center gap-2">
              <Button
                testID="attribute-refresh"
                onPress={props.onRefresh}
                class="rounded-md border border-border px-2.5 py-1.5 hover:bg-muted active:bg-muted"
              >
                <Text class="text-[11px] text-muted-foreground">刷新</Text>
              </Button>
              {props.canCreate ? (
                <Button
                  testID="attribute-create"
                  onPress={props.onCreate}
                  class="rounded-md bg-primary px-3 py-1.5 hover:bg-primary/90 active:bg-primary/90"
                >
                  <Text class="text-[11px] font-semibold text-primary-foreground">
                    新建参数
                  </Text>
                </Button>
              ) : null}
            </View>
          )
        }
      </View>

      <Scroll class="flex-1">
        <View class="p-4">
          {() => {
            if (category() === null) {
              return (
                <View class="min-h-[320px] items-center justify-center gap-2 rounded-xl border border-dashed border-border p-8">
                  <Text class="text-sm text-muted-foreground">
                    从左侧选择一个类目
                  </Text>
                  <Text class="text-xs text-muted-foreground/70">
                    参数按类目维护，商品只显示所属叶子类目的参数
                  </Text>
                </View>
              );
            }

            if (props.loading() && props.attributes() === undefined) {
              return (
                <View class="rounded-xl border border-border bg-background/40 p-5">
                  <Text class="text-xs text-muted-foreground">
                    正在读取类目参数…
                  </Text>
                </View>
              );
            }

            const failure = props.failure();
            if (failure !== undefined) {
              return (
                <View class="flex-row items-center justify-between gap-3 rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-3">
                  <Text class="flex-1 text-xs text-destructive">
                    {apiErrorMessage(
                      failure,
                      "类目参数加载失败，请稍后重试",
                      { 1005: "没有查看类目参数的权限" },
                    )}
                  </Text>
                  <Button
                    onPress={props.onRefresh}
                    class="rounded-md border border-destructive/30 px-2.5 py-1.5 hover:bg-destructive/15 active:bg-destructive/20"
                  >
                    <Text class="text-[11px] text-destructive">重试</Text>
                  </Button>
                </View>
              );
            }

            if (items().length === 0) {
              return (
                <View class="min-h-[320px] items-center justify-center gap-3 rounded-xl border border-dashed border-border p-8">
                  <Text class="text-sm text-muted-foreground">
                    这个类目还没有参数
                  </Text>
                  <Text class="text-xs text-muted-foreground/70">
                    文本 / 数字直接填写，单选参数可以再维护选项
                  </Text>
                  {props.canCreate ? (
                    <Button
                      onPress={props.onCreate}
                      class="rounded-md bg-primary px-4 py-2 hover:bg-primary/90 active:bg-primary/90"
                    >
                      <Text class="text-xs font-semibold text-primary-foreground">
                        新建参数
                      </Text>
                    </Button>
                  ) : null}
                </View>
              );
            }

            return (
              <View class="gap-3">
                {items().map((attribute) => (
                  <AttributeCard
                    attribute={attribute}
                    canEdit={props.canEdit}
                    canDelete={props.canDelete}
                    canOptionCreate={props.canOptionCreate}
                    canOptionEdit={props.canOptionEdit}
                    canOptionDelete={props.canOptionDelete}
                    onEdit={() => props.onEdit(attribute)}
                    onDelete={() => props.onDelete(attribute)}
                    onCreateOption={() => props.onCreateOption(attribute)}
                    onEditOption={(option) =>
                      props.onEditOption(attribute, option)
                    }
                    onDeleteOption={(option) =>
                      props.onDeleteOption(attribute, option)
                    }
                  />
                ))}
              </View>
            );
          }}
        </View>
      </Scroll>
    </View>
  );
}
