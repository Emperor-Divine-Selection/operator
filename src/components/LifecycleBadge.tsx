import { Text, View } from "nsh";

type LifecycleStatus = "active" | "frozen";

type LifecycleMeta = {
  label: string;
  container: string;
  text: string;
  dot: string;
};

const STATUS_META: Record<LifecycleStatus, LifecycleMeta> = {
  active: {
    label: "正常",
    container:
      "border-[#b8e6d2] bg-[#e6f7ef] dark:border-[#1c4a3a] dark:bg-[#0b1a15]",
    text: "text-[#0f7a55] dark:text-[#35e0a1]",
    dot: "bg-[#0f7a55] dark:bg-[#35e0a1]",
  },
  frozen: {
    label: "冻结",
    container:
      "border-[#efb8c4] bg-[#fbe9ed] dark:border-[#5a2430] dark:bg-[#1a0b10]",
    text: "text-[#b8324f] dark:text-[#ff5c7a]",
    dot: "bg-[#b8324f] dark:bg-[#ff5c7a]",
  },
};

export function LifecycleBadge(props: { status: LifecycleStatus }) {
  const meta = STATUS_META[props.status];

  return (
    <View
      class={`flex-row items-center gap-1.5 rounded-full border px-2 py-1 ${meta.container}`}
    >
      <View class={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      <Text class={`text-xs ${meta.text}`}>{meta.label}</Text>
    </View>
  );
}
