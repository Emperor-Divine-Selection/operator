import { StatusPill } from "./StatusPill";

type CatalogStatus = "active" | "disabled";

export function CatalogStatusBadge(props: { status: CatalogStatus }) {
  return (
    <StatusPill
      tone={props.status === "active" ? "success" : "neutral"}
      label={props.status === "active" ? "启用" : "停用"}
    />
  );
}
