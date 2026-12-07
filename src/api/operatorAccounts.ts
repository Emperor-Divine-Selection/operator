import { ApiError, API_PREFIX, request } from "./client";
import type {
  CreateOperatorAccountInput,
  ListOperatorAccountsQuery,
  Meta,
  OperatorAccount,
} from "./types";

function buildListQuery(query: ListOperatorAccountsQuery): string {
  const parts: string[] = [];

  if (query.page !== undefined) {
    parts.push(`page=${query.page}`);
  }
  if (query.page_size !== undefined) {
    parts.push(`page_size=${query.page_size}`);
  }

  return parts.length === 0 ? "" : `?${parts.join("&")}`;
}

export async function listOperatorAccounts(
  query: ListOperatorAccountsQuery,
): Promise<{ items: OperatorAccount[]; meta: Meta }> {
  const envelope = await request<OperatorAccount[]>(
    `${API_PREFIX}/operator/operators${buildListQuery(query)}`,
  );

  return {
    items: envelope.data ?? [],
    meta: envelope.meta,
  };
}

export async function createOperatorAccount(
  input: CreateOperatorAccountInput,
): Promise<OperatorAccount> {
  const envelope = await request<OperatorAccount>(
    `${API_PREFIX}/operator/operators`,
    {
      method: "POST",
      body: input,
    },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "创建成功但没有返回运营账号");
  }
  return envelope.data;
}

export async function updateOperatorAccountRole(
  operatorId: string,
  roleId: string,
): Promise<OperatorAccount> {
  const envelope = await request<OperatorAccount>(
    `${API_PREFIX}/operator/operators/${encodeURIComponent(operatorId)}`,
    {
      method: "PATCH",
      body: { role_id: roleId },
    },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "角色组已更换但没有返回账号");
  }
  return envelope.data;
}

export async function setOperatorAccountStatus(
  operatorId: string,
  enabled: boolean,
): Promise<OperatorAccount> {
  const envelope = await request<OperatorAccount>(
    `${API_PREFIX}/operator/operators/${encodeURIComponent(
      operatorId,
    )}/${enabled ? "enable" : "disable"}`,
    { method: "POST" },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "状态已变更但没有返回账号");
  }
  return envelope.data;
}

export async function resetOperatorAccountPassword(
  operatorId: string,
  password: string,
): Promise<void> {
  await request<null>(
    `${API_PREFIX}/operator/operators/${encodeURIComponent(
      operatorId,
    )}/reset-password`,
    {
      method: "POST",
      body: { password },
    },
  );
}
