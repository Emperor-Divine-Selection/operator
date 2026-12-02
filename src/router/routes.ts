import type { MerchantApplication } from "../api/types";

export type Route =
  | { name: "applications" }
  | { name: "application"; application: MerchantApplication }
  | { name: "activation" };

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
  return "申请详情";
}
