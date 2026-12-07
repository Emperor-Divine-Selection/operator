import { Text, View } from "nsh";
import { Button, Input } from "nsh/base";

const MIN_REASON_LENGTH = 2;
const MAX_REASON_LENGTH = 200;

export function ProductActionPanel(props: {
  mode: "force_off_shelf" | "allow_publish";
  reason: () => string;
  error: () => string | null;
  busy: () => boolean;
  onReasonChange: (value: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const forcing = () => props.mode === "force_off_shelf";
  const trimmedReason = () => props.reason().trim();
  const reasonInvalid = () =>
    forcing() && trimmedReason().length < MIN_REASON_LENGTH;

  return (
    <View class="gap-3 border-t border-border bg-muted/10 px-6 py-4">
      <View class="gap-1">
        <Text class="text-sm font-medium text-foreground">
          {() => (forcing() ? "强制下架商品" : "解除强制下架")}
        </Text>
        <Text class="text-xs leading-5 text-muted-foreground">
          {() =>
            forcing()
              ? "下架后商品立即从顾客端消失，商家不能自行重新上架。请填写原因，监管记录里会保留这段说明。"
              : "解除后商品不会自动上架，需要商家自己重新上架。"}
        </Text>
      </View>

      {() =>
        forcing() ? (
          <View class="gap-1.5">
            <Input
              testID="product-force-off-reason"
              multiline
              value={props.reason()}
              maxLength={MAX_REASON_LENGTH}
              onChange={({ value }) => props.onReasonChange(value)}
              placeholder="例如：商品描述含违规内容"
              class="min-h-[88px] rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary"
            />
            <View class="flex-row items-center justify-between gap-3">
              <Text class="text-[10px] text-muted-foreground">
                原因至少 {MIN_REASON_LENGTH} 个字，最多 {MAX_REASON_LENGTH} 个字
              </Text>
              <Text class="text-[10px] text-muted-foreground/70">
                {() => `${trimmedReason().length}/${MAX_REASON_LENGTH}`}
              </Text>
            </View>
          </View>
        ) : null
      }

      {() =>
        props.error() === null ? null : (
          <Text class="text-xs text-destructive">{props.error()}</Text>
        )
      }

      <View class="flex-row justify-end gap-2">
        <Button
          testID="product-action-cancel"
          onPress={props.onCancel}
          disabled={props.busy()}
          class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
        >
          <Text class="text-xs text-muted-foreground">取消</Text>
        </Button>
        <Button
          testID={
            forcing()
              ? "product-force-off-confirm"
              : "product-allow-publish-confirm"
          }
          onPress={props.onConfirm}
          disabled={props.busy() || reasonInvalid()}
          busy={props.busy()}
          class={
            forcing()
              ? "rounded-md bg-destructive px-3 py-2 hover:bg-destructive/90 active:bg-destructive/90 disabled:opacity-40"
              : "rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
          }
        >
          <Text
            class={
              forcing()
                ? "text-xs font-semibold text-white"
                : "text-xs font-semibold text-primary-foreground"
            }
          >
            {() =>
              props.busy()
                ? "处理中…"
                : forcing()
                  ? "确认下架"
                  : "确认解除"
            }
          </Text>
        </Button>
      </View>
    </View>
  );
}
