import type { ProductStatusFilter } from "../../api/types";
import type { SkeletonColumn } from "../list/TableSkeleton";

export const PRODUCT_PAGE_SIZE = 20;

export const PRODUCT_STATUS_TABS: {
  value: ProductStatusFilter;
  label: string;
}[] = [
  { value: "", label: "全部" },
  { value: "draft", label: "草稿" },
  { value: "on_sale", label: "在售" },
  { value: "off_shelf", label: "已下架" },
];

export const PRODUCT_SKELETON_COLUMNS: SkeletonColumn[] = [
  { label: "商品", widthClass: "flex-[2]", lines: 2 },
  { label: "店铺", widthClass: "w-40" },
  { label: "状态", widthClass: "w-24", kind: "badge" },
  { label: "价格", widthClass: "w-32" },
  { label: "SKU", widthClass: "w-16" },
  { label: "更新时间", widthClass: "w-40" },
];
