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
