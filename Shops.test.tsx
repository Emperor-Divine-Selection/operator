import {
  expect,
  open,
  test,
  type StubRequest,
  type StubResponse,
} from "nsh/test";

import type { ShopDetail, ShopSummary } from "./src/api/types";

const root = {
  id: "01a21383-b221-74ea-ac6a-02266970b2c7",
  username: "root",
  nickname: "运营小张",
  email: "root@example.com",
  role: "operator",
  permissions: ["*"],
  avatar_url: "",
};

const shopViewer = {
  ...root,
  username: "shopviewer",
  nickname: "店铺观察员",
  permissions: ["shop.view"],
};

const outsider = {
  ...root,
  username: "reviewer1",
  nickname: "审核小张",
  permissions: ["merchant_application.list", "merchant_application.review"],
};

const initial: ShopSummary[] = [
  {
    id: "shop-cloud",
    name: "星云文创",
    status: "active",
    created_at: "2026-12-06T08:00:00+00:00",
    logo_url: "",
    description: "手作陶瓷小铺",
  },
  {
    id: "shop-paper",
    name: "旧日纸品",
    status: "frozen",
    created_at: "2026-12-06T08:00:00+00:00",
    logo_url: "",
    description: "布面手账和纸品",
  },
];

function response(body: unknown): StubResponse {
  return { status: 200, body };
}

function listQuery(url: string, key: string): string {
  const match = url.match(new RegExp(`[?&]${key}=([^&]*)`));
  return match ? decodeURIComponent(match[1] ?? "") : "";
}

function detailFor(shop: ShopSummary): ShopDetail {
  return {
    ...shop,
    owner_username: shop.id === "shop-cloud" ? "cloudowner" : "paperowner",
    owner_email:
      shop.id === "shop-cloud"
        ? "cloud@example.com"
        : "paper@example.com",
    merchant_count: shop.id === "shop-cloud" ? 3 : 1,
  };
}

function routeFor(user: typeof root, shops: ShopSummary[]) {
  return (request: StubRequest): StubResponse => {
    const url = request.url;
    const method = request.method;

    if (url.includes("/operator/auth/me")) {
      return response({
        code: 0,
        message: "ok",
        data: user,
        meta: {},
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

    const action = url.match(/\/operator\/shops\/([^/?]+)\/(freeze|unfreeze)/);
    if (action && method === "POST") {
      const shopId = decodeURIComponent(action[1] ?? "");
      const item = shops.find((shop) => shop.id === shopId);
      if (item) {
        item.status = action[2] === "freeze" ? "frozen" : "active";
      }
      return response({
        code: 0,
        message: "ok",
        data: { status: item?.status ?? "active" },
        meta: {},
        trace_id: "",
      });
    }

    const detailMatch = url.match(/\/operator\/shops\/([^/?]+)$/);
    if (detailMatch && method === "GET") {
      const shopId = decodeURIComponent(detailMatch[1] ?? "");
      const item = shops.find((shop) => shop.id === shopId);
      return response({
        code: 0,
        message: "ok",
        data: item ? detailFor(item) : null,
        meta: {},
        trace_id: "",
      });
    }

    if (url.includes("/operator/shops")) {
      const status = listQuery(url, "status");
      const keyword = listQuery(url, "keyword").toLowerCase();
      const matched = shops.filter((shop) => {
        if (status && shop.status !== status) {
          return false;
        }
        if (
          keyword &&
          !shop.name.toLowerCase().includes(keyword) &&
          !shop.description.toLowerCase().includes(keyword)
        ) {
          return false;
        }
        return true;
      });
      const page = Number(listQuery(url, "page") || 1);
      return response({
        code: 0,
        message: "ok",
        data: matched.slice((page - 1) * 20, page * 20),
        meta: { total: matched.length, page, page_size: 20 },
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

async function openShops(user: typeof root, shops: ShopSummary[]) {
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": routeFor(user, shops),
      "POST *": routeFor(user, shops),
      "PATCH *": routeFor(user, shops),
      "DELETE *": routeFor(user, shops),
    },
  });

  await app.waitFor("text:店铺列表");
  await app.press("text:店铺列表");
  await app.waitFor("text:星云文创");
  return app;
}

test("lists shops and opens shop detail", async () => {
  const shops = initial.map((item) => ({ ...item }));
  const app = await openShops(root, shops);

  expect(app.texts()).toContain("星云文创");
  expect(app.texts()).toContain("旧日纸品");
  expect(app.texts()).toContain("手作陶瓷小铺");
  expect(app.texts()).toContain("正常");
  expect(app.texts()).toContain("冻结");
  expect(app.texts()).not.toContain("shop-cloud");

  await app.press("text:星云文创");
  await app.waitFor("text:店铺详情");
  expect(app.texts()).toContain("cloudowner");
  expect(app.texts()).toContain("cloud@example.com");
  expect(app.texts()).toContain("3 个");
});

test("freezes and unfreezes a shop", async () => {
  const shops = initial.map((item) => ({ ...item }));
  const app = await openShops(root, shops);

  await app.press("text:星云文创");
  await app.waitFor("text:店铺详情");
  await app.press("id:shop-freeze");
  await app.waitFor(
    "text:冻结后店铺会停止对外营业，店内商品不会继续展示。",
  );
  await app.press("id:shop-freeze-confirm");
  await app.waitFor("text:店铺已冻结");
  await app.waitFor("id:shop-unfreeze");

  await app.press("id:shop-unfreeze");
  await app.waitFor("text:解冻后店铺恢复对外营业，店内账号可以继续经营。");
  await app.press("id:shop-unfreeze-confirm");
  await app.waitFor("text:店铺已解冻");
  await app.waitFor("id:shop-freeze");
});

test("filters by keyword and status", async () => {
  const shops = initial.map((item) => ({ ...item }));
  const app = await openShops(root, shops);

  await app.type("id:shop-keyword", "旧日");
  await app.press("id:shop-search");
  await app.waitFor("text:旧日纸品");
  await app.waitFor("text:星云文创", { state: "gone" });
  expect(app.shows("text:星云文创")).toBe(false);

  await app.press("id:shop-tab-active");
  await app.waitFor("text:没有找到匹配的店铺");

  await app.press("id:shop-tab-all");
  await app.press("text:清空");
  await app.waitFor("text:星云文创");
});

test("hides shop actions without permission", async () => {
  const shops = initial.map((item) => ({ ...item }));
  const app = await openShops(shopViewer, shops);

  await app.press("text:星云文创");
  await app.waitFor("text:店铺详情");
  expect(app.shows("id:shop-freeze")).toBe(false);
  expect(app.texts()).toContain("当前账号没有冻结权限");
});

test("hides shop list without permission", async () => {
  const shops = initial.map((item) => ({ ...item }));
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": routeFor(outsider, shops),
      "POST *": routeFor(outsider, shops),
      "PATCH *": routeFor(outsider, shops),
      "DELETE *": routeFor(outsider, shops),
    },
  });

  await app.waitFor("text:入驻审核");
  expect(app.shows("text:店铺列表")).toBe(false);
});

