import { Text, type JSX, View } from "nsh";

export function ListEmpty(props: {
  title: string;
  description: string;
  children?: JSX.Element;
}) {
  return (
    <View class="min-h-[360px] items-center justify-center gap-3 rounded-xl border border-border bg-card p-10">
      <Text class="text-sm font-medium text-foreground">{props.title}</Text>
      <Text class="text-xs text-muted-foreground">{props.description}</Text>
      {props.children ? <View class="mt-2 flex-row gap-2">{props.children}</View> : null}
    </View>
  );
}
