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
