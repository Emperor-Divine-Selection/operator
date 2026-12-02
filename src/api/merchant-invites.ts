import { API_PREFIX, request } from "./client";
import type {
  ListUnactivatedMerchantsQuery,
  UnactivatedMerchant,
  UnactivatedMerchantList,
} from "./types";

function buildPageQuery(query: ListUnactivatedMerchantsQuery): string {
  const parts: string[] = [];

  if (query.page !== undefined) {
    parts.push(`page=${query.page}`);
  }
  if (query.page_size !== undefined) {
    parts.push(`page_size=${query.page_size}`);
  }

  return parts.length === 0 ? "" : `?${parts.join("&")}`;
}

/**
 * 未激活商户：已通过审核，但还没设置密码。
 * 1002 / 1005 / 5000 等错误继续往上抛，由页面处理。
 */
export async function listUnactivatedMerchants(
  query: ListUnactivatedMerchantsQuery,
): Promise<UnactivatedMerchantList> {
  const envelope = await request<UnactivatedMerchant[]>(
    `${API_PREFIX}/operator/merchants/unactivated${buildPageQuery(query)}`,
  );

  return {
    items: envelope.data ?? [],
    meta: envelope.meta,
  };
}

/**
 * 重发邀请：旧 token 立即失效，只保留最新一封邮件。
 * 1006 已激活/冻结/不存在，5000 邮件发送失败，都继续往上抛。
 */
export async function resendMerchantInvite(
  merchantId: string,
): Promise<void> {
  await request<null>(
    `${API_PREFIX}/operator/merchants/${encodeURIComponent(merchantId)}/resend-invite`,
    { method: "POST" },
  );
}
