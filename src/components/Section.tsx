import { Text, type JSX, View } from "nsh";

export function Section(props: {
  title: string;
  children?: JSX.Element;
}) {
  return (
    <View class="gap-3">
      <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {props.title}
      </Text>
      <View class="gap-3 rounded-lg border border-border bg-background/40 p-4">
        {props.children}
      </View>
    </View>
  );
}
