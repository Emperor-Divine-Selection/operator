import { Text, View } from "nsh";

import type { ApplicationStatus } from "../api/types";

type StatusMeta = {
  label: string;
  container: string;
  text: string;
  dot: string;
};

const STATUS_META: Record<ApplicationStatus, StatusMeta> = {
  pending: {
    label: "待审",
    container:
      "border-[#e6d29a] bg-[#fbf3d9] dark:border-[#5a4a2a] dark:bg-[#1a150b]",
    text: "text-[#9a6a00] dark:text-[#f5c76b]",
    dot: "bg-[#9a6a00] dark:bg-[#f5c76b]",
  },
  approved: {
    label: "已通过",
    container:
      "border-[#b8e6d2] bg-[#e6f7ef] dark:border-[#1c4a3a] dark:bg-[#0b1a15]",
    text: "text-[#0f7a55] dark:text-[#35e0a1]",
    dot: "bg-[#0f7a55] dark:bg-[#35e0a1]",
  },
  rejected: {
    label: "已拒绝",
    container:
      "border-[#efb8c4] bg-[#fbe9ed] dark:border-[#5a2430] dark:bg-[#1a0b10]",
    text: "text-[#b8324f] dark:text-[#ff5c7a]",
    dot: "bg-[#b8324f] dark:bg-[#ff5c7a]",
  },
  unspecified: {
    label: "未知",
    container:
      "border-[#d8cdb8] bg-[#f2ede3] dark:border-[#2b2645] dark:bg-[#10101c]",
    text: "text-[#6f657f] dark:text-[#8b86ad]",
    dot: "bg-[#6f657f] dark:bg-[#8b86ad]",
  },
};

export function statusLabel(status: ApplicationStatus): string {
  return STATUS_META[status].label;
}

export function StatusBadge(props: { status: ApplicationStatus }) {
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
