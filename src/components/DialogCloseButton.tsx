import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { X } from "nsh-icon-tabler";

/** 统一的模态框关闭按钮：右上角 X。 */
export function DialogCloseButton(props: {
  testID: string;
  label?: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Button
      testID={props.testID}
      onPress={props.onPress}
      disabled={props.disabled ?? false}
      accessibilityLabel={props.label ?? "关闭"}
      class="h-8 w-8 shrink-0 items-center justify-center rounded-md border border-transparent hover:border-border hover:bg-muted active:bg-muted disabled:opacity-40"
    >
      <Icon icon={X} size={16} class="text-muted-foreground" />
    </Button>
  );
}
