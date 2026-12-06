import type { ApplicationStatus } from "../api/types";
import { StatusPill, type StatusTone } from "./StatusPill";

type StatusMeta = {
  label: string;
  tone: StatusTone;
};

const STATUS_META: Record<ApplicationStatus, StatusMeta> = {
  pending: { label: "待审", tone: "warning" },
  approved: { label: "已通过", tone: "success" },
  rejected: { label: "已拒绝", tone: "danger" },
  unspecified: { label: "未知", tone: "neutral" },
};

export function statusLabel(status: ApplicationStatus): string {
  return STATUS_META[status].label;
}

export function StatusBadge(props: { status: ApplicationStatus }) {
  const meta = STATUS_META[props.status];
  return <StatusPill tone={meta.tone} label={meta.label} />;
}
