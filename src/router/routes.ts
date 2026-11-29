import type { MerchantApplication } from "../api/types";

export type Route =
  | { name: "applications" }
  | { name: "application"; application: MerchantApplication };

export function createInitialRoutes(): Route[] {
  return [{ name: "applications" }];
}

export function routeTitle(route: Route): string {
  return route.name === "applications" ? "入驻审核" : "申请详情";
}
