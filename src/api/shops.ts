import { ApiError, API_PREFIX, request } from "./client";
import type { ShopDetail, ShopStatus } from "./types";

function shopPath(shopId: string, suffix = ""): string {
  return `${API_PREFIX}/operator/shops/${encodeURIComponent(shopId)}${suffix}`;
}

export async function getShop(shopId: string): Promise<ShopDetail> {
  const envelope = await request<ShopDetail>(shopPath(shopId));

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
    shopPath(shopId, `/${action}`),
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
