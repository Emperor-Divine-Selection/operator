import { Scroll, Text, View } from "nsh";
import { Button } from "nsh/base";

import type {
  OperatorProduct,
  OperatorProductDetail,
} from "../../api/types";
import { apiErrorMessage } from "../../utils/api-error";
import { ContentDialog } from "../ContentDialog";
import { ProductDetailBody } from "./ProductDetailBody";
import { ProductDetailHeader } from "./ProductDetailHeader";

export function ProductDetailDialog(props: {
  product: OperatorProduct;
  detail: () => OperatorProductDetail | null | undefined;
  detailLoading: () => boolean;
  detailFailure: () => unknown;
  closing: () => boolean;
  onClose: () => void;
  onRetryDetail: () => void;
}) {
  return (
    <ContentDialog
      open
      onOpenChange={(open) => {
        if (!open) {
          props.onClose();
        }
      }}
      closeOnEscape={!props.closing()}
      closeOnBackdropPress={!props.closing()}
      closing={props.closing}
      widthClass="w-[720px]"
      class="flex-col gap-0 overflow-hidden rounded-2xl border border-border bg-card"
    >
      <ProductDetailHeader
        product={props.product}
        detail={props.detail}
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

      <Scroll class="max-h-[560px]">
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
    </ContentDialog>
  );
}
