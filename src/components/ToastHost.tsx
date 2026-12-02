import { cleanup, Overlay, signal, Text, View } from "nsh";
import { Toast, ToastStack, type ToastEntry } from "nsh/base";
import { Icon } from "nsh-icon";
import { AlertCircle, CircleCheck, InfoCircle, X } from "nsh-icon-tabler";

import { toast, type ToastTone } from "../stores/toast";

function toneIcon(tone: ToastTone): string {
  if (tone === "success") {
    return CircleCheck;
  }
  if (tone === "error") {
    return AlertCircle;
  }
  return InfoCircle;
}

function toneClass(tone: ToastTone): string {
  if (tone === "success") {
    return "text-[#0f7a55] dark:text-[#35e0a1]";
  }
  if (tone === "error") {
    return "text-destructive";
  }
  return "text-primary";
}

function ToastCard(props: { entry: ToastEntry; onDismiss: () => void }) {
  const item = props.entry.value as {
    title: string;
    description?: string;
    tone: ToastTone;
  };

  return (
    <Toast
      transitionStatus={props.entry.status}
      startingClass="opacity-0 -translate-y-2"
      endingClass="opacity-0 -translate-y-2"
      swipeDirection="right"
      onDismissRequest={props.onDismiss}
      accessibilityLabel={item.title}
      class="w-full rounded-lg border border-border bg-card p-3 transition-all duration-200"
    >
      <View class="flex-row items-start gap-3">
        <Icon
          icon={toneIcon(item.tone)}
          size={18}
          class={toneClass(item.tone)}
        />

        <View class="flex-1 gap-0.5">
          <Text class="text-sm font-semibold text-foreground">
            {item.title}
          </Text>
          {item.description ? (
            <Text class="text-xs text-muted-foreground">
              {item.description}
            </Text>
          ) : null}
        </View>

        <View
          role="button"
          accessibilityLabel="关闭提示"
          onPress={props.onDismiss}
          class="h-6 w-6 items-center justify-center rounded active:bg-muted"
        >
          <Icon icon={X} size={14} class="text-muted-foreground" />
        </View>
      </View>
    </Toast>
  );
}

export function ToastHost() {
  const paused = signal(false);

  const timer = setInterval(() => {
    const result = toast.manager.advance(paused());
    if (result.changed) {
      toast.version.update((value) => value + 1);
    }
  }, 200);

  cleanup(() => clearInterval(timer));

  function visibleEntries(): ToastEntry[] {
    toast.version();
    return toast.manager.visible(3);
  }

  return (
    <Overlay class="right-6 top-16 w-[360px]">
      <ToastStack
        placement="topRight"
        class="w-full"
        onExpandedChange={({ expanded }) => paused.set(expanded)}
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
