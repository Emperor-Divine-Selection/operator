import { colorScheme, Text, View } from "nsh";

import type { ApplicationStatus } from "../api/types";

type StatusColors = {
  color: string;
  background: string;
  border: string;
};

type StatusMeta = {
  label: string;
  light: StatusColors;
  dark: StatusColors;
};

const STATUS_META: Record<ApplicationStatus, StatusMeta> = {
  pending: {
    label: "待审",
    light: { color: "#9a6a00", background: "#fbf3d9", border: "#e6d29a" },
    dark: { color: "#f5c76b", background: "#1a150b", border: "#5a4a2a" },
  },
  approved: {
    label: "已通过",
    light: { color: "#0f7a55", background: "#e6f7ef", border: "#b8e6d2" },
    dark: { color: "#35e0a1", background: "#0b1a15", border: "#1c4a3a" },
  },
  rejected: {
    label: "已拒绝",
    light: { color: "#b8324f", background: "#fbe9ed", border: "#efb8c4" },
    dark: { color: "#ff5c7a", background: "#1a0b10", border: "#5a2430" },
  },
  unspecified: {
    label: "未知",
    light: { color: "#6f657f", background: "#f2ede3", border: "#d8cdb8" },
    dark: { color: "#8b86ad", background: "#10101c", border: "#2b2645" },
  },
};

export function StatusBadge(props: { status: ApplicationStatus }) {
  const meta = STATUS_META[props.status];
  const colors = colorScheme() === "dark" ? meta.dark : meta.light;

  return (
    <View
      class="flex-row items-center gap-1.5 rounded-full border px-2 py-1"
      style={{ backgroundColor: colors.background, borderColor: colors.border }}
    >
      <View
        class="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: colors.color }}
      />
      <Text class="text-xs" style={{ color: colors.color }}>
        {meta.label}
      </Text>
    </View>
  );
}
