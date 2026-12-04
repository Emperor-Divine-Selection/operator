import { ApiError, API_PREFIX, request } from "./client";
import type {
  ApplicationList,
  ApproveResult,
  ListApplicationsQuery,
  MerchantApplication,
} from "./types";

function buildListQuery(query: ListApplicationsQuery): string {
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
 * 拉取入驻申请列表。
 * 分页信息在信封的 meta 里，data 只放申请单数组。
 * 1002 / 1005 / 5000 等错误继续往上抛，由页面决定怎么处理。
 */
export async function listMerchantApplications(
  query: ListApplicationsQuery,
): Promise<ApplicationList> {
  const envelope = await request<MerchantApplication[]>(
    `${API_PREFIX}/operator/merchant-applications${buildListQuery(query)}`,
  );

  return {
    items: envelope.data ?? [],
    meta: envelope.meta,
  };
}

/**
 * 单个申请详情。用于打开抽屉后刷新最新状态；
 * 1006 申请不存在、1005 无权限、1002 登录失效继续往上抛。
 */
export async function getMerchantApplication(
  applicationId: string,
): Promise<MerchantApplication> {
  const envelope = await request<MerchantApplication>(
    `${API_PREFIX}/operator/merchant-applications/${encodeURIComponent(
      applicationId,
    )}`,
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "详情接口没有返回申请单");
  }

  return envelope.data;
}

/**
 * 审批通过。成功返回 { merchant_id }；
 * 1006（已处理）、1004（重名）等业务错误继续往上抛。
 */
export async function approveMerchantApplication(
  applicationId: string,
): Promise<ApproveResult> {
  const envelope = await request<ApproveResult>(
    `${API_PREFIX}/operator/merchant-applications/${encodeURIComponent(applicationId)}/approve`,
    { method: "POST" },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "审批成功但没有返回 merchant_id");
  }

  return envelope.data;
}

/**
 * 审批拒绝。note 必填；成功后 data 为 null。
 * 1003（原因为空）、1006（已处理）等业务错误继续往上抛。
 */
export async function rejectMerchantApplication(
  applicationId: string,
  note: string,
): Promise<void> {
  await request<null>(
    `${API_PREFIX}/operator/merchant-applications/${encodeURIComponent(applicationId)}/reject`,
    {
      method: "POST",
      body: { note },
    },
  );
}
