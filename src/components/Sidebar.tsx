import { Text, View } from "nsh";
import { Button, Tooltip } from "nsh/base";
import { Icon } from "nsh-icon";
import { Logout } from "nsh-icon-tabler";

import type { OperatorMe } from "../api/types";
import {
  NAV_GROUPS,
  type NavGroup,
  type NavItem,
} from "../router/navigation";
import type { Route } from "../router/routes";
import { auth } from "../stores/auth";
import { displayName, roleLabel } from "../utils/operator";
import { UserAvatar } from "./UserAvatar";

export function Sidebar(props: {
  active: Route["name"];
  user: () => OperatorMe | null;
  signingOut: boolean;
  onNavigate: (route: Route) => void;
  onOpenAccount: () => void;
  onSignOut: () => void;
}) {
  function isActive(item: NavItem): boolean {
    return props.active === item.route.name;
  }

  function itemClass(item: NavItem): string {
    return isActive(item)
      ? "flex-row items-center gap-2.5 rounded-lg bg-muted px-2.5 py-2.5"
      : "flex-row items-center gap-2.5 rounded-lg px-2.5 py-2.5 hover:bg-muted/60 active:bg-muted";
  }

  function visibleGroups(): NavGroup[] {
    return NAV_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => item.permission === undefined || auth.hasPermission(item.permission),
      ),
    })).filter((group) => group.items.length > 0);
  }

  return (
    <View class="w-[232px] shrink-0 flex-col border-r border-border bg-card">
      <View class="h-16 justify-center border-b border-border px-4">
        <View class="gap-0.5">
          <Text class="text-[9px] uppercase tracking-[0.42em] text-muted-foreground">
            runeshop
          </Text>
          <Text class="text-xl font-semibold tracking-[0.2em] text-foreground">
            ARCANA
          </Text>
        </View>
      </View>

      <View class="flex-1 gap-5 p-3">
        <Each of={visibleGroups()} key={(group) => group.key}>
          {(group) => (
            <View class="gap-1">
              <Text class="px-2.5 pb-1 text-[10px] tracking-[0.2em] text-muted-foreground">
                {group().label}
              </Text>

              <Each of={group().items} key={(item) => item.key}>
                {(item) => (
                  <View
                    role="button"
                    accessibilityLabel={item().label}
                    onPress={() => props.onNavigate(item().route)}
                    class={itemClass(item())}
                  >
                    <Icon
                      icon={item().icon}
                      size={16}
                      class={
                        isActive(item())
                          ? "text-primary"
                          : "text-muted-foreground"
                      }
                    />
                    <Text
                      class={
                        isActive(item())
                          ? "text-sm font-medium text-foreground"
                          : "text-sm text-muted-foreground"
                      }
                    >
                      {item().label}
                    </Text>
                  </View>
                )}
              </Each>
            </View>
          )}
        </Each>
      </View>

      <View class="border-t border-border p-3">
        {() => {
          const user = props.user();
          if (user === null) {
            return null;
          }

          return (
            <View
              class={
                props.active === "account"
                  ? "flex-row items-center gap-1 rounded-lg bg-muted px-1.5 py-1.5"
                  : "flex-row items-center gap-1 rounded-lg px-1.5 py-1.5 hover:bg-muted/60"
              }
            >
              <View
                role="button"
                testID="sidebar-account"
                accessibilityLabel="个人中心"
                tooltip={
                  <Tooltip class="rounded-md border border-border bg-popover px-2 py-1 text-[11px] text-muted-foreground shadow-lg">
                    个人中心
                  </Tooltip>
                }
                onPress={props.onOpenAccount}
                class="flex-1 flex-row items-center gap-2.5 rounded-md px-1 py-0.5 active:opacity-70"
              >
                <UserAvatar user={user} class="h-8 w-8" />

                <View class="flex-1 gap-0.5">
                  <Text class="truncate text-xs font-medium text-foreground">
                    {displayName(user)}
                  </Text>
                  <Text class="truncate text-[10px] text-muted-foreground">
                    {props.signingOut ? "正在退出…" : roleLabel(user)}
                  </Text>
                </View>
              </View>

              <Button
                testID="sidebar-sign-out"
                onPress={props.onSignOut}
                disabled={props.signingOut}
                busy={props.signingOut}
                accessibilityLabel="退出登录"
                tooltip={
                  <Tooltip class="rounded-md border border-border bg-popover px-2 py-1 text-[11px] text-muted-foreground shadow-lg">
                    退出登录
                  </Tooltip>
                }
                class="h-8 w-8 shrink-0 items-center justify-center rounded-md border border-transparent hover:border-border hover:bg-muted active:bg-muted disabled:opacity-40"
              >
                <Icon icon={Logout} size={15} class="text-muted-foreground" />
              </Button>
            </View>
          );
        }}
      </View>
    </View>
  );
}
