import { cleanup, Overlay, signal, Text, View } from "nsh";
import { Toast, ToastStack, type ToastEntry } from "nsh/base";
import { Icon } from "nsh-icon";
import { AlertCircle, CircleCheck, InfoCircle, X } from "nsh-icon-tabler";

import {
  TOAST_MOTION,
  toast,
  type ToastItem,
  type ToastTone,
} from "../stores/toast";

type ToneMeta = {
  icon: string;
  iconClass: string;
  tileClass: string;
  accentClass: string;
};

const TONE_META: Record<ToastTone, ToneMeta> = {
  success: {
    icon: CircleCheck,
    iconClass: "text-[#0f7a55] dark:text-[#35e0a1]",
    tileClass:
      "border-[#b8e6d2] bg-[#e6f7ef] dark:border-[#1c4a3a] dark:bg-[#0b1a15]",
    accentClass: "bg-[#0f7a55] dark:bg-[#35e0a1]",
  },
  error: {
    icon: AlertCircle,
    iconClass: "text-destructive",
    tileClass: "border-destructive/20 bg-destructive/10",
    accentClass: "bg-destructive",
  },
  info: {
    icon: InfoCircle,
    iconClass: "text-primary",
    tileClass: "border-primary/20 bg-primary/10",
    accentClass: "bg-primary",
  },
};

function ToastCard(props: { entry: ToastEntry; onDismiss: () => void }) {
  const item = props.entry.value as ToastItem;
  const meta = TONE_META[item.tone];

  return (
    <Toast
      testID={props.entry.id}
      transitionStatus={props.entry.status}
      startingClass="opacity-0 translate-x-6 -translate-y-2 scale-95"
      endingClass="opacity-0 translate-x-10 -translate-y-1 scale-95"
      swipingClass="transition-none"
      swipeDirection="right"
      swipeThreshold={56}
      onDismissRequest={props.onDismiss}
      accessibilityLabel={
        item.description
          ? `${item.title}：${item.description}`
          : item.title
      }
      class="w-full overflow-hidden rounded-xl border border-border bg-card shadow-lg transition-all duration-300 ease-out"
    >
      <View class="flex-row items-stretch">
        <View class={`w-[3px] shrink-0 ${meta.accentClass}`} />

        <View class="flex-1 flex-row items-start gap-3 p-4">
          <View
            class={`h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${meta.tileClass}`}
          >
            <Icon icon={meta.icon} size={16} class={meta.iconClass} />
          </View>

          <View class="flex-1 gap-1">
            <View class="flex-row items-start justify-between gap-3">
              <Text class="text-sm font-semibold leading-5 text-foreground">
                {item.title}
              </Text>

              <View
                role="button"
                testID={`${props.entry.id}-close`}
                accessibilityLabel="关闭提示"
                hitSlop={8}
                onPress={props.onDismiss}
                class="h-7 w-7 shrink-0 items-center justify-center rounded-md hover:bg-muted active:bg-muted"
              >
                <Icon
                  icon={X}
                  size={14}
                  class="text-muted-foreground"
                />
              </View>
            </View>

            {item.description ? (
              <Text class="text-xs leading-5 text-muted-foreground">
                {item.description}
              </Text>
            ) : null}
          </View>
        </View>
      </View>
    </Toast>
  );
}

export function ToastHost() {
  const paused = signal(false);

  const timer = setInterval(() => {
    if (toast.manager.isEmpty()) {
      return;
    }

    const result = toast.manager.advance(paused());
    if (result.changed) {
      toast.version.update((value) => value + 1);
    }
  }, 100);

  cleanup(() => clearInterval(timer));

  function visibleEntries(): ToastEntry[] {
    toast.version();
    return toast.manager.visible(3);
  }

  return (
    <Overlay class="right-6 top-20 w-[380px]">
      <ToastStack
        placement="topRight"
        motion={TOAST_MOTION}
        closeOnEscape
        class="w-full"
        onExpandedChange={({ expanded }) => paused.set(expanded)}
        onCancel={() => toast.dismissNewest()}
      >
        <Each of={visibleEntries()} key={(entry) => entry.id}>
          {(entry) => (
            <ToastCard
              entry={entry()}
              onDismiss={() => toast.dismiss(entry().id)}
            />
          )}
        </Each>
      </ToastStack>
    </Overlay>
  );
}
