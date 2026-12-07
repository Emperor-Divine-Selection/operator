import {
  effect,
  LayoutAnimation,
  resource,
  Scroll,
  signal,
  Text,
  View,
} from "nsh";
import { Button } from "nsh/base";

import { ApiError } from "../../api/client";
import { listProductModerationLogs } from "../../api/products";
import type {
  OperatorProduct,
  OperatorProductDetail,
} from "../../api/types";
import { auth } from "../../stores/auth";
import { apiErrorMessage } from "../../utils/api-error";
import { ContentDialog } from "../ContentDialog";
import { ProductActionPanel } from "./ProductActionPanel";
import { ProductDetailBody } from "./ProductDetailBody";
import { ProductDetailFooter } from "./ProductDetailFooter";
import { ProductDetailHeader } from "./ProductDetailHeader";
import {
  MAX_MODERATION_LOGS,
  ProductModerationHistory,
} from "./ProductModerationHistory";

export type ProductAction = "force_off_shelf" | "allow_publish";

const LOG_PAGE_SIZE = 20;
const LOG_MAX = MAX_MODERATION_LOGS;

export function ProductDetailDialog(props: {
  product: OperatorProduct;
  detail: () => OperatorProductDetail | null | undefined;
  detailLoading: () => boolean;
  detailFailure: () => unknown;
  closing: () => boolean;
  canForceOffShelf: boolean;
  canAllowPublish: boolean;
  onClose: () => void;
  onRetryDetail: () => void;
  onForceOffShelf: (reason: string) => Promise<void>;
  onAllowPublish: () => Promise<void>;
}) {
  const action = signal<ProductAction | null>(null);
  const reason = signal("");
  const error = signal<string | null>(null);
  const submitting = signal(false);
  const logLimit = signal(LOG_PAGE_SIZE);

  const logs = resource(
    () => ({ productId: props.product.id, limit: logLimit() }),
    ({ productId, limit }) =>
      listProductModerationLogs(productId, {
        page: 1,
        page_size: limit,
      }),
  );

  effect(() => {
    const failure = logs.error();
    if (failure instanceof ApiError && failure.code === 1002) {
      auth.refresh();
    }
  });

  const disabled = () => props.closing() || submitting();

  function openAction(next: ProductAction) {
    if (disabled()) {
      return;
    }

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    error.set(null);
    reason.set("");
    action.set(next);
  }

  function closeAction() {
    if (submitting()) {
      return;
    }

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    error.set(null);
    reason.set("");
    action.set(null);
  }

  function loadMoreLogs() {
    logLimit.update((value) => Math.min(value + LOG_PAGE_SIZE, LOG_MAX));
  }

  async function confirmAction() {
    const current = action();
    if (current === null || disabled()) {
      return;
    }

    submitting.set(true);
    error.set(null);

    try {
      if (current === "force_off_shelf") {
        await props.onForceOffShelf(reason().trim());
      } else {
        await props.onAllowPublish();
      }

      LayoutAnimation.configureNext(
        LayoutAnimation.Presets.easeInEaseOut,
      );
      reason.set("");
      action.set(null);
      logs.refetch();
    } catch (failure) {
      error.set(
        current === "force_off_shelf"
          ? apiErrorMessage(failure, "强制下架失败", {
              1005: "没有强制下架的权限",
              1006: "商品状态已经变化，请刷新后重试",
            })
          : apiErrorMessage(failure, "解除强制下架失败", {
              1005: "没有解除强制下架的权限",
              1006: "商品状态已经变化，请刷新后重试",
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
      <ProductDetailHeader
        product={props.product}
        detail={props.detail}
        disabled={disabled}
        onClose={props.onClose}
      />

      {() => {
        const failure = props.detailFailure();
        if (failure === undefined) {
          return null;
        }

        return (
          <View class="flex-row items-center justify-between gap-3 border-b border-destructive/20 bg-destructive/10 px-6 py-2.5">
            <Text class="flex-1 text-xs text-destructive">
              {apiErrorMessage(failure, "商品详情加载失败", {
                1005: "没有查看商品详情的权限",
                1006: "商品不存在或已被删除",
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
                      ? "正在读取商品详情…"
                      : "商品详情暂时不可用"}
                  </Text>
                </View>
              </View>
            );
          }

          return (
            <View class="gap-0">
              <ProductDetailBody detail={detail} />
              <View class="px-6 pb-6">
                <ProductModerationHistory
                  logs={() => logs()?.items}
                  loading={() => logs.loading()}
                  failure={() => logs.error()}
                  total={() => logs()?.meta.total ?? 0}
                  onRetry={() => logs.refetch()}
                  onLoadMore={loadMoreLogs}
                />
              </View>
            </View>
          );
        }}
      </Scroll>

      {() => {
        const current = action();
        if (current !== null) {
          return (
            <ProductActionPanel
              mode={current}
              reason={reason}
              error={error}
              busy={submitting}
              onReasonChange={(value) => {
                reason.set(value);
                error.set(null);
              }}
              onCancel={closeAction}
              onConfirm={confirmAction}
            />
          );
        }

        return (
          <ProductDetailFooter
            detail={props.detail}
            loading={props.detailLoading}
            failure={props.detailFailure}
            disabled={disabled}
            canForceOffShelf={props.canForceOffShelf}
            canAllowPublish={props.canAllowPublish}
            onForceOffShelf={() => openAction("force_off_shelf")}
            onAllowPublish={() => openAction("allow_publish")}
          />
        );
      }}
    </ContentDialog>
  );
}
