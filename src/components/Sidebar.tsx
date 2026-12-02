import { Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Sparkles } from "nsh-icon-tabler";

type SidebarTarget = "applications" | "activation";

export function Sidebar(props: {
  active: SidebarTarget;
  onNavigate: (target: SidebarTarget) => void;
}) {
  function itemClass(target: SidebarTarget): string {
    return props.active === target
      ? "rounded-md border border-primary/30 bg-background px-3 py-2 active:bg-muted"
      : "rounded-md border border-transparent px-3 py-2 active:bg-muted";
  }

  function labelClass(target: SidebarTarget): string {
    return props.active === target
      ? "text-sm text-foreground"
      : "text-sm text-muted-foreground";
  }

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
          onPress={() => props.onNavigate("applications")}
          class={itemClass("applications")}
        >
          <Text class={labelClass("applications")}>入驻审核</Text>
        </View>
        <View
          role="button"
          onPress={() => props.onNavigate("activation")}
          class={itemClass("activation")}
        >
          <Text class={labelClass("activation")}>待激活商户</Text>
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
