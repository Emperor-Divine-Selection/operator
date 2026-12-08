import type { AuditLog, CatalogAuditLog } from "../api/types";

const ACTION_LABELS: Record<string, string> = {
  "operator.role.created": "创建角色组",
  "operator.role.updated": "编辑角色组",
  "operator.role.deleted": "删除角色组",
  "operator.account.created": "创建运营账号",
  "operator.account.role_changed": "更换运营账号角色组",
  "operator.account.enabled": "启用运营账号",
  "operator.account.disabled": "停用运营账号",
  "operator.account.password_reset": "重置运营账号密码",
  "operator.merchant_application.approved": "通过入驻申请",
  "operator.merchant_application.rejected": "拒绝入驻申请",
  "operator.merchant.frozen": "冻结商户",
  "operator.merchant.unfrozen": "解冻商户",
  "operator.merchant.invite_resent": "重发商户邀请",
  "operator.shop.frozen": "冻结店铺",
  "operator.shop.unfrozen": "解冻店铺",
  "shop.frozen": "冻结店铺",
  "shop.unfrozen": "解冻店铺",
  "merchant.role.created": "创建商户角色组",
  "merchant.role.updated": "编辑商户角色组",
  "merchant.role.deleted": "删除商户角色组",
  "merchant.staff.created": "创建员工账号",
  "merchant.staff.role_changed": "更换员工角色组",
  "merchant.staff.enabled": "启用员工账号",
  "merchant.staff.disabled": "停用员工账号",
  "merchant.staff.password_reset": "重置员工密码",
  "operator.category.created": "创建类目",
  "operator.category.updated": "编辑类目",
  "operator.category.moved": "移动类目",
  "operator.category.enabled": "启用类目",
  "operator.category.disabled": "停用类目",
  "operator.category.deleted": "删除类目",
  "operator.brand.created": "创建品牌",
  "operator.brand.updated": "编辑品牌",
  "operator.brand.enabled": "启用品牌",
  "operator.brand.disabled": "停用品牌",
  "operator.brand.deleted": "删除品牌",
  "operator.spec_group.created": "创建规格组",
  "operator.spec_group.updated": "编辑规格组",
  "operator.spec_group.deleted": "删除规格组",
  "operator.spec_value.created": "创建规格值",
  "operator.spec_value.updated": "编辑规格值",
  "operator.spec_value.deleted": "删除规格值",
  "operator.attribute.created": "创建类目参数",
  "operator.attribute.updated": "编辑类目参数",
  "operator.attribute.deleted": "删除类目参数",
  "operator.attribute_option.created": "创建参数选项",
  "operator.attribute_option.updated": "编辑参数选项",
  "operator.attribute_option.deleted": "删除参数选项",
  "merchant.product.published": "商品上架",
  "merchant.product.off_shelved": "商品下架",
  "merchant.product.archived": "商品归档",
  "merchant.product.restored": "商品恢复",
};

const TARGET_LABELS: Record<string, string> = {
  operator: "运营账号",
  operator_role: "角色组",
  merchant_application: "入驻申请",
  merchant: "商户",
  shop: "店铺",
  category: "类目",
  brand: "品牌",
  spec_group: "规格组",
  spec_value: "规格值",
  attribute: "类目参数",
  attribute_option: "参数选项",
  product: "商品",
};

const DETAIL_LABELS: Record<string, string> = {
  username: "账号",
  email: "邮箱",
  nickname: "昵称",
  name: "名称",
  shop_name: "店铺名",
  status: "状态",
  reason: "原因",
  role_id: "角色组 ID",
  old_role_id: "原角色组 ID",
  new_role_id: "新角色组 ID",
  new_role_code: "新角色组代码",
  permissions: "权限",
  old_permissions: "原权限",
  new_permissions: "新权限",
  target_type: "目标类型",
  target_id: "目标 ID",
  scope: "范围",
  ip: "IP",
};

export type AuditDetailEntry = {
  key: string;
  label: string;
  value: string;
};

export function auditActionLabel(action: string): string {
  return ACTION_LABELS[action] ?? action;
}

const CATALOG_ACTION_PREFIXES = [
  "operator.category.",
  "operator.brand.",
  "operator.spec_group.",
  "operator.spec_value.",
  "operator.attribute.",
  "operator.attribute_option.",
  "merchant.product.",
];

export function auditActionOptions(
  tab: "identity" | "catalog",
): { value: string; title: string }[] {
  return Object.entries(ACTION_LABELS)
    .filter(([action]) => {
      const isCatalog = CATALOG_ACTION_PREFIXES.some((prefix) =>
        action.startsWith(prefix),
      );
      if (tab === "catalog") {
        return isCatalog;
      }
      return !isCatalog && !action.startsWith("shop.");
    })
    .map(([value, title]) => ({ value, title }))
    .sort((left, right) => left.title.localeCompare(right.title, "zh-CN"));
}

export function auditTargetOptions(
  tab: "identity" | "catalog",
): { value: string; title: string }[] {
  const identity = [
    "operator",
    "operator_role",
    "merchant_application",
    "merchant",
    "shop",
  ];
  const catalog = [
    "category",
    "brand",
    "spec_group",
    "spec_value",
    "attribute",
    "attribute_option",
    "product",
  ];

  return (tab === "catalog" ? catalog : identity).map((value) => ({
    value,
    title: TARGET_LABELS[value] ?? value,
  }));
}

export function auditActorLabel(actorId: string, selfId: string): string {
  return actorId !== "" && actorId === selfId ? "本人" : "运营账号";
}

/** 从 detail 里尽量取一个人能读的对象名；取不到就只显示对象类型。 */
export function auditTargetName(row: AuditRow): string {
  const candidates = [
    row.detail.name,
    row.detail.shop_name,
    row.detail.username,
    row.detail.nickname,
    row.detail.value,
    row.detail.title,
  ];

  for (const value of candidates) {
    if (typeof value === "string" && value.trim() !== "") {
      return value.trim();
    }
  }
  return "";
}

export function auditTargetText(row: AuditRow): string {
  const label = auditTargetLabel(row.targetType);
  const name = auditTargetName(row);
  return name === "" ? label : `${label} · ${name}`;
}

export function auditTargetLabel(targetType: string): string {
  return TARGET_LABELS[targetType] ?? (targetType || "—");
}

export function auditScopeLabel(scope: string): string {
  if (scope === "operator") {
    return "运营";
  }
  if (scope === "merchant") {
    return "商户";
  }
  if (scope === "catalog") {
    return "内容";
  }
  return scope || "—";
}

/** 列表里不展示完整 UUID，只留前 8 位。 */
export function shortId(value: string): string {
  if (!value) {
    return "—";
  }
  return value.length > 12 ? `${value.slice(0, 8)}…` : value;
}

function formatDetailValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "—";
  }
  if (typeof value === "string") {
    return value || "—";
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return JSON.stringify(value);
}

export function auditDetailEntries(
  detail: Record<string, unknown>,
): AuditDetailEntry[] {
  return Object.entries(detail).map(([key, value]) => ({
    key,
    label: DETAIL_LABELS[key] ?? key,
    value: formatDetailValue(value),
  }));
}

export type AuditRow = {
  id: string;
  scope: string;
  shopId: string;
  actorId: string;
  action: string;
  targetType: string;
  targetId: string;
  detail: Record<string, unknown>;
  ip: string;
  userAgent: string;
  createdAt: string;
};

export function toAuditRow(log: AuditLog | CatalogAuditLog): AuditRow {
  return {
    id: log.id,
    scope: "scope" in log ? log.scope : "catalog",
    shopId: "shop_id" in log ? log.shop_id : "",
    actorId: log.actor_id,
    action: log.action,
    targetType: log.target_type,
    targetId: log.target_id,
    detail: log.detail,
    ip: log.ip,
    userAgent: log.user_agent,
    createdAt: log.created_at,
  };
}
