import { Text, type JSX, View } from "nsh";

/** 标签在上、控件在下。 */
export function FormField(props: {
  label: string;
  hint?: string;
  children?: JSX.Element;
}) {
  return (
    <View class="gap-1.5">
      <View class="flex-row items-baseline justify-between">
        <Text class="text-xs text-muted-foreground">{props.label}</Text>
        {props.hint ? (
          <Text class="text-[10px] text-muted-foreground/60">
            {props.hint}
          </Text>
        ) : null}
      </View>
      {props.children}
    </View>
  );
}

/** 标签在左、控件在右。 */
export function FormRow(props: {
  label: string;
  hint?: string;
  children?: JSX.Element;
}) {
  return (
    <View class="flex-row items-start gap-4">
      <View class="w-24 shrink-0 gap-0.5 pt-2.5">
        <Text class="text-xs text-muted-foreground">{props.label}</Text>
        {props.hint ? (
          <Text class="text-[10px] text-muted-foreground/60">
            {props.hint}
          </Text>
        ) : null}
      </View>
      <View class="flex-1">{props.children}</View>
    </View>
  );
}

/** 只读字段：标签在左、值在右。 */
export function DefinitionRow(props: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <View class="flex-row items-start gap-4">
      <Text class="w-24 shrink-0 text-xs text-muted-foreground">
        {props.label}
      </Text>
      <Text
        class={
          props.mono
            ? "flex-1 font-mono text-xs text-foreground"
            : "flex-1 text-sm text-foreground"
        }
      >
        {props.value || "—"}
      </Text>
    </View>
  );
}

/** 账号信息里的小号只读字段。 */
export function MetaField(props: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <View class="gap-0.5">
      <Text class="text-[10px] text-muted-foreground">{props.label}</Text>
      <Text
        class={
          props.mono
            ? "font-mono text-[11px] text-foreground"
            : "text-xs text-foreground"
        }
      >
        {props.value || "—"}
      </Text>
    </View>
  );
}

/** 详情字段：标签在上、值在下。 */
export function DetailField(props: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <View class="gap-1">
      <Text class="text-[10px] tracking-[0.08em] text-muted-foreground">
        {props.label}
      </Text>
      <Text
        class={
          props.mono
            ? "font-mono text-xs text-foreground"
            : "text-sm text-foreground"
        }
      >
        {props.value || "—"}
      </Text>
    </View>
  );
}
