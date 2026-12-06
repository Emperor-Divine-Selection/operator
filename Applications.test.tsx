import {
  expect,
  open,
  test,
  type StubRequest,
  type StubResponse,
} from "nsh/test";

const user = {
  id: "01a21383-b221-74ea-ac6a-02266970b2c7",
  username: "root",
  nickname: "运营小张",
  email: "root@example.com",
  role: "operator",
  permissions: ["*"],
  avatar_url: "",
};

function application(
  id: string,
  shop: string,
  username: string,
  status: string,
) {
  return {
    id,
    shop_name: shop,
    username,
    email: `${username}@example.com`,
    status,
    review_note: status === "rejected" ? "资料不完整" : "",
    created_at: "2026-12-04T07:04:31+00:00",
    reviewed_at: status === "pending" ? "" : "2026-12-04T08:04:31+00:00",
  };
}

const pendingPage1 = [
  application("01a24010-0001-7000-8000-000000000001", "待审店铺A", "shopa", "pending"),
  application("01a24010-0002-7000-8000-000000000002", "待审店铺B", "shopb", "pending"),
];

const pendingPage2 = [
  application("01a24010-0003-7000-8000-000000000003", "待审店铺C", "shopc", "pending"),
  application("01a24010-0004-7000-8000-000000000004", "待审店铺D", "shopd", "pending"),
];

const approved = [
  application("01a24030-0001-7000-8000-000000000001", "已通过店铺", "shopok", "approved"),
];

const rejected = [
  application("01a24020-0001-7000-8000-000000000001", "已拒绝店铺", "shopno", "rejected"),
];

function response(body: unknown): StubResponse {
  return { status: 200, body };
}

function route(request: StubRequest): StubResponse {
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

  const detailMatch = url.match(
    /\/operator\/merchant-applications\/([^/?]+)$/,
  );
  if (detailMatch) {
    const all = [
      ...pendingPage1,
      ...pendingPage2,
      ...approved,
      ...rejected,
    ];
    const found = all.find((item) => item.id === detailMatch[1]);
    return response({
      code: 0,
      message: "ok",
      data: found ?? pendingPage1[0],
      meta: {},
      trace_id: "",
    });
  }

  if (url.includes("/operator/merchant-applications")) {
    const pageMatch = url.match(/[?&]page=(\d+)/);
    const page = pageMatch ? Number(pageMatch[1]) : 1;
    const countOnly = url.includes("page_size=1");

    if (url.includes("status=approved")) {
      return response({
        code: 0,
        message: "ok",
        data: countOnly ? [] : approved,
        meta: { total: 2, page: 1, page_size: 20 },
        trace_id: "",
      });
    }

    if (url.includes("status=rejected")) {
      return response({
        code: 0,
        message: "ok",
        data: countOnly ? [] : rejected,
        meta: { total: 1, page: 1, page_size: 20 },
        trace_id: "",
      });
    }

    if (url.includes("status=") && !url.includes("status=pending")) {
      return response({
        code: 0,
        message: "ok",
        data: countOnly ? [] : pendingPage1,
        meta: { total: 48, page, page_size: 20 },
        trace_id: "",
      });
    }

    return response({
      code: 0,
      message: "ok",
      data: countOnly ? [] : page >= 2 ? pendingPage2 : pendingPage1,
      meta: { total: 45, page, page_size: 20 },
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
}

test("changes the page size and resets to the first page", async () => {
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: { "GET *": route, "PATCH *": route, "POST *": route },
  });

  await app.waitFor("text:待审店铺A");
  expect(app.texts()).not.toContain(pendingPage1[0].id);
  expect(app.texts()).toContain("共 45 条 · 第 1 / 3 页");

  await app.press("id:applications-page-size");
  await app.waitFor("text:50 条/页");
  await app.press("text:50 条/页");
  await app.waitFor("text:共 45 条 · 第 1 / 1 页");
  expect(app.texts()).toContain("50 条/页");
});

test("filters, pages and opens an application", async () => {
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: { "GET *": route, "PATCH *": route, "POST *": route },
  });

  await app.waitFor("text:待审店铺A");
  expect(app.texts()).toContain("45");

  await app.press("id:status-tab-approved");
  await app.waitFor("text:已通过店铺");

  await app.press("id:status-tab-pending");
  await app.waitFor("text:待审店铺A");

  await app.press("text:下一页");
  await app.waitFor("text:待审店铺C");
  expect(app.texts()).toContain("共 45 条 · 第 2 / 3 页");

  await app.press("text:待审店铺C");
  await app.waitFor("text:申请信息");
  expect(app.texts()).toContain("待审店铺C");
});
