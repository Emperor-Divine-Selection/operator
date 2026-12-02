import { Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Sparkles } from "nsh-icon-tabler";

export function Sidebar(props: { onHome: () => void }) {
  return (
    <View class="w-[220px] gap-8 border-r border-border bg-card p-4">
      <View class="gap-1">
        <Text class="text-[10px] uppercase tracking-[0.45em] text-muted-foreground">
          runeshop
        </Text>
        <Text class="text-xl font-semibold tracking-[0.18em] text-foreground">
          ARCANA
        </Text>
      </View>

      <View class="gap-1">
        <Text class="px-3 text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          console
        </Text>
        <View
          role="button"
          onPress={props.onHome}
          class="rounded-md border border-primary/30 bg-background px-3 py-2 active:bg-muted"
        >
          <Text class="text-sm leading-5 text-foreground">入驻审核</Text>
        </View>
      </View>

      <View class="flex-1" />

      <View class="flex-row items-center gap-2">
        <Icon icon={Sparkles} size={12} class="text-muted-foreground" />
        <Text class="text-[10px] tracking-[0.2em] text-muted-foreground">
          OPERATOR CONSOLE
        </Text>
      </View>
    </View>
  );
}
