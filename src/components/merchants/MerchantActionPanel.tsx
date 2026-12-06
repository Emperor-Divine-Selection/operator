import { Text, View } from "nsh";
import { Button } from "nsh/base";

export function MerchantActionPanel(props: {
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
          {props.freezing ? "冻结商户账号" : "解冻商户账号"}
        </Text>
        <Text class="text-xs leading-5 text-muted-foreground">
          {props.freezing
            ? "冻结后这个商户不能登录，但不影响同店铺的其他账号。"
            : "解冻后这个商户可以重新登录。"}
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
            props.freezing
              ? "merchant-freeze-confirm"
              : "merchant-unfreeze-confirm"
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
            {props.submitting()
              ? "处理中…"
              : props.freezing
                ? "确认冻结"
                : "确认解冻"}
          </Text>
        </Button>
      </View>
    </View>
  );
}
