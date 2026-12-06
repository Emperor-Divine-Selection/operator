import { LayoutAnimation, signal, Text, View } from "nsh";
import { Button } from "nsh/base";

import type {
  MerchantAccount,
  ShopDetail,
  ShopStatus,
} from "../../api/types";
import { apiErrorMessage } from "../../utils/api-error";
import { formatDateTime } from "../../utils/format";
import { ContentDialog } from "../ContentDialog";
import { LifecycleBadge } from "../LifecycleBadge";
import { DetailField } from "../forms/FormBits";
import { MerchantDetailHeader } from "./MerchantDetailHeader";
import { MerchantShopActionPanel } from "./MerchantShopActionPanel";

type ShopAction = "freeze" | "unfreeze";

function roleText(role: MerchantAccount["role"]): string {
  return role === "owner" ? "店主" : role === "staff" ? "店小二" : role;
}

export function MerchantDetailDialog(props: {
  merchant: MerchantAccount;
  shop: () => ShopDetail | null | undefined;
  shopLoading: () => boolean;
  shopFailure: () => unknown;
  closing: () => boolean;
  canFreeze: boolean;
  canUnfreeze: boolean;
  onClose: () => void;
  onRetryShop: () => void;
  onChangeShopStatus: (status: ShopStatus) => Promise<void>;
}) {
  const action = signal<ShopAction | null>(null);
  const error = signal<string | null>(null);
  const submitting = signal(false);

  const disabled = () => props.closing() || submitting();

  function openAction(next: ShopAction) {
    if (disabled()) {
      return;
    }

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    error.set(null);
    action.set(next);
  }

  function closeAction() {
    if (submitting()) {
      return;
    }

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    error.set(null);
    action.set(null);
  }

  async function confirmAction() {
    const current = action();
    if (current === null || disabled()) {
      return;
    }

    submitting.set(true);
    error.set(null);

    try {
      await props.onChangeShopStatus(
        current === "freeze" ? "frozen" : "active",
      );
      LayoutAnimation.configureNext(
        LayoutAnimation.Presets.easeInEaseOut,
      );
      action.set(null);
    } catch (failure) {
      error.set(
        apiErrorMessage(failure, "店铺状态变更失败", {
          1005: "没有操作店铺的权限",
          1006: "店铺状态已变更",
        }),
      );
    } finally {
      submitting.set(false);
    }
  }

  function footerText(): string {
    if (props.shopLoading()) {
      return "正在读取店铺状态…";
    }
    if (props.shopFailure() !== undefined) {
      return "店铺信息加载失败";
    }

    const shop = props.shop();
    if (!shop) {
      return "店铺信息不可用";
    }
    if (shop.status === "active") {
      return props.canFreeze
        ? "店铺操作"
        : "当前账号没有冻结店铺权限";
    }
    return props.canUnfreeze
      ? "店铺操作"
      : "当前账号没有解冻店铺权限";
  }

  return (
    <ContentDialog
      open
      onOpenChange={(open) => {
        if (!open && !disabled()) {
          props.onClose();
        }
      }}
      closeOnEscape={!disabled()}
      closeOnBackdropPress={!disabled()}
      closing={props.closing}
      widthClass="w-[720px]"
      class="flex-col gap-0 overflow-hidden rounded-2xl border border-border bg-card"
    >
      <MerchantDetailHeader
        merchant={props.merchant}
        shop={props.shop}
        disabled={disabled}
        onClose={props.onClose}
      />

      {() => {
        const failure = props.shopFailure();
        if (failure === undefined) {
          return null;
        }
        return (
          <View class="flex-row items-center justify-between gap-3 border-b border-destructive/20 bg-destructive/10 px-6 py-2.5">
            <Text class="flex-1 text-xs text-destructive">
              {apiErrorMessage(failure, "店铺信息加载失败", {
                1005: "没有查看店铺详情的权限",
                1006: "店铺不存在或已被删除",
              })}
            </Text>
            <Button
              onPress={props.onRetryShop}
              class="rounded-md border border-destructive/30 px-2.5 py-1.5 hover:bg-destructive/15 active:bg-destructive/20"
            >
              <Text class="text-[11px] text-destructive">重试</Text>
            </Button>
          </View>
        );
      }}

      <View class="gap-4 p-6">
        <View class="rounded-xl border border-border bg-background/40 p-5">
          <View class="flex-row items-stretch gap-5">
            <View class="flex-1 gap-3">
              <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                商户账号
              </Text>
              <DetailField
                label="账号"
                value={props.merchant.username}
              />
              <DetailField label="邮箱" value={props.merchant.email} />
              <DetailField
                label="角色"
                value={roleText(props.merchant.role)}
              />
              <View class="items-start gap-1">
                <Text class="text-[10px] tracking-[0.08em] text-muted-foreground">
                  账号状态
                </Text>
                <LifecycleBadge status={props.merchant.status} />
              </View>
              <DetailField
                label="创建时间"
                value={formatDateTime(props.merchant.created_at)}
                mono
              />
            </View>

            <View class="w-px bg-border" />

            <View class="flex-1 gap-3">
              <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                店铺信息
              </Text>
              {() => {
                if (props.shopLoading()) {
                  return (
                    <Text class="text-xs text-muted-foreground">
                      正在读取店铺信息…
                    </Text>
                  );
                }

                const shop = props.shop();
                if (!shop) {
                  return (
                    <Text class="text-xs text-muted-foreground">
                      暂无店铺信息
                    </Text>
                  );
                }

                return (
                  <>
                    <DetailField
                      label="店主账号"
                      value={shop.owner_username}
                    />
                    <DetailField
                      label="店主邮箱"
                      value={shop.owner_email}
                    />
                    <DetailField
                      label="商户数"
                      value={`${shop.merchant_count} 个`}
                    />
                    <DetailField
                      label="店铺创建时间"
                      value={formatDateTime(shop.created_at)}
                      mono
                    />
                  </>
                );
              }}
            </View>
          </View>
        </View>

        <Text class="text-xs leading-5 text-muted-foreground">
          冻结 / 解冻只改变店铺状态，不会删除商户账号。
        </Text>
      </View>

      {() => {
        const current = action();
        if (current !== null) {
          return (
            <MerchantShopActionPanel
              freezing={current === "freeze"}
              error={error}
              submitting={submitting}
              onCancel={closeAction}
              onConfirm={confirmAction}
            />
          );
        }

        const shop = props.shop();
        const shopAction =
          shop?.status === "active"
            ? props.canFreeze
              ? "freeze"
              : null
            : shop?.status === "frozen"
              ? props.canUnfreeze
                ? "unfreeze"
                : null
              : null;

        return (
          <View class="flex-row items-center justify-between gap-3 border-t border-border px-6 py-4">
            <Text class="text-xs text-muted-foreground">
              {footerText()}
            </Text>

            {shopAction === "freeze" ? (
              <Button
                testID="merchant-freeze"
                onPress={() => openAction("freeze")}
                disabled={disabled()}
                class="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 hover:bg-destructive/15 active:bg-destructive/20 disabled:opacity-40"
              >
                <Text class="text-xs text-destructive">冻结店铺</Text>
              </Button>
            ) : shopAction === "unfreeze" ? (
              <Button
                testID="merchant-unfreeze"
                onPress={() => openAction("unfreeze")}
                disabled={disabled()}
                class="rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
              >
                <Text class="text-xs font-semibold text-primary-foreground">
                  解冻店铺
                </Text>
              </Button>
            ) : null}
          </View>
        );
      }}
    </ContentDialog>
  );
}
