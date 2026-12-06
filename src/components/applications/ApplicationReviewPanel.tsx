import { Text, View } from "nsh";
import { Button, Input } from "nsh/base";

export function ApplicationReviewPanel(props: {
  approving: boolean;
  shopName: string;
  note: () => string;
  error: () => string | null;
  submitting: () => boolean;
  onNoteChange: (value: string) => void;
  onCancel: () => void;
  onSubmit: () => void;
}) {
  return (
    <View class="gap-3 border-t border-border bg-muted/10 px-6 py-4">
      <View class="gap-1">
        <Text class="text-sm font-medium text-foreground">
          {props.approving ? "确认通过" : "拒绝申请"}
        </Text>
        <Text class="text-xs leading-5 text-muted-foreground">
          {props.approving
            ? `通过后会为「${props.shopName}」创建未激活账号，并发送设密邀请邮件。`
            : "请填写拒绝原因，申请人会看到这段说明。"}
        </Text>
      </View>

      {props.approving ? null : (
        <Input
          testID="reject-note"
          multiline
          value={props.note()}
          onChange={({ value }) => props.onNoteChange(value)}
          placeholder="例如：店铺资料不完整"
          class="min-h-[88px] rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary"
        />
      )}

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
          testID={props.approving ? "confirm-approve" : "confirm-reject"}
          onPress={props.onSubmit}
          disabled={props.submitting()}
          busy={props.submitting()}
          class={
            props.approving
              ? "rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
              : "rounded-md bg-destructive px-3 py-2 hover:bg-destructive/90 active:bg-destructive/90 disabled:opacity-40"
          }
        >
          <Text
            class={
              props.approving
                ? "text-xs font-semibold text-primary-foreground"
                : "text-xs font-semibold text-white"
            }
          >
            {props.submitting()
              ? "处理中…"
              : props.approving
                ? "确认通过"
                : "确认拒绝"}
          </Text>
        </Button>
      </View>
    </View>
  );
}
