import type { ProductStatus } from "../../api/types";
import { StatusPill, type StatusTone } from "../StatusPill";

type ProductStatusMeta = {
  label: string;
  tone: StatusTone;
};

const STATUS_META: Record<ProductStatus, ProductStatusMeta> = {
  draft: { label: "草稿", tone: "neutral" },
  on_sale: { label: "在售", tone: "success" },
  off_shelf: { label: "已下架", tone: "warning" },
};

export function ProductStatusBadge(props: {
  status: ProductStatus;
  forcedOffShelf: boolean;
}) {
  if (props.forcedOffShelf) {
    return <StatusPill tone="danger" label="强制下架" />;
  }

  const meta = STATUS_META[props.status];
  return <StatusPill tone={meta.tone} label={meta.label} />;
}
