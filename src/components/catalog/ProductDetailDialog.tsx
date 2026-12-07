import { LayoutAnimation, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh/base";

import type {
  OperatorProduct,
  OperatorProductDetail,
} from "../../api/types";
import { apiErrorMessage } from "../../utils/api-error";
import { ContentDialog } from "../ContentDialog";
import { ProductActionPanel } from "./ProductActionPanel";
import { ProductDetailBody } from "./ProductDetailBody";
import { ProductDetailHeader } from "./ProductDetailHeader";

export type ProductAction = "force_off_shelf" | "allow_publish";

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

  function actionFor(
    detail: OperatorProductDetail | null | undefined,
  ): ProductAction | null {
    if (!detail || detail.archived) {
      return null;
    }
    if (detail.forced_off_shelf) {
      return props.canAllowPublish ? "allow_publish" : null;
    }
    if (detail.status === "on_sale") {
      return props.canForceOffShelf ? "force_off_shelf" : null;
    }
    return null;
  }

  function footerText(
    detail: OperatorProductDetail | null | undefined,
  ): string {
    if (props.detailLoading()) {
      return "正在读取商品状态…";
    }
    if (props.detailFailure() !== undefined) {
      return "商品详情加载失败";
    }
    if (!detail) {
      return "商品详情不可用";
    }
    if (detail.archived) {
      return "归档商品不可操作";
    }
    if (detail.forced_off_shelf) {
      return props.canAllowPublish
        ? "商品已被强制下架"
        : "当前账号没有解除权限";
    }
    if (detail.status === "on_sale") {
      return props.canForceOffShelf
        ? "监管操作"
        : "当前账号没有强制下架权限";
    }
    if (detail.status === "off_shelf") {
      return "商品已由商家自行下架";
    }
    return "草稿商品不可监管操作";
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

          return <ProductDetailBody detail={detail} />;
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

        const detail = props.detail();
        const next = actionFor(detail);

        return (
          <View class="flex-row items-center justify-between gap-3 border-t border-border px-6 py-4">
            <Text class="text-xs text-muted-foreground">
              {footerText(detail)}
            </Text>

            {next === "force_off_shelf" ? (
              <Button
                testID="product-force-off"
                onPress={() => openAction("force_off_shelf")}
                disabled={disabled()}
                class="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 hover:bg-destructive/15 active:bg-destructive/20 disabled:opacity-40"
              >
                <Text class="text-xs text-destructive">强制下架</Text>
              </Button>
            ) : next === "allow_publish" ? (
              <Button
                testID="product-allow-publish"
                onPress={() => openAction("allow_publish")}
                disabled={disabled()}
                class="rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
              >
                <Text class="text-xs font-semibold text-primary-foreground">
                  解除强制下架
                </Text>
              </Button>
            ) : null}
          </View>
        );
      }}
    </ContentDialog>
  );
}
