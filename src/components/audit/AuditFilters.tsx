import { Text, type JSX, View } from "nsh";
import { Button, Input } from "nsh/base";

import type { AuditTab } from "../../api/types";

export type AuditFilterValues = {
  action: string;
  actorId: string;
  shopId: string;
  targetType: string;
  targetId: string;
  fromDate: string;
  toDate: string;
};

export function emptyAuditFilters(): AuditFilterValues {
  return {
    action: "",
    actorId: "",
    shopId: "",
    targetType: "",
    targetId: "",
    fromDate: "",
    toDate: "",
  };
}

const INPUT_CLASS =
  "rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary";

function FilterField(props: {
  label: string;
  hint?: string;
  widthClass: string;
  children?: JSX.Element;
}) {
  return (
    <View class={`${props.widthClass} gap-1`}>
      <View class="flex-row items-baseline justify-between gap-2">
        <Text class="text-[10px] text-muted-foreground">
          {props.label}
        </Text>
        {props.hint ? (
          <Text class="text-[9px] text-muted-foreground/60">
            {props.hint}
          </Text>
        ) : null}
      </View>
      {props.children}
    </View>
  );
}

export function AuditFilters(props: {
  tab: () => AuditTab;
  values: () => AuditFilterValues;
  error: () => string | null;
  onChange: (patch: Partial<AuditFilterValues>) => void;
  onApply: () => void;
  onReset: () => void;
}) {
  return (
    <View class="gap-3 rounded-xl border border-border bg-card p-4">
      <View class="flex-row flex-wrap items-end gap-3">
        <FilterField label="操作码" widthClass="w-52">
          <Input
            testID="audit-filter-action"
            value={props.values().action}
            onChange={({ value }) => props.onChange({ action: value })}
            placeholder="例如 operator.role.created"
            maxLength={80}
            class={INPUT_CLASS}
          />
        </FilterField>

        <FilterField label="操作者 ID" widthClass="w-56">
          <Input
            testID="audit-filter-actor"
            value={props.values().actorId}
            onChange={({ value }) => props.onChange({ actorId: value })}
            placeholder="操作者 UUID"
            maxLength={36}
            class={INPUT_CLASS}
          />
        </FilterField>

        {() =>
          props.tab() === "identity" ? (
            <FilterField label="店铺 ID" widthClass="w-56">
              <Input
                testID="audit-filter-shop"
                value={props.values().shopId}
                onChange={({ value }) =>
                  props.onChange({ shopId: value })
                }
                placeholder="店铺 UUID"
                maxLength={36}
                class={INPUT_CLASS}
              />
            </FilterField>
          ) : null
        }

        <FilterField label="目标类型" widthClass="w-36">
          <Input
            testID="audit-filter-target-type"
            value={props.values().targetType}
            onChange={({ value }) =>
              props.onChange({ targetType: value })
            }
            placeholder="例如 category"
            maxLength={40}
            class={INPUT_CLASS}
          />
        </FilterField>

        <FilterField label="目标 ID" widthClass="w-56">
          <Input
            testID="audit-filter-target-id"
            value={props.values().targetId}
            onChange={({ value }) => props.onChange({ targetId: value })}
            placeholder="目标 UUID"
            maxLength={36}
            class={INPUT_CLASS}
          />
        </FilterField>
      </View>

      <View class="flex-row flex-wrap items-end gap-3">
        <FilterField label="开始日期" hint="含当天" widthClass="w-32">
          <Input
            testID="audit-filter-from-date"
            value={props.values().fromDate}
            onChange={({ value }) =>
              props.onChange({ fromDate: value })
            }
            placeholder="YYYY-MM-DD"
            maxLength={10}
            class={INPUT_CLASS}
          />
        </FilterField>

        <FilterField label="结束日期" hint="含当天" widthClass="w-32">
          <Input
            testID="audit-filter-to-date"
            value={props.values().toDate}
            onChange={({ value }) => props.onChange({ toDate: value })}
            placeholder="YYYY-MM-DD"
            maxLength={10}
            class={INPUT_CLASS}
          />
        </FilterField>

        <View class="flex-1" />

        <Button
          testID="audit-filter-reset"
          onPress={props.onReset}
          class="rounded-md border border-border px-4 py-2 hover:bg-muted active:bg-muted"
        >
          <Text class="text-xs text-muted-foreground">重置</Text>
        </Button>
        <Button
          testID="audit-filter-apply"
          onPress={props.onApply}
          class="rounded-md bg-primary px-4 py-2 hover:bg-primary/90 active:bg-primary/90"
        >
          <Text class="text-xs font-semibold text-primary-foreground">
            查询
          </Text>
        </Button>
      </View>

      {() =>
        props.error() === null ? null : (
          <Text class="text-xs text-destructive">{props.error()}</Text>
        )
      }
    </View>
  );
}
