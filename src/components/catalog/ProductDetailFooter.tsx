import { Text, View } from "nsh";
import { Button } from "nsh/base";

import type { OperatorProductDetail } from "../../api/types";

export function ProductDetailFooter(props: {
  detail: () => OperatorProductDetail | null | undefined;
  loading: () => boolean;
  failure: () => unknown;
  disabled: () => boolean;
  canForceOffShelf: boolean;
  canAllowPublish: boolean;
  onForceOffShelf: () => void;
  onAllowPublish: () => void;
}) {
  function actionFor(
    detail: OperatorProductDetail | null | undefined,
  ): "force_off_shelf" | "allow_publish" | null {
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

  function footerText(): string {
    if (props.loading()) {
      return "正在读取商品状态…";
    }
    if (props.failure() !== undefined) {
      return "商品详情加载失败";
    }

    const detail = props.detail();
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
    <View class="flex-row items-center justify-between gap-3 border-t border-border px-6 py-4">
      <Text class="text-xs text-muted-foreground">
        {() => footerText()}
      </Text>

      {() => {
        const next = actionFor(props.detail());

        if (next === "force_off_shelf") {
          return (
            <Button
              testID="product-force-off"
              onPress={props.onForceOffShelf}
              disabled={props.disabled()}
              class="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 hover:bg-destructive/15 active:bg-destructive/20 disabled:opacity-40"
            >
              <Text class="text-xs text-destructive">强制下架</Text>
            </Button>
          );
        }

        if (next === "allow_publish") {
          return (
            <Button
              testID="product-allow-publish"
              onPress={props.onAllowPublish}
              disabled={props.disabled()}
              class="rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
            >
              <Text class="text-xs font-semibold text-primary-foreground">
                解除强制下架
              </Text>
            </Button>
          );
        }

        return null;
      }}
    </View>
  );
}
