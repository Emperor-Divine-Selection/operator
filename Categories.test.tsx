import {
  expect,
  open,
  test,
  type StubRequest,
  type StubResponse,
} from "nsh/test";

import type { Category } from "./src/api/types";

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

function category(
  id: string,
  parentId: string,
  name: string,
  status: "active" | "disabled",
  sortOrder: number,
  childCount: number,
  productCount: number,
): Category {
  return {
    id,
    parent_id: parentId,
    name,
    sort_order: sortOrder,
    status,
    child_count: childCount,
    product_count: productCount,
    created_at: "2026-12-06T08:00:00+00:00",
    updated_at: "2026-12-06T09:00:00+00:00",
  };
}

const initial: Category[] = [
  category("cat-root", "", "图书", "active", 1, 2, 0),
  category("cat-novel", "cat-root", "小说", "active", 1, 1, 2),
  category("cat-scifi", "cat-novel", "科幻", "disabled", 1, 0, 1),
  category("cat-stationery", "", "文具", "disabled", 2, 0, 0),
];

function response(body: unknown, status = 200): StubResponse {
  return { status, body };
}

function routeFor(user: typeof root, data: Category[]) {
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

    if (url.includes("/operator/categories")) {
      if (method === "GET") {
        return response({
          code: 0,
          message: "ok",
          data,
          meta: {},
          trace_id: "",
        });
      }

      if (method === "DELETE") {
        return response({
          code: 1006,
          message: "请先删除子类目",
          data: null,
          meta: {},
          trace_id: "",
        });
      }

      if (method === "POST" && url.endsWith("/operator/categories")) {
        const body = JSON.parse(request.body ?? "{}") as {
          parent_id?: string;
          name: string;
          sort_order?: number;
        };
        const created = category(
          "cat-new",
          body.parent_id ?? "",
          body.name,
          "active",
          body.sort_order ?? 0,
          0,
          0,
        );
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
          sort_order?: number;
        };
        const item = data.find((entry) => entry.id === id);
        if (item) {
          item.name = body.name ?? item.name;
          item.sort_order = body.sort_order ?? item.sort_order;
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

async function openCategories(user: typeof root, data: Category[]) {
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

  await app.waitFor("text:类目管理");
  await app.press("text:类目管理");
  await app.waitFor("text:图书");
  return app;
}

test("lists the category tree and creates a child", async () => {
  const data = initial.map((item) => ({ ...item }));
  const app = await openCategories(root, data);

  expect(app.texts()).toContain("小说");
  expect(app.texts()).toContain("科幻");
  expect(app.texts()).toContain("文具");
  expect(app.texts()).toContain("启用");
  expect(app.texts()).toContain("停用");
  expect(app.texts()).not.toContain(initial[0].id);

  await app.press("text:小说");
  await app.waitFor("text:类目信息");
  expect(app.texts()).toContain("图书");
  expect(app.shows("text:直接子类目")).toBe(true);
  expect(app.shows("text:已关联商品")).toBe(true);

  await app.press("id:category-add-child");
  await app.waitFor("text:新建类目");
  await app.type("id:category-name", "诗歌");
  await app.press("id:category-save-create");
  await app.waitFor("text:类目已创建");
  await app.waitFor("text:诗歌");
  await app.waitFor("text:类目信息");
  expect(app.texts()).toContain("诗歌");
});

test("closes the category detail", async () => {
  const data = initial.map((item) => ({ ...item }));
  const app = await openCategories(root, data);

  await app.press("text:小说");
  await app.waitFor("text:类目信息");

  await app.press("id:category-detail-close");
  await app.waitFor("text:类目信息", { state: "gone" });
  expect(app.shows("text:类目信息")).toBe(false);
});

test("shows the backend delete guard", async () => {
  const data = initial.map((item) => ({ ...item }));
  const app = await openCategories(root, data);

  await app.press("text:图书");
  await app.waitFor("text:类目信息");
  await app.press("id:category-delete");
  await app.waitFor("text:删除类目");
  await app.press("id:category-confirm-delete");
  await app.waitFor("text:请先删除子类目");
});

test("hides category management without permission", async () => {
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
  expect(app.shows("text:类目管理")).toBe(false);
});
