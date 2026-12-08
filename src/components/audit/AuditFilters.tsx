import { Text, type JSX, View } from "nsh";
import {
  Button,
  DatePicker,
  Select,
  type CalendarEntry,
  type DatePickerValue,
  type DateRangePreset,
} from "nsh/base";
import { Icon } from "nsh-icon";
import {
  CalendarEvent,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "nsh-icon-tabler";

import type { AuditTab } from "../../api/types";
import {
  auditActionLabel,
  auditActionOptions,
  auditTargetLabel,
  auditTargetOptions,
} from "../../utils/audit";

export type AuditFilterValues = {
  action: string;
  targetType: string;
  fromDate: string;
  toDate: string;
};

export function emptyAuditFilters(): AuditFilterValues {
  return {
    action: "",
    targetType: "",
    fromDate: "",
    toDate: "",
  };
}

const WEEKDAY_LABELS = ["日", "一", "二", "三", "四", "五", "六"];

function localIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function daysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return localIsoDate(date);
}

function datePresets(): DateRangePreset[] {
  const today = localIsoDate(new Date());
  return [
    { label: "今天", value: [today, today] },
    { label: "最近 7 天", value: [daysAgo(6), today] },
    { label: "最近 30 天", value: [daysAgo(29), today] },
  ];
}

function renderCalendarItem(entry: CalendarEntry): JSX.Element {
  if (entry.kind === "previous") {
    return (
      <Icon icon={ChevronLeft} size={14} class="text-muted-foreground" />
    );
  }
  if (entry.kind === "next") {
    return (
      <Icon icon={ChevronRight} size={14} class="text-muted-foreground" />
    );
  }
  if (entry.kind === "weekday") {
    return (
      <Text class="text-[10px] font-medium text-muted-foreground">
        {WEEKDAY_LABELS[entry.value] ?? ""}
      </Text>
    );
  }
  if (entry.kind === "monthToggle" || entry.kind === "month") {
    return (
      <Text class="text-xs font-medium">
        {entry.month || entry.value} 月
      </Text>
    );
  }
  if (entry.kind === "yearToggle" || entry.kind === "year") {
    return <Text class="text-xs font-medium">{entry.value}</Text>;
  }
  return <Text class="text-xs">{entry.value}</Text>;
}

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
  function showDate(value: string): string {
    return value ? value.replaceAll("-", "/") : "";
  }

  function dateValue(): DatePickerValue {
    const values = props.values();
    if (!values.fromDate && !values.toDate) {
      return null;
    }
    return [values.fromDate || null, values.toDate || null];
  }

  function dateLabel(): string {
    const values = props.values();
    if (values.fromDate && values.toDate) {
      return `${showDate(values.fromDate)} – ${showDate(values.toDate)}`;
    }
    if (values.fromDate) {
      return `${showDate(values.fromDate)} – 选择结束`;
    }
    if (values.toDate) {
      return `选择开始 – ${showDate(values.toDate)}`;
    }
    return "全部时间";
  }

  function changeDate(value: DatePickerValue) {
    if (Array.isArray(value)) {
      props.onChange({
        fromDate: value[0] ?? "",
        toDate: value[1] ?? "",
      });
      return;
    }
    if (typeof value === "string") {
      props.onChange({ fromDate: value, toDate: "" });
      return;
    }
    props.onChange({ fromDate: "", toDate: "" });
  }

  const actionItems = () => [
    { value: "", title: "全部操作" },
    ...auditActionOptions(props.tab()),
  ];

  const targetItems = () => [
    { value: "", title: "全部对象" },
    ...auditTargetOptions(props.tab()),
  ];

  const actionText = () => {
    const value = props.values().action;
    return value === "" ? "全部操作" : auditActionLabel(value);
  };

  const targetText = () => {
    const value = props.values().targetType;
    return value === "" ? "全部对象" : auditTargetLabel(value);
  };

  return (
    <View class="gap-3 rounded-xl border border-border bg-card p-4">
      <View class="flex-row flex-wrap items-end gap-3">
        <FilterField label="操作" widthClass="w-[220px]">
          <Select
            testID="audit-filter-action"
            value={props.values().action}
            items={actionItems()}
            onChange={({ value }) =>
              props.onChange({ action: value ?? "" })
            }
            popupClass="w-[280px] rounded-lg border border-border bg-popover p-1 shadow-lg"
            listClass="gap-0.5"
            itemClass="rounded-md px-2.5 py-2 text-xs text-muted-foreground hover:bg-muted selected:bg-muted selected:text-foreground"
            trigger={
              <View class="flex-row items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2">
                <Text class="text-xs text-foreground">{actionText()}</Text>
                <Text class="text-[10px] text-muted-foreground">▾</Text>
              </View>
            }
          />
        </FilterField>

        <FilterField label="对象类型" widthClass="w-[180px]">
          <Select
            testID="audit-filter-target-type"
            value={props.values().targetType}
            items={targetItems()}
            onChange={({ value }) =>
              props.onChange({ targetType: value ?? "" })
            }
            popupClass="w-[220px] rounded-lg border border-border bg-popover p-1 shadow-lg"
            listClass="gap-0.5"
            itemClass="rounded-md px-2.5 py-2 text-xs text-muted-foreground hover:bg-muted selected:bg-muted selected:text-foreground"
            trigger={
              <View class="flex-row items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2">
                <Text class="text-xs text-foreground">{targetText()}</Text>
                <Text class="text-[10px] text-muted-foreground">▾</Text>
              </View>
            }
          />
        </FilterField>

        <FilterField label="时间范围" hint="含当天" widthClass="w-[280px]">
          <DatePicker
            testID="audit-filter-date"
            range
            numberOfMonths={1}
            firstDayOfWeek={1}
            value={dateValue()}
            onChange={({ value }) => changeDate(value)}
            dateFormat="%Y/%m/%d"
            previousAccessibilityLabel="上个月"
            nextAccessibilityLabel="下个月"
            presets={datePresets()}
            popupClass="w-[430px] rounded-xl border border-border bg-popover p-3 shadow-2xl transition-opacity duration-150 ease-out"
            popupStartingClass="opacity-0"
            popupEndingClass="opacity-0"
            contentClass="flex-row items-start gap-4"
            presetsClass="w-24 shrink-0 gap-1 border-r border-border pr-3"
            presetClass="rounded-md px-2.5 py-2 text-left text-xs text-muted-foreground hover:bg-muted active:bg-muted"
            calendarClass="min-w-0 flex-1 gap-2"
            headerClass="h-9 flex-row items-center justify-between gap-1 border-b border-border pb-2"
            bodyClass="gap-0.5"
            monthClass="gap-0.5"
            rowClass="gap-0.5"
            itemClass="h-9 w-9 items-center justify-center rounded-md text-xs text-foreground hover:bg-muted selected:bg-primary selected:text-primary-foreground focus-visible:border focus-visible:border-primary data-outside:text-muted-foreground/30 data-today:border data-today:border-primary/40 data-today:font-semibold data-today:text-primary data-range-middle:bg-primary/10 data-range-middle:rounded-none data-range-start:rounded-r-none data-range-end:rounded-l-none disabled:opacity-25"
            itemStyle={{ fontSize: 12 }}
            renderItem={renderCalendarItem}
            trigger={
              <View class="flex-row items-center gap-2 rounded-lg border border-border bg-background px-3 py-2">
                <Icon
                  icon={CalendarEvent}
                  size={14}
                  class="text-muted-foreground"
                />
                <Text
                  class={
                    props.values().fromDate || props.values().toDate
                      ? "min-w-0 flex-1 truncate text-xs text-foreground"
                      : "min-w-0 flex-1 truncate text-xs text-muted-foreground"
                  }
                >
                  {dateLabel()}
                </Text>
                <Icon
                  icon={ChevronDown}
                  size={13}
                  class="text-muted-foreground"
                />
              </View>
            }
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
