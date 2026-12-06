import { Text, View } from "nsh";
import { Button } from "nsh/base";

export function ListError(props: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <View class="min-h-[360px] items-center justify-center gap-3 rounded-xl border border-border bg-card p-10">
      <Text class="text-sm text-destructive">{props.message}</Text>
      <Button
        onPress={props.onRetry}
        class="rounded-md border border-border px-4 py-2 hover:bg-muted active:bg-muted"
      >
        <Text class="text-xs text-muted-foreground">重试</Text>
      </Button>
    </View>
  );
}
