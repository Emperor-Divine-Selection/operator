import { Text, View } from "nsh";

import { DialogCloseButton } from "./DialogCloseButton";

/** 表单 / 确认模态框的统一头部：标题、说明、右上角 X。 */
export function DialogHeader(props: {
  title: string;
  description?: string;
  closeTestID: string;
  disabled?: boolean;
  onClose: () => void;
}) {
  return (
    <View class="flex-row items-start justify-between gap-4">
      <View class="min-w-0 flex-1 gap-1">
        <Text class="text-lg text-foreground">{props.title}</Text>
        {() =>
          props.description ? (
            <Text class="text-sm leading-5 text-muted-foreground">
              {props.description}
            </Text>
          ) : null
        }
      </View>

      <DialogCloseButton
        testID={props.closeTestID}
        disabled={props.disabled ?? false}
        onPress={props.onClose}
      />
    </View>
  );
}
