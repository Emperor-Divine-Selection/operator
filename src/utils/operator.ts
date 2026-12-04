import type { OperatorMe } from "../api/types";

/** 顶栏、菜单、后续账号页统一用这个：有昵称显示昵称，否则回退用户名。 */
export function displayName(user: OperatorMe): string {
  const nickname = user.nickname?.trim();
  return nickname ? nickname : user.username;
}

/** 后端只给粗粒度 role，这里按权限映射成运营端看得懂的名称。 */
export function roleLabel(user: OperatorMe): string {
  if (user.permissions.includes("*")) {
    return "超级管理员";
  }
  if (user.permissions.includes("merchant_application.review")) {
    return "审核员";
  }
  return "运营人员";
}

const PERMISSION_LABELS: Record<string, string> = {
  "*": "全部权限",
  "merchant_application.list": "查看入驻申请",
  "merchant_application.review": "审核入驻申请",
  "merchant.list": "查看商户",
  "shop.list": "查看店铺",
  "shop.manage": "管理店铺",
  "product.manage": "管理商品",
};

/** 权限码翻译成运营看得懂的短标签；未知码原样返回。 */
export function permissionLabel(code: string): string {
  return PERMISSION_LABELS[code] ?? code;
}
