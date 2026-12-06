import {
  expect,
  open,
  test,
  type StubRequest,
  type StubResponse,
} from "nsh/test";

import type { OperatorProduct } from "./src/api/types";

const root = {
  id: "01a21383-b221-74ea-ac6a-02266970b2c7",
  username: "root",
  nickname: "运营小张",
  email: "root@example.com",
  role: "operator",
  permissions: ["*"],
  avatar_url: "",
};

const viewer = {
  ...root,
  username: "reviewer1",
  nickname: "审核小张",
  permissions: ["merchant_application.list", "merchant_application.review"],
};

const products: OperatorProduct[] = [
  {
    id: "product-tea",
    shop_id: "shop-tea",
    shop_name: "星云文创",
    shop_logo_url: "",
    name: "星云茶具",
    subtitle: "手作陶瓷",
    status: "on_sale",
    archived: false,
    forced_off_shelf: false,
    cover_image_url: "",
    min_price_cents: 1999,
    max_price_cents: 2999,
    sku_count: 3,
    created_at: "2026-12-06T08:00:00+00:00",
    updated_at: "2026-12-06T09:00:00+00:00",
  },
  {
    id: "product-book",
    shop_id: "shop-book",
    shop_name: "旧日纸品",
    shop_logo_url: "",
    name: "旧日手账",
    subtitle: "布面精装",
    status: "off_shelf",
    archived: false,
    forced_off_shelf: true,
    cover_image_url: "",
    min_price_cents: 990,
    max_price_cents: 990,
    sku_count: 1,
    created_at: "2026-12-06T08:00:00+00:00",
    updated_at: "2026-12-06T09:00:00+00:00",
  },
  {
    id: "product-archive",
    shop_id: "shop-archive",
    shop_name: "旧日纸品",
    shop_logo_url: "",
    name: "停售手账",
    subtitle: "已归档",
    status: "draft",
    archived: true,
    forced_off_shelf: false,
    cover_image_url: "",
    min_price_cents: 0,
    max_price_cents: 0,
    sku_count: 0,
    created_at: "2026-12-06T08:00:00+00:00",
    updated_at: "2026-12-06T09:00:00+00:00",
  },
];

function response(body: unknown): StubResponse {
  return { status: 200, body };
}

function routeFor(user: typeof root) {
  return (request: StubRequest): StubResponse => {
    const url = request.url;

    if (url.includes("/operator/auth/me")) {
      return response({
        code: 0,
        message: "ok",
        data: user,
        meta: {},
        trace_id: "",
      });
    }

    if (url.includes("/operator/products")) {
      const archived = url.includes("archived=true");
      const requestedStatus = url.includes("status=on_sale")
        ? "on_sale"
        : url.includes("status=off_shelf")
          ? "off_shelf"
          : url.includes("status=draft")
            ? "draft"
            : "";
      const matched = products.filter((product) => {
        if (product.archived !== archived) {
          return false;
        }
        return requestedStatus === "" || product.status === requestedStatus;
      });

      return response({
        code: 0,
        message: "ok",
        data: matched,
        meta: {
          total: matched.length,
          page: 1,
          page_size: 20,
        },
        trace_id: "",
      });
    }

    if (url.includes("/operator/merchant-applications")) {
      return response({
        code: 0,
        message: "ok",
        data: [],
        meta: { total: 0, page: 1, page_size: 20 },
        trace_id: "",
      });
    }

    return response({
      code: 0,
      message: "ok",
      data: null,
      meta: {},
      trace_id: "",
    });
  };
}

test("lists products and filters by status", async () => {
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": routeFor(root),
      "POST *": routeFor(root),
      "PATCH *": routeFor(root),
    },
  });

  await app.waitFor("text:商品监管");
  await app.press("text:商品监管");
  await app.waitFor("text:星云茶具");

  expect(app.texts()).toContain("旧日纸品");
  expect(app.texts()).toContain("在售");
  expect(app.texts()).toContain("强制下架");
  expect(app.texts()).toContain("¥19.99 – ¥29.99");
  expect(app.texts()).toContain("¥9.90");
  expect(app.texts()).not.toContain("product-tea");

  await app.press("id:product-tab-on_sale");
  await app.waitFor("text:星云茶具");
  expect(app.texts()).not.toContain("旧日手账");

  await app.press("id:product-tab-all");
  await app.press("id:product-archived");
  await app.waitFor("text:停售手账");
  expect(app.texts()).not.toContain("星云茶具");
});

test("hides product supervision without permission", async () => {
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": routeFor(viewer),
      "POST *": routeFor(viewer),
      "PATCH *": routeFor(viewer),
    },
  });

  await app.waitFor("text:入驻审核");
  expect(app.shows("text:商品管理")).toBe(false);
  expect(app.shows("text:商品监管")).toBe(false);
});
