import { LayoutAnimation, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { X } from "nsh-icon-tabler";

import type {
  ShopDetail,
  ShopStatus,
  ShopSummary,
} from "../../api/types";
import { apiErrorMessage } from "../../utils/api-error";
import { formatDateTime } from "../../utils/format";
import { ContentDialog } from "../ContentDialog";
import { EntityAvatar } from "../EntityAvatar";
import { DetailField } from "../forms/FormBits";
import { LifecycleBadge } from "../LifecycleBadge";
import { ShopActionPanel } from "./ShopActionPanel";
import { ShopDetailFooter } from "./ShopDetailFooter";

type ShopAction = "freeze" | "unfreeze";

export function ShopDetailDialog(props: {
  shop: ShopSummary;
  detail: () => ShopDetail | null | undefined;
  detailLoading: () => boolean;
  detailFailure: () => unknown;
  closing: () => boolean;
  canFreeze: boolean;
  canUnfreeze: boolean;
  onClose: () => void;
  onRetryDetail: () => void;
  onChangeStatus: (status: ShopStatus) => Promise<void>;
}) {
  const action = signal<ShopAction | null>(null);
  const error = signal<string | null>(null);
  const submitting = signal(false);

  const disabled = () => props.closing() || submitting();
  const status = () => props.detail()?.status ?? props.shop.status;
  const logoUrl = () => props.detail()?.logo_url ?? props.shop.logo_url;
  const description = () =>
    props.detail()?.description ?? props.shop.description;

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
      await props.onChangeStatus(
        current === "freeze" ? "frozen" : "active",
      );
      LayoutAnimation.configureNext(
        LayoutAnimation.Presets.easeInEaseOut,
      );
      action.set(null);
    } catch (failure) {
      error.set(
        apiErrorMessage(failure, "店铺状态变更失败", {
          1005: "没有操作店铺状态的权限",
          1006: "店铺状态已经变化，请刷新后重试",
        }),
      );
    } finally {
      submitting.set(false);
    }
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
      <View class="flex-row items-start justify-between gap-4 border-b border-border px-6 py-5">
        <View class="flex-row items-center gap-4">
          <EntityAvatar
            name={props.shop.name}
            url={logoUrl()}
            class="h-14 w-14"
            fallbackClass="text-lg"
          />

          <View class="min-w-0 gap-1.5">
            <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              店铺详情
            </Text>
            <View class="flex-row items-center gap-2.5">
              <Text class="truncate text-xl font-semibold text-foreground">
                {props.shop.name}
              </Text>
              <LifecycleBadge status={status()} />
            </View>
            <Text class="truncate text-[11px] text-muted-foreground">
              {() => description() || "暂无店铺简介"}
            </Text>
          </View>
        </View>

        <Button
          testID="shop-detail-close"
          onPress={props.onClose}
          disabled={disabled()}
          accessibilityLabel="关闭店铺详情"
          class="h-8 w-8 shrink-0 items-center justify-center rounded-md border border-transparent hover:border-border hover:bg-muted active:bg-muted disabled:opacity-40"
        >
          <Icon icon={X} size={16} class="text-muted-foreground" />
        </Button>
      </View>

      {() => {
        const failure = props.detailFailure();
        if (failure === undefined) {
          return null;
        }

        return (
          <View class="flex-row items-center justify-between gap-3 border-b border-destructive/20 bg-destructive/10 px-6 py-2.5">
            <Text class="flex-1 text-xs text-destructive">
              {apiErrorMessage(failure, "店铺详情加载失败", {
                1005: "没有查看店铺详情的权限",
                1006: "店铺不存在或已被删除",
              })}
            </Text>
            <Button
              onPress={props.onRetryDetail}
              class="rounded-md border border-destructive/30 px-2.5 py-1.5 hover:bg-destructive/15 active:bg-destructive/20"
            >
              <Text class="text-[11px] text-destructive">重试</Text>
            </Button>
          </View>
        );
      }}

      <Scroll class="max-h-[520px]">
        {() => {
          const detail = props.detail();
          if (detail === null || detail === undefined) {
            return (
              <View class="p-6">
                <View class="rounded-xl border border-border bg-background/40 p-5">
                  <Text class="text-xs text-muted-foreground">
                    {props.detailLoading()
                      ? "正在读取店铺详情…"
                      : "店铺详情暂时不可用"}
                  </Text>
                </View>
              </View>
            );
          }

          return (
            <View class="gap-4 p-6">
              <View class="rounded-xl border border-border bg-background/40 p-5">
                <View class="flex-row items-stretch gap-5">
                  <View class="flex-1 gap-3">
                    <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                      店铺信息
                    </Text>
                    <DetailField label="店铺名" value={detail.name} />
                    <DetailField
                      label="店铺 ID"
                      value={detail.id}
                      mono
                    />
                    <DetailField
                      label="店铺简介"
                      value={detail.description}
                    />
                    <DetailField
                      label="创建时间"
                      value={formatDateTime(detail.created_at)}
                    />
                  </View>

                  <View class="w-px bg-border" />

                  <View class="flex-1 gap-3">
                    <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                      店主与员工
                    </Text>
                    <DetailField
                      label="店主账号"
                      value={detail.owner_username}
                    />
                    <DetailField
                      label="店主邮箱"
                      value={detail.owner_email}
                    />
                    <DetailField
                      label="商户账号"
                      value={`${detail.merchant_count} 个`}
                    />
                  </View>
                </View>
              </View>

              <Text class="text-xs leading-5 text-muted-foreground">
                冻结只影响店铺对外营业，不会删除商品和订单。
              </Text>
            </View>
          );
        }}
      </Scroll>

      {() => {
        const current = action();
        if (current !== null) {
          return (
            <ShopActionPanel
              freezing={current === "freeze"}
              error={error}
              submitting={submitting}
              onCancel={closeAction}
              onConfirm={confirmAction}
            />
          );
        }

        return (
          <ShopDetailFooter
            status={status}
            detailLoading={props.detailLoading}
            detailFailure={props.detailFailure}
            canFreeze={props.canFreeze}
            canUnfreeze={props.canUnfreeze}
            disabled={disabled}
            onFreeze={() => openAction("freeze")}
            onUnfreeze={() => openAction("unfreeze")}
          />
        );
      }}
    </ContentDialog>
  );
}
