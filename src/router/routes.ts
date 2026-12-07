export type Route =
  | { name: "applications" }
  | { name: "activation" }
  | { name: "merchants" }
  | { name: "shops" }
  | { name: "categories" }
  | { name: "brands" }
  | { name: "specs" }
  | { name: "products" }
  | { name: "attributes" }
  | { name: "roles" }
  | { name: "operators" }
  | { name: "audit" }
  | { name: "account" };

export function createInitialRoutes(): Route[] {
  return [{ name: "applications" }];
}

export function routeTitle(route: Route): string {
  if (route.name === "applications") {
    return "入驻审核";
  }
  if (route.name === "activation") {
    return "待激活商户";
  }
  if (route.name === "merchants") {
    return "商户列表";
  }
  if (route.name === "shops") {
    return "店铺列表";
  }
  if (route.name === "categories") {
    return "类目管理";
  }
  if (route.name === "brands") {
    return "品牌管理";
  }
  if (route.name === "specs") {
    return "规格管理";
  }
  if (route.name === "products") {
    return "商品监管";
  }
  if (route.name === "attributes") {
    return "类目参数";
  }
  if (route.name === "roles") {
    return "运营角色组";
  }
  if (route.name === "operators") {
    return "运营账号";
  }
  if (route.name === "audit") {
    return "审计日志";
  }
  return "个人中心";
}
