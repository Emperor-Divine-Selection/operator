import {
  expect,
  open,
  test,
  type StubRequest,
  type StubResponse,
} from "nsh/test";

import type { Brand } from "./src/api/types";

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

function brand(
  id: string,
  name: string,
  status: "active" | "disabled",
  sortOrder: number,
  productCount: number,
): Brand {
  return {
    id,
    name,
    logo_url: "",
    sort_order: sortOrder,
    status,
    product_count: productCount,
    created_at: "2026-12-06T08:00:00+00:00",
    updated_at: "2026-12-06T09:00:00+00:00",
  };
}

const initial: Brand[] = [
  brand("brand-a", "星云文创", "active", 1, 3),
  brand("brand-b", "旧日纸品", "disabled", 2, 0),
];

function response(body: unknown, status = 200): StubResponse {
  return { status, body };
}

function routeFor(user: typeof root, data: Brand[]) {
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

    if (url.includes("/operator/brands/logo")) {
      return response({
        code: 0,
        message: "ok",
        data: {
          logo_key: "brands/test.png",
          logo_url: "http://media.localhost:3902/brands/test.png",
        },
        meta: {},
        trace_id: "",
      });
    }

    if (url.includes("/operator/brands")) {
      if (method === "GET") {
        return response({
          code: 0,
          message: "ok",
          data,
          meta: { total: data.length, page: 1, page_size: 20 },
          trace_id: "",
        });
      }

      if (method === "DELETE") {
        return response({
          code: 1006,
          message: "品牌下还有商品，不能删除",
          data: null,
          meta: {},
          trace_id: "",
        });
      }

      if (method === "POST" && url.endsWith("/operator/brands")) {
        const body = JSON.parse(request.body ?? "{}") as {
          name: string;
          logo_key?: string;
          sort_order?: number;
        };
        const created = brand(
          "brand-new",
          body.name,
          "active",
          body.sort_order ?? 0,
          0,
        );
        created.logo_url = body.logo_key
          ? "http://media.localhost:3902/brands/test.png"
          : "";
        data.push(created);
        return response(
          {
            code: 0,
            message: "ok",
            data: created,
            meta: {},
            trace_id: "",
          },
          201,
        );
      }

      if (method === "PATCH") {
        const id = url.split("/").pop() ?? "";
        const body = JSON.parse(request.body ?? "{}") as {
          name?: string;
          logo_key?: string;
          sort_order?: number;
        };
        const item = data.find((entry) => entry.id === id);
        if (item) {
          item.name = body.name ?? item.name;
          item.sort_order = body.sort_order ?? item.sort_order;
          if (body.logo_key !== undefined) {
            item.logo_url = body.logo_key
              ? "http://media.localhost:3902/brands/test.png"
              : "";
          }
        }
        return response({
          code: 0,
          message: "ok",
          data: item,
          meta: {},
          trace_id: "",
        });
      }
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

async function openBrands(user: typeof root, data: Brand[]) {
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": routeFor(user, data),
      "POST *": routeFor(user, data),
      "PATCH *": routeFor(user, data),
      "DELETE *": routeFor(user, data),
    },
  });

  await app.waitFor("text:品牌管理");
  await app.press("text:品牌管理");
  await app.waitFor("text:星云文创");
  return app;
}

test("lists brands and edits one", async () => {
  const data = initial.map((item) => ({ ...item }));
  const app = await openBrands(root, data);

  expect(app.texts()).toContain("旧日纸品");
  expect(app.texts()).toContain("启用");
  expect(app.texts()).toContain("停用");
  expect(app.texts()).not.toContain(initial[0].id);

  await app.press("text:星云文创");
  await app.waitFor("text:品牌信息");
  expect(app.shows("text:商品数")).toBe(true);
  expect(app.shows("text:已关联商品")).toBe(true);

  await app.press("id:brand-edit");
  await app.waitFor("text:编辑品牌");
  await app.clear("id:brand-name");
  await app.type("id:brand-name", "星云文创二店");
  await app.press("id:brand-save-edit");
  await app.waitFor("text:品牌已更新");
  await app.waitFor("text:星云文创二店");
});

test("creates a brand", async () => {
  const data = initial.map((item) => ({ ...item }));
  const app = await openBrands(root, data);

  await app.press("id:brand-create");
  await app.waitFor("text:新建品牌");
  await app.type("id:brand-name", "北境纸品");
  await app.press("id:brand-save-create");
  await app.waitFor("text:品牌已创建");
  await app.waitFor("text:北境纸品");
});

test("shows the backend delete guard", async () => {
  const data = initial.map((item) => ({ ...item }));
  const app = await openBrands(root, data);

  await app.press("text:星云文创");
  await app.waitFor("text:品牌信息");
  await app.press("id:brand-delete");
  await app.waitFor("text:删除品牌");
  await app.press("id:brand-confirm-delete");
  await app.waitFor("text:品牌下还有商品，不能删除");
});

test("hides brand management without permission", async () => {
  const data = initial.map((item) => ({ ...item }));
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": routeFor(viewer, data),
      "POST *": routeFor(viewer, data),
      "PATCH *": routeFor(viewer, data),
      "DELETE *": routeFor(viewer, data),
    },
  });

  await app.waitFor("text:入驻审核");
  expect(app.shows("text:商品管理")).toBe(false);
  expect(app.shows("text:品牌管理")).toBe(false);
});
