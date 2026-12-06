import {
  expect,
  open,
  test,
  type StubRequest,
  type StubResponse,
} from "nsh/test";

import type { SpecGroup } from "./src/api/types";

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

const groups: SpecGroup[] = [
  {
    id: "spec-color",
    name: "颜色",
    sort_order: 1,
    values: [
      {
        id: "spec-black",
        group_id: "spec-color",
        value: "黑色",
        sort_order: 1,
        created_at: "2026-12-06T08:00:00+00:00",
        updated_at: "2026-12-06T09:00:00+00:00",
      },
      {
        id: "spec-white",
        group_id: "spec-color",
        value: "白色",
        sort_order: 2,
        created_at: "2026-12-06T08:00:00+00:00",
        updated_at: "2026-12-06T09:00:00+00:00",
      },
    ],
    created_at: "2026-12-06T08:00:00+00:00",
    updated_at: "2026-12-06T09:00:00+00:00",
  },
  {
    id: "spec-size",
    name: "尺寸",
    sort_order: 2,
    values: [
      {
        id: "spec-large",
        group_id: "spec-size",
        value: "大号",
        sort_order: 1,
        created_at: "2026-12-06T08:00:00+00:00",
        updated_at: "2026-12-06T09:00:00+00:00",
      },
    ],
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

    if (url.includes("/operator/spec-groups")) {
      return response({
        code: 0,
        message: "ok",
        data: groups,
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

    return response({
      code: 0,
      message: "ok",
      data: null,
      meta: {},
      trace_id: "",
    });
  };
}

function cloneGroups(source: SpecGroup[]): SpecGroup[] {
  return source.map((group) => ({
    ...group,
    values: group.values.map((value) => ({ ...value })),
  }));
}

function crudRoute() {
  const data = cloneGroups(groups);

  return (request: StubRequest): StubResponse => {
    const url = request.url;
    const method = request.method;
    const path = url.split("?")[0];
    const segments = path.split("/").filter(Boolean);
    const id = segments[segments.length - 1] ?? "";

    if (url.includes("/operator/auth/me")) {
      return response({
        code: 0,
        message: "ok",
        data: root,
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

    if (url.includes("/operator/spec-values") && method === "PATCH") {
      const body = JSON.parse(request.body ?? "{}") as {
        value?: string;
        sort_order?: number;
      };
      for (const group of data) {
        const value = group.values.find((item) => item.id === id);
        if (value) {
          value.value = body.value ?? value.value;
          value.sort_order = body.sort_order ?? value.sort_order;
          return response({
            code: 0,
            message: "ok",
            data: value,
            meta: {},
            trace_id: "",
          });
        }
      }
      return response({
        code: 1006,
        message: "规格值不存在",
        data: null,
        meta: {},
        trace_id: "",
      });
    }

    if (url.includes("/operator/spec-values") && method === "DELETE") {
      if (id === "spec-black") {
        return response({
          code: 1006,
          message: "规格值已被商品使用",
          data: null,
          meta: {},
          trace_id: "",
        });
      }
      for (const group of data) {
        group.values = group.values.filter((item) => item.id !== id);
      }
      return response({
        code: 0,
        message: "ok",
        data: null,
        meta: {},
        trace_id: "",
      });
    }

    if (url.includes("/operator/spec-groups") && url.endsWith("/values")) {
      const groupId = segments[segments.length - 2] ?? "";
      const group = data.find((item) => item.id === groupId);
      if (!group) {
        return response({
          code: 1006,
          message: "规格组不存在",
          data: null,
          meta: {},
          trace_id: "",
        });
      }
      const body = JSON.parse(request.body ?? "{}") as {
        value: string;
        sort_order?: number;
      };
      const created = {
        id: "spec-value-new",
        group_id: group.id,
        value: body.value,
        sort_order: body.sort_order ?? 0,
        created_at: "2026-12-06T10:00:00+00:00",
        updated_at: "2026-12-06T10:00:00+00:00",
      };
      group.values.push(created);
      return response({
        code: 0,
        message: "ok",
        data: created,
        meta: {},
        trace_id: "",
      });
    }

    if (url.includes("/operator/spec-groups/") && method === "PATCH") {
      const group = data.find((item) => item.id === id);
      if (!group) {
        return response({
          code: 1006,
          message: "规格组不存在",
          data: null,
          meta: {},
          trace_id: "",
        });
      }
      const body = JSON.parse(request.body ?? "{}") as {
        name?: string;
        sort_order?: number;
      };
      group.name = body.name ?? group.name;
      group.sort_order = body.sort_order ?? group.sort_order;
      return response({
        code: 0,
        message: "ok",
        data: group,
        meta: {},
        trace_id: "",
      });
    }

    if (url.includes("/operator/spec-groups") && method === "POST") {
      const body = JSON.parse(request.body ?? "{}") as {
        name: string;
        sort_order?: number;
      };
      const created = {
        id: "spec-group-new",
        name: body.name,
        sort_order: body.sort_order ?? 0,
        values: [],
        created_at: "2026-12-06T10:00:00+00:00",
        updated_at: "2026-12-06T10:00:00+00:00",
      };
      data.push(created);
      return response({
        code: 0,
        message: "ok",
        data: created,
        meta: {},
        trace_id: "",
      });
    }

    if (url.includes("/operator/spec-groups") && method === "DELETE") {
      const index = data.findIndex((item) => item.id === id);
      if (index >= 0) {
        data.splice(index, 1);
      }
      return response({
        code: 0,
        message: "ok",
        data: null,
        meta: {},
        trace_id: "",
      });
    }

    if (url.includes("/operator/spec-groups")) {
      return response({
        code: 0,
        message: "ok",
        data,
        meta: {},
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

test("creates and edits spec groups and values", async () => {
  const route = crudRoute();
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": route,
      "POST *": route,
      "PATCH *": route,
      "DELETE *": route,
    },
  });

  await app.waitFor("text:规格管理");
  await app.press("text:规格管理");
  await app.waitFor("text:颜色");

  await app.press("id:spec-group-create");
  await app.waitFor("text:新建规格组");
  await app.type("id:spec-group-name", "材质");
  await app.type("id:spec-group-sort", "3");
  await app.press("id:spec-group-save-create");
  await app.waitFor("text:规格组已创建");
  await app.waitFor("text:规格组用来放颜色、尺寸这类选项。", {
    state: "gone",
  });
  await app.waitFor("text:材质");

  await app.press("id:spec-group-edit");
  await app.waitFor("text:编辑规格组");
  await app.clear("id:spec-group-name");
  await app.type("id:spec-group-name", "材质组");
  await app.press("id:spec-group-save-edit");
  await app.waitFor("text:规格组已更新");
  await app.waitFor("text:修改「材质」的名称或排序。", {
    state: "gone",
  });
  await app.waitFor("text:材质组");

  await app.press("id:spec-value-create");
  await app.waitFor("text:新建规格值");
  await app.type("id:spec-value", "棉布");
  await app.press("id:spec-value-save-create");
  await app.waitFor("text:规格值已创建");
  await app.waitFor("text:添加到「材质组」这个规格组。", {
    state: "gone",
  });
  await app.waitFor("text:棉布");

  await app.press("id:spec-value-edit-spec-value-new");
  await app.waitFor("text:编辑规格值");
  await app.clear("id:spec-value");
  await app.type("id:spec-value", "棉麻");
  await app.press("id:spec-value-save-edit");
  await app.waitFor("text:规格值已更新");
  await app.waitFor("text:修改「棉布」的名称或排序。", {
    state: "gone",
  });
  await app.waitFor("text:棉麻");

  await app.press("text:颜色");
  await app.waitFor("text:黑色");
  await app.press("id:spec-value-delete-spec-black");
  await app.waitFor("text:删除规格值");
  await app.press("id:spec-value-confirm-delete");
  await app.waitFor("text:这个规格值正在被商品使用，不能删除");
});

test("lists spec groups and values", async () => {
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": routeFor(root),
      "POST *": routeFor(root),
      "PATCH *": routeFor(root),
      "DELETE *": routeFor(root),
    },
  });

  await app.waitFor("text:规格管理");
  await app.press("text:规格管理");
  await app.waitFor("text:颜色");

  expect(app.texts()).toContain("黑色");
  expect(app.texts()).toContain("白色");
  expect(app.texts()).toContain("2 个值");
  expect(app.texts()).not.toContain("spec-color");
  expect(app.texts()).not.toContain("spec-black");

  await app.press("text:尺寸");
  await app.waitFor("text:大号");
  expect(app.texts()).toContain("尺寸");
});

test("shows a friendly message when the gateway is unavailable", async () => {
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": (request: StubRequest): StubResponse => {
        if (request.url.includes("/operator/auth/me")) {
          return response({
            code: 0,
            message: "ok",
            data: root,
            meta: {},
            trace_id: "",
          });
        }
        if (request.url.includes("/operator/merchant-applications")) {
          return response({
            code: 0,
            message: "ok",
            data: [],
            meta: { total: 0, page: 1, page_size: 20 },
            trace_id: "",
          });
        }
        if (request.url.includes("/operator/spec-groups")) {
          return { status: 502, body: "Bad Gateway" };
        }
        return response({
          code: 0,
          message: "ok",
          data: null,
          meta: {},
          trace_id: "",
        });
      },
    },
  });

  await app.waitFor("text:入驻审核");
  await app.press("text:规格管理");
  await app.waitFor("text:服务暂时不可用，请稍后重试");

  expect(app.texts()).not.toContain("HTTP");
  expect(app.texts()).not.toContain("JSON");
  expect(app.texts()).not.toContain("502");
});

test("hides spec management without permission", async () => {
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": routeFor(viewer),
      "POST *": routeFor(viewer),
      "PATCH *": routeFor(viewer),
      "DELETE *": routeFor(viewer),
    },
  });

  await app.waitFor("text:入驻审核");
  expect(app.shows("text:商品管理")).toBe(false);
  expect(app.shows("text:规格管理")).toBe(false);
});
