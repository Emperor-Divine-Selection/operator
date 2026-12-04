import { Text, View } from "nsh";
import { Button, Tooltip } from "nsh/base";
import { Icon } from "nsh-icon";
import { ChevronLeft, Moon, Sun } from "nsh-icon-tabler";

import { theme } from "../stores/theme";

function BackButton(props: { onPress: () => void }) {
  return (
    <Button
      onPress={props.onPress}
      accessibilityLabel="返回列表"
      tooltip={
        <Tooltip class="rounded-md border border-border bg-popover px-2 py-1 text-[11px] text-muted-foreground shadow-lg">
          返回
        </Tooltip>
      }
      class="h-8 w-8 items-center justify-center rounded-md border border-transparent hover:border-border hover:bg-muted active:bg-muted"
    >
      <Icon icon={ChevronLeft} size={16} class="text-muted-foreground" />
    </Button>
  );
}

function ThemeButton() {
  const label = () =>
    theme.mode() === "dark" ? "切换为白昼秘仪" : "切换为暗夜秘仪";

  return (
    <Button
      testID="theme-toggle"
      onPress={() => theme.toggle()}
      accessibilityLabel={label()}
      tooltip={
        <Tooltip class="rounded-md border border-border bg-popover px-2 py-1 text-[11px] text-muted-foreground shadow-lg">
          {label()}
        </Tooltip>
      }
      class="h-8 w-8 items-center justify-center rounded-md border border-transparent hover:border-border hover:bg-muted active:bg-muted"
    >
      <Icon
        icon={theme.mode() === "dark" ? Sun : Moon}
        size={15}
        class="text-muted-foreground"
      />
    </Button>
  );
}

export function TopBar(props: {
  title: string;
  groupLabel?: string;
  canGoBack: boolean;
  onBack: () => void;
}) {
  type Crumb = { label: string; current: boolean };

  function crumbs(): Crumb[] {
    const items: Crumb[] = [{ label: "运营端", current: false }];
    if (props.groupLabel !== undefined) {
      items.push({ label: props.groupLabel, current: false });
    }
    items.push({ label: props.title, current: true });
    return items;
  }

  return (
    <View class="h-16 shrink-0 flex-row items-center justify-between border-b border-border bg-card px-6">
      <View class="flex-row items-center gap-3">
        {props.canGoBack ? <BackButton onPress={props.onBack} /> : null}
        {props.canGoBack ? <View class="h-5 w-px bg-border" /> : null}

        <View class="flex-row items-center">
          <Each of={crumbs()} key={(crumb, index) => index}>
            {(crumb, index) => (
              <View class="flex-row items-center gap-2">
                {() =>
                  index() > 0 ? (
                    <Text class="text-[10px] text-border">/</Text>
                  ) : null
                }
                <Text
                  class={
                    crumb().current
                      ? "text-sm font-medium text-foreground"
                      : "text-xs text-muted-foreground"
                  }
                >
                  {crumb().label}
                </Text>
              </View>
            )}
          </Each>
        </View>
      </View>

      <View class="flex-row items-center gap-2">
        <ThemeButton />
      </View>
    </View>
  );
}
