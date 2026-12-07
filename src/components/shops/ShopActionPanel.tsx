import { Text, View } from "nsh";
import { Button } from "nsh/base";

export function ShopActionPanel(props: {
  freezing: boolean;
  error: () => string | null;
  submitting: () => boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <View class="gap-3 border-t border-border bg-muted/10 px-6 py-4">
      <View class="gap-1">
        <Text class="text-sm font-medium text-foreground">
          {props.freezing ? "冻结店铺" : "解冻店铺"}
        </Text>
        <Text class="text-xs leading-5 text-muted-foreground">
          {props.freezing
            ? "冻结后店铺会停止对外营业，店内商品不会继续展示。"
            : "解冻后店铺恢复对外营业，店内账号可以继续经营。"}
        </Text>
      </View>

      {() =>
        props.error() === null ? null : (
          <Text class="text-xs text-destructive">{props.error()}</Text>
        )
      }

      <View class="flex-row justify-end gap-2">
        <Button
          onPress={props.onCancel}
          disabled={props.submitting()}
          class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
        >
          <Text class="text-xs text-muted-foreground">取消</Text>
        </Button>
        <Button
          testID={
            props.freezing ? "shop-freeze-confirm" : "shop-unfreeze-confirm"
          }
          onPress={props.onConfirm}
          disabled={props.submitting()}
          busy={props.submitting()}
          class={
            props.freezing
              ? "rounded-md bg-destructive px-3 py-2 hover:bg-destructive/90 active:bg-destructive/90 disabled:opacity-40"
              : "rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
          }
        >
          <Text
            class={
              props.freezing
                ? "text-xs font-semibold text-white"
                : "text-xs font-semibold text-primary-foreground"
            }
          >
            {() =>
              props.submitting()
                ? "处理中…"
                : props.freezing
                  ? "确认冻结"
                  : "确认解冻"
            }
          </Text>
        </Button>
      </View>
    </View>
  );
}
