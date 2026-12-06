import { Text, View } from "nsh";
import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { X } from "nsh-icon-tabler";

import type { MerchantAccount, ShopDetail } from "../../api/types";
import { LifecycleBadge } from "../LifecycleBadge";

function roleText(role: MerchantAccount["role"]): string {
  if (role === "owner") {
    return "店主";
  }
  if (role === "staff") {
    return "店小二";
  }
  return role;
}

export function MerchantDetailHeader(props: {
  merchant: MerchantAccount;
  shop: () => ShopDetail | null | undefined;
  disabled: () => boolean;
  onClose: () => void;
}) {
  const initial = props.merchant.shop_name.trim().slice(0, 1) || "商";

  return (
    <View class="flex-row items-start justify-between border-b border-border px-6 py-5">
      <View class="flex-row items-center gap-4">
        <View class="h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/30">
          <Text class="text-lg font-semibold text-foreground">
            {initial}
          </Text>
        </View>

        <View class="gap-1.5">
          <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            商户详情
          </Text>
          <View class="flex-row items-center gap-2.5">
            <Text class="text-xl font-semibold text-foreground">
              {props.merchant.shop_name}
            </Text>
            {() => {
              const shop = props.shop();
              return shop ? (
                <LifecycleBadge status={shop.status} />
              ) : null;
            }}
          </View>
          <Text class="text-xs text-muted-foreground">
            {props.merchant.username} · {roleText(props.merchant.role)}
          </Text>
        </View>
      </View>

      <Button
        testID="close-merchant-detail"
        onPress={props.onClose}
        disabled={props.disabled()}
        accessibilityLabel="关闭商户详情"
        class="h-8 w-8 shrink-0 items-center justify-center rounded-md border border-transparent hover:border-border hover:bg-muted active:bg-muted disabled:opacity-40"
      >
        <Icon icon={X} size={16} class="text-muted-foreground" />
      </Button>
    </View>
  );
}
