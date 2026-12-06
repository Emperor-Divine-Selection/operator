import { Text, View } from "nsh";

export function StatTile(props: {
  label: string;
  value: number | undefined;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <View
      role="button"
      accessibilityLabel={`筛选：${props.label}`}
      onPress={props.onPress}
      class={
        props.active
          ? "flex-1 gap-1 rounded-xl border border-primary/40 bg-primary/5 p-4"
          : "flex-1 gap-1 rounded-xl border border-border bg-card p-4 hover:bg-muted/30 active:bg-muted/40"
      }
    >
      <Text class="text-[11px] text-muted-foreground">{props.label}</Text>
      <Text class="text-2xl font-semibold text-foreground">
        {props.value ?? "—"}
      </Text>
    </View>
  );
}
