import { computed, resource } from "nsh";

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

/**
 * 只关心「登录态」的粗粒度派生值。
 * App 读它决定显示登录页还是外壳；改昵称 / 头像不会改变这个值，
 * 所以不会把整个 AppShell 重建。
 */
const session = computed<
  "loading" | "anonymous" | "password-change" | "authenticated"
>(() => {
  const user = me();
  if (user === undefined) {
    return "loading";
  }
  if (user === null) {
    return "anonymous";
  }
  if (user.must_change_password) {
    return "password-change";
  }
  return "authenticated";
});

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

type UserPatch = {
  nickname?: string | null;
  avatar_url?: string | null;
};

/**
 * 局部更新当前用户：昵称、头像这类接口只回一个字段，
 * 不必为了刷新顶栏再拉一次 /me。
 */
function patchUser(patch: UserPatch): void {
  const user = me();
  if (user === null || user === undefined) {
    return;
  }
  me.mutate({ ...user, ...patch });
}

/** 任何页面收到 1002 时调用：重新探测登录态。 */
function refresh(): void {
  me.refetch();
}

export const auth = {
  me,
  session,
  currentUser,
  isLoggedIn,
  hasPermission,
  signIn,
  signOut,
  patchUser,
  refresh,
};
