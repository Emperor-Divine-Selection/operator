import { API_PREFIX, request } from "./client";
import type {
  ListMerchantsQuery,
  MerchantAccount,
  MerchantList,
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
