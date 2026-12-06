import { StatusPill } from "./StatusPill";

type LifecycleStatus = "active" | "frozen";

export function LifecycleBadge(props: { status: LifecycleStatus }) {
  return (
    <StatusPill
      tone={props.status === "active" ? "success" : "danger"}
      label={props.status === "active" ? "正常" : "冻结"}
    />
  );
}
