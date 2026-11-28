import { resource } from "nsh";

import {
  fetchOperatorMe,
  loginOperator,
  logoutOperator,
} from "../api/operator-auth";
import type { OperatorMe } from "../api/types";

/**
 * 全局唯一的会话状态。
 * - 组件读 auth.me / auth.currentUser()
 * - 页面收到 1002 时调 auth.refresh()
 */
const me = resource(() => fetchOperatorMe());

function currentUser(): OperatorMe | null {
  return me() ?? null;
}

function isLoggedIn(): boolean {
  return currentUser() !== null;
}

function hasPermission(permission: string): boolean {
  const user = currentUser();
  if (user === null) {
    return false;
  }
  return user.permissions.includes("*") || user.permissions.includes(permission);
}

/**
 * 登录成功后直接拉一次 /me，再把结果写进 resource。
 * 这样 signIn 返回时，App 已经能拿到用户，不用等下一次渲染。
 */
async function signIn(username: string, password: string): Promise<void> {
  await loginOperator(username, password);

  const user = await fetchOperatorMe();
  me.mutate(user);
}

/**
 * 登出以服务端为准；无论请求成败，本地状态都清空。
 */
async function signOut(): Promise<void> {
  try {
    await logoutOperator();
  } finally {
    me.mutate(null);
  }
}

/** 任何页面收到 1002 时调用：重新探测登录态。 */
function refresh(): void {
  me.refetch();
}

export const auth = {
  me,
  currentUser,
  isLoggedIn,
  hasPermission,
  signIn,
  signOut,
  refresh,
};
