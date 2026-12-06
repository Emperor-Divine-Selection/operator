import { Text, View } from "nsh";

type CatalogStatus = "active" | "disabled";

type StatusMeta = {
  label: string;
  container: string;
  text: string;
  dot: string;
};

const STATUS_META: Record<CatalogStatus, StatusMeta> = {
  active: {
    label: "启用",
    container:
      "border-[#b8e6d2] bg-[#e6f7ef] dark:border-[#1c4a3a] dark:bg-[#0b1a15]",
    text: "text-[#0f7a55] dark:text-[#35e0a1]",
    dot: "bg-[#0f7a55] dark:bg-[#35e0a1]",
  },
  disabled: {
    label: "停用",
    container:
      "border-[#d8cdb8] bg-[#f2ede3] dark:border-[#2b2645] dark:bg-[#10101c]",
    text: "text-[#6f657f] dark:text-[#8b86ad]",
    dot: "bg-[#6f657f] dark:bg-[#8b86ad]",
  },
};

export function CatalogStatusBadge(props: { status: CatalogStatus }) {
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
