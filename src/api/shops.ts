import { ApiError, API_PREFIX, request } from "./client";
import type {
  ListShopsQuery,
  Meta,
  ShopDetail,
  ShopStatus,
  ShopSummary,
} from "./types";

function buildListQuery(query: ListShopsQuery): string {
  const parts: string[] = [];

  if (query.status) {
    parts.push(`status=${encodeURIComponent(query.status)}`);
  }
  if (query.keyword) {
    parts.push(`keyword=${encodeURIComponent(query.keyword)}`);
  }
  if (query.page !== undefined) {
    parts.push(`page=${query.page}`);
  }
  if (query.page_size !== undefined) {
    parts.push(`page_size=${query.page_size}`);
  }

  return parts.length === 0 ? "" : `?${parts.join("&")}`;
}

export async function listShops(
  query: ListShopsQuery,
): Promise<{ items: ShopSummary[]; meta: Meta }> {
  const envelope = await request<ShopSummary[]>(
    `${API_PREFIX}/operator/shops${buildListQuery(query)}`,
  );

  return {
    items: envelope.data ?? [],
    meta: envelope.meta,
  };
}

export async function getShop(shopId: string): Promise<ShopDetail> {
  const envelope = await request<ShopDetail>(
    `${API_PREFIX}/operator/shops/${encodeURIComponent(shopId)}`,
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "店铺详情为空");
  }
  return envelope.data;
}

async function setShopStatus(
  shopId: string,
  action: "freeze" | "unfreeze",
): Promise<ShopStatus> {
  const envelope = await request<{ status: ShopStatus }>(
    `${API_PREFIX}/operator/shops/${encodeURIComponent(shopId)}/${action}`,
    { method: "POST" },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "店铺状态变更成功但没有返回状态");
  }
  return envelope.data.status;
}

export function freezeShop(shopId: string): Promise<ShopStatus> {
  return setShopStatus(shopId, "freeze");
}

export function unfreezeShop(shopId: string): Promise<ShopStatus> {
  return setShopStatus(shopId, "unfreeze");
}
