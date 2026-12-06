import {
  expect,
  open,
  test,
  type StubRequest,
  type StubResponse,
} from "nsh/test";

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

const owner = {
  id: "01a24050-0001-7000-8000-000000000001",
  username: "ambercafe",
  email: "ambercafe@example.com",
  shop_id: "01a24040-0001-7000-8000-000000000001",
  shop_name: "琥珀咖啡馆",
  role: "owner",
  status: "active",
  created_at: "2026-12-02T07:04:31+00:00",
};

const staff = {
  id: "01a24050-0002-7000-8000-000000000002",
  username: "barista",
  email: "barista@example.com",
  shop_id: "01a24040-0001-7000-8000-000000000001",
  shop_name: "琥珀咖啡馆",
  role: "staff",
  status: "frozen",
  created_at: "2026-12-03T07:04:31+00:00",
};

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

    if (url.includes("/operator/merchants")) {
      if (url.includes("status=active")) {
        return response({
          code: 0,
          message: "ok",
          data: [owner],
          meta: { total: 1, page: 1, page_size: 20 },
          trace_id: "",
        });
      }
      if (url.includes("status=frozen")) {
        return response({
          code: 0,
          message: "ok",
          data: [staff],
          meta: { total: 1, page: 1, page_size: 20 },
          trace_id: "",
        });
      }
      return response({
        code: 0,
        message: "ok",
        data: [owner, staff],
        meta: { total: 2, page: 1, page_size: 20 },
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

test("lists merchants and filters by status", async () => {
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": routeFor(root),
      "PATCH *": routeFor(root),
      "POST *": routeFor(root),
    },
  });

  await app.waitFor("text:商户列表");
  await app.press("text:商户列表");
  await app.waitFor("text:ambercafe");

  expect(app.texts()).toContain("barista");
  expect(app.texts()).toContain("店主");
  expect(app.texts()).toContain("店小二");
  expect(app.texts()).toContain("正常");
  expect(app.texts()).toContain("冻结");
  expect(app.texts()).not.toContain(owner.id);
  expect(app.texts()).not.toContain(owner.shop_id);

  await app.press("id:merchant-tab-frozen");
  await app.waitFor("text:barista");
  expect(app.texts()).not.toContain("ambercafe");
});

test("hides merchant management without permission", async () => {
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": routeFor(viewer),
      "PATCH *": routeFor(viewer),
      "POST *": routeFor(viewer),
    },
  });

  await app.waitFor("text:入驻审核");
  expect(app.shows("text:商户管理")).toBe(false);
  expect(app.shows("text:商户列表")).toBe(false);
});
