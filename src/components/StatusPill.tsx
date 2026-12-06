import { Text, View } from "nsh";

export type StatusTone = "success" | "warning" | "danger" | "neutral";

type ToneMeta = {
  container: string;
  text: string;
  dot: string;
};

const TONE_META: Record<StatusTone, ToneMeta> = {
  success: {
    container:
      "border-[#b8e6d2] bg-[#e6f7ef] dark:border-[#1c4a3a] dark:bg-[#0b1a15]",
    text: "text-[#0f7a55] dark:text-[#35e0a1]",
    dot: "bg-[#0f7a55] dark:bg-[#35e0a1]",
  },
  warning: {
    container:
      "border-[#e6d29a] bg-[#fbf3d9] dark:border-[#5a4a2a] dark:bg-[#1a150b]",
    text: "text-[#9a6a00] dark:text-[#f5c76b]",
    dot: "bg-[#9a6a00] dark:bg-[#f5c76b]",
  },
  danger: {
    container:
      "border-[#efb8c4] bg-[#fbe9ed] dark:border-[#5a2430] dark:bg-[#1a0b10]",
    text: "text-[#b8324f] dark:text-[#ff5c7a]",
    dot: "bg-[#b8324f] dark:bg-[#ff5c7a]",
  },
  neutral: {
    container: "border-border bg-muted/40",
    text: "text-foreground/70",
    dot: "bg-muted-foreground",
  },
};

export function StatusPill(props: { tone: StatusTone; label: string }) {
  const meta = TONE_META[props.tone];

  return (
    <View
      class={`flex-row shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 ${meta.container}`}
    >
      <View class={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      <Text class={`text-[11px] font-medium ${meta.text}`}>
        {props.label}
      </Text>
    </View>
  );
}
