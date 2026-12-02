import { Text, View } from "nsh";
import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { ChevronLeft, Logout, Moon, Sun } from "nsh-icon-tabler";

import type { OperatorMe } from "../api/types";
import { theme } from "../stores/theme";

function BackButton(props: { onPress: () => void }) {
  return (
    <View
      role="button"
      onPress={props.onPress}
      class="flex-row items-center gap-1 active:opacity-60"
    >
      <Icon icon={ChevronLeft} size={14} class="text-primary" />
      <Text class="text-sm text-primary">返回</Text>
    </View>
  );
}

export function TopBar(props: {
  title: string;
  canGoBack: boolean;
  onBack: () => void;
  user: OperatorMe;
  signingOut: boolean;
  onSignOut: () => void;
}) {
  return (
    <View class="h-14 flex-row items-center justify-between border-b border-border bg-card px-6">
      <View class="flex-row items-center gap-3">
        {() => (props.canGoBack ? <BackButton onPress={props.onBack} /> : null)}
        <Text class="text-sm tracking-[0.18em] text-foreground">
          {props.title}
        </Text>
      </View>

      <View class="flex-row items-center gap-3">
        <Button
          onPress={() => theme.toggle()}
          class="rounded-md border border-border px-3 py-1.5 active:bg-muted"
        >
          <View class="flex-row items-center gap-1.5">
            <Icon
              icon={theme.mode() === "dark" ? Sun : Moon}
              size={13}
              class="text-muted-foreground"
            />
            <Text class="text-xs text-muted-foreground">
              {theme.mode() === "dark" ? "白昼" : "夜间"}
            </Text>
          </View>
        </Button>
        <Text class="text-xs text-muted-foreground">{props.user.username}</Text>
        <Button
          onPress={props.onSignOut}
          disabled={props.signingOut}
          busy={props.signingOut}
          class="rounded-md border border-border px-3 py-1.5 active:bg-muted disabled:opacity-50"
        >
          <View class="flex-row items-center gap-1.5">
            <Icon
              icon={Logout}
              size={13}
              class="text-muted-foreground"
            />
            <Text class="text-xs text-muted-foreground">
              {props.signingOut ? "登出中…" : "登出"}
            </Text>
          </View>
        </Button>
      </View>
    </View>
  );
}
