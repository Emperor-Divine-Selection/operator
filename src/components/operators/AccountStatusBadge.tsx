import type { OperatorAccount } from "../../api/types";
import { StatusPill, type StatusTone } from "../StatusPill";

const STATUS_META: Record<
  OperatorAccount["status"],
  { label: string; tone: StatusTone }
> = {
  active: { label: "正常", tone: "success" },
  disabled: { label: "已停用", tone: "neutral" },
  pending: { label: "待激活", tone: "warning" },
};

export function AccountStatusBadge(props: {
  status: OperatorAccount["status"];
}) {
  const meta = STATUS_META[props.status];

  return <StatusPill tone={meta.tone} label={meta.label} />;
}
