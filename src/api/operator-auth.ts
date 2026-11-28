import { ApiError, API_PREFIX, request } from "./client";
import type { OperatorMe } from "./types";

/**
 * 探测当前运营登录态。
 * 1002 表示未登录 / 失效 / 跨端，是正常状态，返回 null；
 * 其它错误继续往上抛。
 */
export async function fetchOperatorMe(): Promise<OperatorMe | null> {
  try {
    const envelope = await request<OperatorMe>(
      `${API_PREFIX}/operator/auth/me`,
    );
    return envelope.data;
  } catch (error) {
    if (error instanceof ApiError && error.code === 1002) {
      return null;
    }
    throw error;
  }
}

/**
 * 运营登录。成功时只返回 code:0，凭据在 Set-Cookie 里；
 * 1001 / 1002 等业务错误继续往上抛，由登录页决定怎么显示。
 */
export async function loginOperator(
  username: string,
  password: string,
): Promise<void> {
  await request<null>(`${API_PREFIX}/operator/auth/login`, {
    method: "POST",
    body: { username, password },
  });
}

/**
 * 运营登出。服务端幂等：token 有效无效都返回成功并清 Cookie。
 * 请求失败时调用方仍应清本地登录态，但要知道 Cookie 可能还在。
 */
export async function logoutOperator(): Promise<void> {
  await request<null>(`${API_PREFIX}/operator/auth/logout`, {
    method: "POST",
  });
}
