export type Route =
  | { name: "applications" }
  | { name: "activation" }
  | { name: "merchants" }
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
  return "个人中心";
}
