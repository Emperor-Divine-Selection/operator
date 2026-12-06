import { ApiError } from "../api/client";

/**
 * 把 ApiError 映射成用户能读的文案。
 * 业务错误默认用后端 message；1002/1005 给统一兜底，调用方可用 overrides 覆盖。
 */
export function apiErrorMessage(
  error: unknown,
  fallback: string,
  overrides: Record<number, string> = {},
): string {
  if (error instanceof ApiError) {
    const override = overrides[error.code];
    if (override !== undefined) {
      return override;
    }
    if (error.code === 1002) {
      return "登录已失效，正在返回登录页";
    }
    if (error.code === 1005) {
      return "没有权限";
    }
    if (error.code === 1008) {
      return "请先修改初始密码";
    }
    if (error.message) {
      return error.message;
    }
  }

  return fallback;
}
