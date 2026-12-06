import { Text, View } from "nsh";
import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { X } from "nsh-icon-tabler";

import type { MerchantAccount, MerchantDetail } from "../../api/types";
import { EntityAvatar } from "../EntityAvatar";
import { LifecycleBadge } from "../LifecycleBadge";

function roleText(role: MerchantAccount["role"]): string {
  return role === "owner" ? "店主" : role === "staff" ? "店小二" : role;
}

export function MerchantDetailHeader(props: {
  merchant: MerchantAccount;
  detail: () => MerchantDetail | null | undefined;
  disabled: () => boolean;
  onClose: () => void;
}) {
  const detail = () => props.detail();
  const shopName = () => detail()?.shop_name || props.merchant.shop_name;
  const roleName = () => detail()?.role_name || roleText(props.merchant.role);
  const accountName = () => {
    const info = detail();
    if (info === null || info === undefined) {
      return props.merchant.username;
    }
    return info.nickname || info.username;
  };
  const status = () => detail()?.status ?? props.merchant.status;

  return (
    <View class="flex-row items-start justify-between border-b border-border px-6 py-5">
      <View class="flex-row items-center gap-4">
        <EntityAvatar
          name={shopName()}
          url={detail()?.shop_logo_url ?? ""}
          class="h-14 w-14"
          fallbackClass="text-lg"
        />

        <View class="gap-1.5">
          <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            商户详情
          </Text>
          <View class="flex-row items-center gap-2.5">
            <Text class="text-xl font-semibold text-foreground">
              {shopName()}
            </Text>
            <LifecycleBadge status={status()} />
          </View>
          <Text class="text-xs text-muted-foreground">
            {accountName()} · {roleName()}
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
