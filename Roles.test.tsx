import {
  expect,
  open,
  test,
  type StubRequest,
  type StubResponse,
} from "nsh/test";

import type {
  OperatorPermission,
  OperatorRole,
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

const catalog: OperatorPermission[] = [
  {
    code: "category.view",
    label: "查看类目",
    group_name: "类目",
    sort_order: 80,
    assignable: true,
  },
  {
    code: "category.create",
    label: "创建类目",
    group_name: "类目",
    sort_order: 90,
    assignable: true,
  },
  {
    code: "brand.view",
    label: "查看品牌",
    group_name: "品牌",
    sort_order: 150,
    assignable: true,
  },
  {
    code: "product.view",
    label: "查看商品",
    group_name: "商品",
    sort_order: 390,
    assignable: true,
  },
  {
    code: "operator.role.manage",
    label: "管理运营角色组",
    group_name: "平台",
    sort_order: 370,
    assignable: false,
  },
  {
    code: "audit.view",
    label: "查看审计日志",
    group_name: "审计",
    sort_order: 380,
    assignable: true,
  },
];

function role(
  id: string,
  name: string,
  permissions: string[],
  isProtected = false,
): OperatorRole {
  return {
    id,
    code: isProtected ? "super_admin" : `${id}-code`,
    name,
    is_protected: isProtected,
    permissions,
    created_at: "2026-12-06T08:00:00+00:00",
    updated_at: "2026-12-06T09:00:00+00:00",
  };
}

const initial: OperatorRole[] = [
  role("role-super", "超级管理员", ["*"], true),
  role("role-reviewer", "内容审核", [
    "category.view",
    "product.view",
  ]),
];

function response(body: unknown): StubResponse {
  return { status: 200, body };
}

function routeFor(user: typeof root, roles: OperatorRole[]) {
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

    if (url.includes("/operator/permissions")) {
      return response({
        code: 0,
        message: "ok",
        data: catalog,
        meta: {},
        trace_id: "",
      });
    }

    if (url.includes("/operator/roles")) {
      if (method === "GET") {
        return response({
          code: 0,
          message: "ok",
          data: roles,
          meta: {},
          trace_id: "",
        });
      }

      if (method === "POST" && url.endsWith("/operator/roles")) {
        const body = JSON.parse(request.body ?? "{}") as {
          name: string;
          permissions?: string[];
        };
        const created = role(
          "role-new",
          body.name,
          body.permissions ?? [],
        );
        roles.push(created);
        return response({
          code: 0,
          message: "ok",
          data: created,
          meta: {},
          trace_id: "",
        });
      }

      if (method === "PATCH") {
        const id = url.split("/").pop() ?? "";
        const body = JSON.parse(request.body ?? "{}") as {
          name?: string;
          permissions?: string[];
        };
        const item = roles.find((entry) => entry.id === id);
        if (item) {
          item.name = body.name ?? item.name;
          if (body.permissions !== undefined) {
            item.permissions = body.permissions;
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

      if (method === "DELETE") {
        return response({
          code: 1006,
          message: "角色组里还有账号，不能删除",
          data: null,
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

async function openRoles(user: typeof root, roles: OperatorRole[]) {
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": routeFor(user, roles),
      "POST *": routeFor(user, roles),
      "PATCH *": routeFor(user, roles),
      "DELETE *": routeFor(user, roles),
    },
  });

  await app.waitFor("text:运营角色组");
  await app.press("text:运营角色组");
  await app.waitFor("text:内容审核");
  return app;
}

test("lists roles and shows protected and custom details", async () => {
  const roles = initial.map((item) => ({
    ...item,
    permissions: [...item.permissions],
  }));
  const app = await openRoles(root, roles);

  expect(app.texts()).toContain("超级管理员");
  expect(app.texts()).toContain("内置");
  expect(app.texts()).toContain("自建");
  expect(app.texts()).toContain("2 项权限");
  expect(app.texts()).not.toContain("role-reviewer");

  await app.press("text:内容审核");
  await app.waitFor("text:角色组详情");
  expect(app.texts()).toContain("查看类目");
  expect(app.texts()).toContain("查看商品");
  expect(app.shows("id:role-edit")).toBe(true);

  await app.press("id:role-detail-close");
  await app.waitFor("text:角色组详情", { state: "gone" });

  await app.press("text:超级管理员 >> nth=1");
  await app.waitFor("text:全部权限");
  expect(app.shows("id:role-edit")).toBe(false);
  expect(app.texts()).toContain("内置角色不能修改或删除");
});

test("creates a role with assignable permissions only", async () => {
  const roles = initial.map((item) => ({
    ...item,
    permissions: [...item.permissions],
  }));
  const app = await openRoles(root, roles);

  await app.press("id:role-create");
  await app.waitFor("id:role-dialog-close");
  await app.press("id:role-dialog-close");
  await app.waitFor("id:role-dialog-close", { state: "gone" });
  await app.press("id:role-create");
  await app.waitFor("id:role-dialog-close");
  expect(
    app.shows("id:role-permission-operator.role.manage"),
  ).toBe(false);

  await app.type("id:role-name", "商品巡检");
  await app.press("id:role-permission-category.view");
  await app.press("id:role-permission-product.view");
  await app.press("id:role-create-submit");

  await app.waitFor("text:角色组已创建");
  await app.waitFor("text:商品巡检");
});

test("edits a role and removes a permission", async () => {
  const roles = initial.map((item) => ({
    ...item,
    permissions: [...item.permissions],
  }));
  const app = await openRoles(root, roles);

  await app.press("text:内容审核");
  await app.waitFor("text:角色组详情");
  await app.press("id:role-edit");
  await app.waitFor("text:编辑角色组");

  await app.clear("id:role-name");
  await app.type("id:role-name", "内容审核组");
  await app.press("id:role-permission-product.view");
  await app.press("id:role-edit-submit");

  await app.waitFor("text:角色组已更新");
  await app.waitFor("text:内容审核组");
  expect(app.texts()).toContain("1 项权限");
});

test("shows the backend delete guard", async () => {
  const roles = initial.map((item) => ({
    ...item,
    permissions: [...item.permissions],
  }));
  const app = await openRoles(root, roles);

  await app.press("text:内容审核");
  await app.waitFor("text:角色组详情");
  await app.press("id:role-delete");
  await app.waitFor("text:删除角色组");
  await app.press("id:role-delete-confirm");
  await app.waitFor("text:角色组里还有账号，不能删除");
});

test("hides role management without permission", async () => {
  const roles = initial.map((item) => ({ ...item }));
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": routeFor(viewer, roles),
      "POST *": routeFor(viewer, roles),
      "PATCH *": routeFor(viewer, roles),
      "DELETE *": routeFor(viewer, roles),
    },
  });

  await app.waitFor("text:入驻审核");
  expect(app.shows("text:平台管理")).toBe(false);
  expect(app.shows("text:运营角色组")).toBe(false);
});
