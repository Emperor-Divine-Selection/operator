import { Image, Text, View } from "nsh";
import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { X } from "nsh-icon-tabler";

import type {
  OperatorProduct,
  OperatorProductDetail,
} from "../../api/types";
import { EntityAvatar } from "../EntityAvatar";
import { StatusPill } from "../StatusPill";
import { ProductStatusBadge } from "./ProductStatusBadge";

export function ProductDetailHeader(props: {
  product: OperatorProduct;
  detail: () => OperatorProductDetail | null | undefined;
  disabled: () => boolean;
  onClose: () => void;
}) {
  const detail = () => props.detail();
  const status = () => detail()?.status ?? props.product.status;
  const forcedOffShelf = () =>
    detail()?.forced_off_shelf ?? props.product.forced_off_shelf;
  const archived = () => detail()?.archived ?? props.product.archived;
  const name = () => detail()?.name ?? props.product.name;
  const subtitle = () => detail()?.subtitle ?? props.product.subtitle;
  const coverImageUrl = () =>
    detail()?.images.find((image) => image.is_cover)?.image_url ??
    props.product.cover_image_url;
  const categoryName = () => detail()?.category.name ?? "";
  const shopName = () => detail()?.shop_name ?? props.product.shop_name;

  return (
    <View class="flex-row items-start justify-between gap-4 border-b border-border px-6 py-5">
      <View class="flex-row items-center gap-4">
        {() =>
          coverImageUrl() ? (
            <Image
              src={coverImageUrl()}
              class="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border object-cover"
            />
          ) : (
            <EntityAvatar
              name={name()}
              url=""
              class="h-16 w-16"
              fallbackClass="text-xl"
            />
          )
        }

        <View class="gap-1.5">
          <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            商品监管
          </Text>
          <View class="flex-row flex-wrap items-center gap-2">
            <Text class="text-xl font-semibold text-foreground">
              {name()}
            </Text>
            <ProductStatusBadge
              status={status()}
              forcedOffShelf={forcedOffShelf()}
            />
            {() =>
              archived() ? (
                <StatusPill tone="neutral" label="已归档" />
              ) : null
            }
          </View>
          <Text class="text-xs text-muted-foreground">
            {() => subtitle() || "暂无副标题"}
          </Text>
          <Text class="text-[11px] text-muted-foreground">
            {() =>
              [shopName(), categoryName()].filter(Boolean).join(" · ") ||
              "店铺信息暂缺"
            }
          </Text>
        </View>
      </View>

      <Button
        testID="product-detail-close"
        onPress={props.onClose}
        disabled={props.disabled()}
        accessibilityLabel="关闭商品详情"
        class="h-8 w-8 shrink-0 items-center justify-center rounded-md border border-transparent hover:border-border hover:bg-muted active:bg-muted disabled:opacity-40"
      >
        <Icon icon={X} size={16} class="text-muted-foreground" />
      </Button>
    </View>
  );
}
