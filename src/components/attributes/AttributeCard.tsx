import { Text, View } from "nsh";
import { Button } from "nsh/base";

import type {
  AttributeInputType,
  AttributeOption,
  CategoryAttribute,
} from "../../api/types";
import { StatusPill, type StatusTone } from "../StatusPill";

const TYPE_META: Record<
  AttributeInputType,
  { label: string; tone: StatusTone }
> = {
  text: { label: "文本", tone: "neutral" },
  number: { label: "数字", tone: "warning" },
  select: { label: "单选", tone: "success" },
};

export function AttributeCard(props: {
  attribute: CategoryAttribute;
  canEdit: boolean;
  canDelete: boolean;
  canOptionCreate: boolean;
  canOptionEdit: boolean;
  canOptionDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onCreateOption: () => void;
  onEditOption: (option: AttributeOption) => void;
  onDeleteOption: (option: AttributeOption) => void;
}) {
  const attribute = props.attribute;
  const meta = TYPE_META[attribute.input_type];

  return (
    <View class="gap-3 rounded-xl border border-border bg-card p-4">
      <View class="flex-row items-start justify-between gap-3">
        <View class="min-w-0 flex-1 gap-1.5">
          <View class="flex-row flex-wrap items-center gap-2">
            <Text class="truncate text-sm font-medium text-foreground">
              {attribute.name}
            </Text>
            <StatusPill tone={meta.tone} label={meta.label} />
            {attribute.is_required ? (
              <StatusPill tone="danger" label="必填" />
            ) : null}
          </View>
          <Text class="text-[10px] text-muted-foreground">
            排序 {attribute.sort_order}
            {attribute.input_type === "select"
              ? ` · ${attribute.options.length} 个选项`
              : " · 直接填写，不需要选项"}
          </Text>
        </View>

        <View class="flex-row shrink-0 gap-1.5">
          {props.canEdit ? (
            <Button
              testID={`attribute-edit-${attribute.id}`}
              onPress={props.onEdit}
              class="rounded-md border border-border px-2.5 py-1.5 hover:bg-muted active:bg-muted"
            >
              <Text class="text-[11px] text-muted-foreground">编辑</Text>
            </Button>
          ) : null}
          {props.canDelete ? (
            <Button
              testID={`attribute-delete-${attribute.id}`}
              onPress={props.onDelete}
              class="rounded-md border border-destructive/30 bg-destructive/10 px-2.5 py-1.5 hover:bg-destructive/15 active:bg-destructive/20"
            >
              <Text class="text-[11px] text-destructive">删除</Text>
            </Button>
          ) : null}
        </View>
      </View>

      {() => {
        if (attribute.input_type !== "select") {
          return null;
        }

        return (
          <View class="gap-2 rounded-lg border border-border bg-background/40 p-2.5">
            <View class="flex-row items-center justify-between gap-2">
              <Text class="text-[10px] text-muted-foreground">
                选项
              </Text>
              {props.canOptionCreate ? (
                <Button
                  testID={`attribute-option-create-${attribute.id}`}
                  onPress={props.onCreateOption}
                  class="rounded-md border border-border px-2 py-1 hover:bg-muted active:bg-muted"
                >
                  <Text class="text-[10px] text-muted-foreground">
                    添加选项
                  </Text>
                </Button>
              ) : null}
            </View>

            {attribute.options.length === 0 ? (
              <Text class="px-1 text-[11px] text-muted-foreground">
                还没有选项
              </Text>
            ) : (
              <View class="gap-1">
                {attribute.options.map((option) => (
                  <View class="flex-row items-center justify-between gap-2 rounded-md bg-card px-2.5 py-1.5">
                    <View class="min-w-0 flex-1 flex-row items-baseline gap-2">
                      <Text class="truncate text-xs text-foreground">
                        {option.value}
                      </Text>
                      <Text class="text-[9px] text-muted-foreground">
                        排序 {option.sort_order}
                      </Text>
                    </View>

                    <View class="flex-row shrink-0 gap-1">
                      {props.canOptionEdit ? (
                        <Button
                          testID={`attribute-option-edit-${option.id}`}
                          onPress={() => props.onEditOption(option)}
                          class="rounded border border-border px-1.5 py-0.5 hover:bg-muted active:bg-muted"
                        >
                          <Text class="text-[10px] text-muted-foreground">
                            编辑
                          </Text>
                        </Button>
                      ) : null}
                      {props.canOptionDelete ? (
                        <Button
                          testID={`attribute-option-delete-${option.id}`}
                          onPress={() => props.onDeleteOption(option)}
                          class="rounded border border-destructive/30 px-1.5 py-0.5 text-destructive hover:bg-destructive/10 active:bg-destructive/15"
                        >
                          <Text class="text-[10px] text-destructive">
                            删除
                          </Text>
                        </Button>
                      ) : null}
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        );
      }}
    </View>
  );
}
