import type { ProductStatusFilter } from "../api/types";

/** 商品列表的空状态标题：归档和状态筛选各自说清楚为什么没有数据。 */
export function productEmptyTitle(
  archived: boolean,
  status: ProductStatusFilter,
): string {
  if (archived) {
    return "暂无归档商品";
  }
  if (status === "draft") {
    return "暂无草稿商品";
  }
  if (status === "on_sale") {
    return "暂无在售商品";
  }
  if (status === "off_shelf") {
    return "暂无已下架商品";
  }
  return "暂无商品";
}
