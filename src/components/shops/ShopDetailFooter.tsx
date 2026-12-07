import { Text, View } from "nsh";
import { Button } from "nsh/base";

import type { ShopStatus } from "../../api/types";

export function ShopDetailFooter(props: {
  status: () => ShopStatus;
  detailLoading: () => boolean;
  detailFailure: () => unknown;
  canFreeze: boolean;
  canUnfreeze: boolean;
  disabled: () => boolean;
  onFreeze: () => void;
  onUnfreeze: () => void;
}) {
  function footerText(): string {
    if (props.detailLoading()) {
      return "正在读取店铺状态…";
    }
    if (props.detailFailure() !== undefined) {
      return "店铺详情加载失败";
    }
    if (props.status() === "active") {
      return props.canFreeze ? "店铺操作" : "当前账号没有冻结权限";
    }
    return props.canUnfreeze ? "店铺操作" : "当前账号没有解冻权限";
  }

  return (
    <View class="flex-row items-center justify-between gap-3 border-t border-border px-6 py-4">
      <Text class="text-xs text-muted-foreground">
        {() => footerText()}
      </Text>

      {() => {
        const active = props.status() === "active";
        const canAct = active ? props.canFreeze : props.canUnfreeze;
        if (!canAct) {
          return null;
        }

        return (
          <Button
            testID={active ? "shop-freeze" : "shop-unfreeze"}
            onPress={active ? props.onFreeze : props.onUnfreeze}
            disabled={props.disabled()}
            class={
              active
                ? "rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 hover:bg-destructive/15 active:bg-destructive/20 disabled:opacity-40"
                : "rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
            }
          >
            <Text
              class={
                active
                  ? "text-xs text-destructive"
                  : "text-xs font-semibold text-primary-foreground"
              }
            >
              {active ? "冻结店铺" : "解冻店铺"}
            </Text>
          </Button>
        );
      }}
    </View>
  );
}
