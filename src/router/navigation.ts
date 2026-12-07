import {
  Adjustments,
  BuildingStore,
  ClipboardList,
  FileSearch,
  Folders,
  MailPlus,
  Package,
  Ruler,
  ShieldCog,
  Tag,
  Users,
  UsersCog,
} from "nsh-icon-tabler";

import type { Route } from "./routes";

export type NavItem = {
  key: string;
  label: string;
  route: Route;
  icon: string;
  permission?: string;
};

export type NavGroup = {
  key: string;
  label: string;
  items: NavItem[];
};

/**
 * 侧栏业务域。只放已经实现的页面；没有页面的域先不建空菜单。
 * 下一步的「商户管理」会作为独立域加在这里。
 */
export const NAV_GROUPS: NavGroup[] = [
  {
    key: "merchant-onboarding",
    label: "商户入驻",
    items: [
      {
        key: "applications",
        label: "入驻审核",
        route: { name: "applications" },
        icon: ClipboardList,
        permission: "merchant_application.list",
      },
      {
        key: "activation",
        label: "待激活商户",
        route: { name: "activation" },
        icon: MailPlus,
        permission: "merchant_application.list",
      },
    ],
  },
  {
    key: "merchant-management",
    label: "商户管理",
    items: [
      {
        key: "merchants",
        label: "商户列表",
        route: { name: "merchants" },
        icon: Users,
        permission: "merchant.view",
      },
      {
        key: "shops",
        label: "店铺列表",
        route: { name: "shops" },
        icon: BuildingStore,
        permission: "shop.view",
      },
    ],
  },
  {
    key: "catalog-management",
    label: "商品管理",
    items: [
      {
        key: "categories",
        label: "类目管理",
        route: { name: "categories" },
        icon: Folders,
        permission: "category.view",
      },
      {
        key: "attributes",
        label: "类目参数",
        route: { name: "attributes" },
        icon: Adjustments,
        permission: "attribute.view",
      },
      {
        key: "brands",
        label: "品牌管理",
        route: { name: "brands" },
        icon: Tag,
        permission: "brand.view",
      },
      {
        key: "specs",
        label: "规格管理",
        route: { name: "specs" },
        icon: Ruler,
        permission: "spec.view",
      },
      {
        key: "products",
        label: "商品监管",
        route: { name: "products" },
        icon: Package,
        permission: "product.view",
      },
    ],
  },
  {
    key: "platform-management",
    label: "平台管理",
    items: [
      {
        key: "roles",
        label: "运营角色组",
        route: { name: "roles" },
        icon: ShieldCog,
        permission: "operator.role.manage",
      },
      {
        key: "operators",
        label: "运营账号",
        route: { name: "operators" },
        icon: UsersCog,
        permission: "operator.account.manage",
      },
    ],
  },
  {
    key: "audit",
    label: "审计",
    items: [
      {
        key: "audit",
        label: "审计日志",
        route: { name: "audit" },
        icon: FileSearch,
        permission: "audit.view",
      },
    ],
  },
];

export function groupForRoute(route: Route | undefined): NavGroup | undefined {
  if (route === undefined) {
    return undefined;
  }
  return NAV_GROUPS.find((group) =>
    group.items.some((item) => item.route.name === route.name),
  );
}
