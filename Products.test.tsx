import {
  expect,
  open,
  test,
  type StubRequest,
  type StubResponse,
} from "nsh/test";

import type {
  OperatorProduct,
  OperatorProductDetail,
  ProductModerationLog,
} from "./src/api/types";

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

const productViewer = {
  ...root,
  username: "product1",
  nickname: "商品观察员",
  permissions: ["product.view"],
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

const teaDetail: OperatorProductDetail = {
  id: "product-tea",
  shop_id: "shop-tea",
  shop_name: "星云文创",
  shop_logo_url: "",
  shop_description: "做手作陶瓷的小店",
  category: { id: "category-tea", name: "茶具" },
  brand: { id: "brand-cloud", name: "星云" },
  name: "星云茶具",
  subtitle: "手作陶瓷",
  description: "一套两只，手作釉色。",
  status: "on_sale",
  archived: false,
  forced_off_shelf: false,
  forced_off_shelf_reason: "",
  forced_off_shelf_at: "",
  forced_off_shelf_by: "",
  images: [
    {
      image_key: "tea-cover",
      image_url: "",
      sort_order: 0,
      is_cover: true,
    },
  ],
  skus: [
    {
      id: "sku-tea",
      sku_code: "TEA-001",
      spec_values: [
        {
          group_id: "group-color",
          group_name: "颜色",
          value_id: "value-white",
          value: "月白",
        },
      ],
      price_cents: 1999,
      original_price_cents: 2999,
      status: "on_sale",
    },
  ],
  attributes: [
    {
      attribute_id: "attribute-material",
      name: "材质",
      input_type: "text",
      value: "陶瓷",
    },
  ],
  created_at: "2026-12-06T08:00:00+00:00",
  updated_at: "2026-12-06T09:00:00+00:00",
};

const teaLogs: ProductModerationLog[] = [
  {
    id: "log-allow",
    product_id: "product-tea",
    shop_id: "shop-tea",
    operator_id: "operator-1",
    action: "allow_publish",
    reason: "",
    created_at: "2026-12-07T11:00:00+00:00",
  },
  {
    id: "log-force",
    product_id: "product-tea",
    shop_id: "shop-tea",
    operator_id: "operator-1",
    action: "force_off_shelf",
    reason: "图片含违规内容",
    created_at: "2026-12-07T10:00:00+00:00",
  },
];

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

    if (
      url.includes("/operator/products/product-tea/moderation-logs")
    ) {
      return response({
        code: 0,
        message: "ok",
        data: teaLogs,
        meta: { total: teaLogs.length, page: 1, page_size: 20 },
        trace_id: "",
      });
    }

    if (url.includes("/operator/products/product-tea")) {
      return response({
        code: 0,
        message: "ok",
        data: teaDetail,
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

test("opens product detail and closes it", async () => {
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
  await app.press("text:星云茶具");

  await app.waitFor("text:基本信息");
  expect(app.texts()).toContain("茶具");
  expect(app.texts()).toContain("星云");
  expect(app.texts()).toContain("做手作陶瓷的小店");
  expect(app.texts()).toContain("TEA-001");
  expect(app.texts()).toContain("颜色 · 月白");
  expect(app.texts()).toContain("材质");
  expect(app.texts()).toContain("陶瓷");
  expect(app.texts()).toContain("一套两只，手作釉色。");
  expect(app.texts()).toContain("监管历史");
  expect(app.texts()).toContain("共 2 条");
  expect(app.texts()).toContain("图片含违规内容");
  expect(app.texts()).toContain("操作人 ID operator-1");

  await app.press("id:product-detail-close");
  await app.waitFor("text:基本信息", { state: "gone" });
  expect(app.shows("text:商品参数")).toBe(false);
});

test("forces a product off shelf and allows publishing again", async () => {
  let forced = false;
  let forcedReason = "";
  let moderationLogs = [...teaLogs];
  const base = routeFor(root);

  function currentDetail(): OperatorProductDetail {
    return forced
      ? {
          ...teaDetail,
          status: "off_shelf",
          forced_off_shelf: true,
          forced_off_shelf_reason: forcedReason,
          forced_off_shelf_at: "2026-12-07T10:00:00+00:00",
          forced_off_shelf_by: root.id,
        }
      : teaDetail;
  }

  function route(request: StubRequest): StubResponse {
    if (
      request.url.includes(
        "/operator/products/product-tea/moderation-logs",
      )
    ) {
      return response({
        code: 0,
        message: "ok",
        data: moderationLogs,
        meta: {
          total: moderationLogs.length,
          page: 1,
          page_size: 20,
        },
        trace_id: "",
      });
    }

    if (
      request.url.includes(
        "/operator/products/product-tea/force-off-shelf",
      )
    ) {
      const body = JSON.parse(request.body ?? "{}") as {
        reason?: string;
      };
      forcedReason = body.reason?.trim() ?? "";
      if (forcedReason.length < 2) {
        return response({
          code: 1003,
          message: "原因太短",
          data: null,
          meta: {},
          trace_id: "",
        });
      }
      forced = true;
      moderationLogs = [
        {
          id: "log-new-force",
          product_id: "product-tea",
          shop_id: "shop-tea",
          operator_id: root.id,
          action: "force_off_shelf",
          reason: forcedReason,
          created_at: "2026-12-07T12:00:00+00:00",
        },
        ...moderationLogs,
      ];
      return response({
        code: 0,
        message: "ok",
        data: currentDetail(),
        meta: {},
        trace_id: "",
      });
    }

    if (
      request.url.includes(
        "/operator/products/product-tea/allow-publish",
      )
    ) {
      forced = false;
      moderationLogs = [
        {
          id: "log-new-allow",
          product_id: "product-tea",
          shop_id: "shop-tea",
          operator_id: root.id,
          action: "allow_publish",
          reason: "",
          created_at: "2026-12-07T13:00:00+00:00",
        },
        ...moderationLogs,
      ];
      return response({
        code: 0,
        message: "ok",
        data: currentDetail(),
        meta: {},
        trace_id: "",
      });
    }

    if (request.url.includes("/operator/products/product-tea")) {
      return response({
        code: 0,
        message: "ok",
        data: currentDetail(),
        meta: {},
        trace_id: "",
      });
    }

    return base(request);
  }

  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": route,
      "POST *": route,
      "PATCH *": route,
    },
  });

  await app.waitFor("text:商品监管");
  await app.press("text:商品监管");
  await app.waitFor("text:星云茶具");
  await app.press("text:星云茶具");
  await app.waitFor("id:product-force-off");

  await app.press("id:product-force-off");
  await app.waitFor("text:强制下架商品");
  expect(app.enabled("id:product-force-off-confirm")).toBe(false);

  await app.type("id:product-force-off-reason", "违");
  expect(app.enabled("id:product-force-off-confirm")).toBe(false);
  await app.type("id:product-force-off-reason", "规");
  expect(app.enabled("id:product-force-off-confirm")).toBe(true);

  await app.press("id:product-force-off-confirm");
  await app.waitFor("text:商品已强制下架");
  await app.waitFor("id:product-allow-publish");
  await app.waitFor("text:该商品由运营强制下架");
  await app.waitFor("text:共 3 条");
  expect(app.texts()).toContain("违规");

  await app.press("id:product-allow-publish");
  await app.waitFor(
    "text:解除后商品不会自动上架，需要商家自己重新上架。",
  );
  await app.press("id:product-allow-publish-confirm");
  await app.waitFor("text:已解除强制下架");
  await app.waitFor("id:product-force-off");
  await app.waitFor("text:该商品由运营强制下架", { state: "gone" });
  await app.waitFor("text:共 4 条");
});

test("shows an empty moderation history", async () => {
  const base = routeFor(root);

  function route(request: StubRequest): StubResponse {
    if (request.url.includes("/moderation-logs")) {
      return response({
        code: 0,
        message: "ok",
        data: [],
        meta: { total: 0, page: 1, page_size: 20 },
        trace_id: "",
      });
    }
    return base(request);
  }

  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": route,
      "POST *": route,
      "PATCH *": route,
    },
  });

  await app.waitFor("text:商品监管");
  await app.press("text:商品监管");
  await app.waitFor("text:星云茶具");
  await app.press("text:星云茶具");
  await app.waitFor("text:暂无监管记录");
  expect(app.texts()).toContain("共 0 条");
});

test("hides moderation actions without permission", async () => {
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": routeFor(productViewer),
      "POST *": routeFor(productViewer),
      "PATCH *": routeFor(productViewer),
    },
  });

  await app.waitFor("text:商品监管");
  await app.press("text:商品监管");
  await app.waitFor("text:星云茶具");
  await app.press("text:星云茶具");
  await app.waitFor("text:基本信息");

  expect(app.shows("id:product-force-off")).toBe(false);
  expect(app.texts()).toContain("当前账号没有强制下架权限");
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
