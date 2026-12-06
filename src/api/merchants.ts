import { ApiError, API_PREFIX, request } from "./client";
import type {
  ListMerchantsQuery,
  MerchantAccount,
  MerchantDetail,
  MerchantList,
  MerchantStatus,
  MerchantStatusReply,
} from "./types";

function buildListQuery(query: ListMerchantsQuery): string {
  const parts: string[] = [];

  if (query.status) {
    parts.push(`status=${encodeURIComponent(query.status)}`);
  }
  if (query.page !== undefined) {
    parts.push(`page=${query.page}`);
  }
  if (query.page_size !== undefined) {
    parts.push(`page_size=${query.page_size}`);
  }

  return parts.length === 0 ? "" : `?${parts.join("&")}`;
}

/**
 * 全部商户账号列表。
 * status 可选：active / frozen；空串或缺省 = 全部。
 * 1002 / 1005 / 5000 继续往上抛，由页面处理。
 */
export async function listMerchants(
  query: ListMerchantsQuery,
): Promise<MerchantList> {
  const envelope = await request<MerchantAccount[]>(
    `${API_PREFIX}/operator/merchants${buildListQuery(query)}`,
  );

  return {
    items: envelope.data ?? [],
    meta: envelope.meta,
  };
}

export async function getMerchant(
  merchantId: string,
): Promise<MerchantDetail> {
  const envelope = await request<MerchantDetail>(
    `${API_PREFIX}/operator/merchants/${encodeURIComponent(merchantId)}`,
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "商户详情为空");
  }
  return envelope.data;
}

async function setMerchantStatus(
  merchantId: string,
  action: "freeze" | "unfreeze",
): Promise<MerchantStatus> {
  const envelope = await request<MerchantStatusReply>(
    `${API_PREFIX}/operator/merchants/${encodeURIComponent(
      merchantId,
    )}/${action}`,
    { method: "POST" },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "商户状态变更成功但没有返回状态");
  }
  return envelope.data.status;
}

export function freezeMerchant(
  merchantId: string,
): Promise<MerchantStatus> {
  return setMerchantStatus(merchantId, "freeze");
}

export function unfreezeMerchant(
  merchantId: string,
): Promise<MerchantStatus> {
  return setMerchantStatus(merchantId, "unfreeze");
}
