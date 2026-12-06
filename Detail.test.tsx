import {
  expect,
  open,
  test,
  type StubRequest,
  type StubResponse,
} from "nsh/test";

const reviewer = {
  id: "01a21383-b221-74ea-ac6a-02266970b2c7",
  username: "reviewer1",
  nickname: "审核小张",
  email: "reviewer1@example.com",
  role: "operator",
  permissions: ["merchant_application.list", "merchant_application.review"],
  avatar_url: "",
};

const viewer = {
  ...reviewer,
  permissions: ["merchant_application.list"],
};

const application = {
  id: "01a24010-0001-7000-8000-000000000001",
  shop_name: "星尘茶馆",
  username: "startea",
  email: "startea@example.com",
  status: "pending",
  review_note: "",
  created_at: "2026-12-04T07:04:31+00:00",
  reviewed_at: "",
};

function response(body: unknown): StubResponse {
  return { status: 200, body };
}

function routeFor(user: typeof reviewer) {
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

    if (url.includes("/approve")) {
      return response({
        code: 0,
        message: "ok",
        data: { merchant_id: "01a24030-0001-7000-8000-000000000001" },
        meta: {},
        trace_id: "",
      });
    }

    if (url.includes("/reject")) {
      return response({
        code: 0,
        message: "ok",
        data: null,
        meta: {},
        trace_id: "",
      });
    }

    if (/\/operator\/merchant-applications\/[^/?]+$/.test(url)) {
      return response({
        code: 0,
        message: "ok",
        data: application,
        meta: {},
        trace_id: "",
      });
    }

    if (url.includes("/operator/merchant-applications")) {
      return response({
        code: 0,
        message: "ok",
        data: [application],
        meta: { total: 1, page: 1, page_size: 20 },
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

async function openDetail(user: typeof reviewer) {
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": routeFor(user),
      "PATCH *": routeFor(user),
      "POST *": routeFor(user),
    },
  });

  await app.waitFor("text:星尘茶馆");
  await app.press("text:星尘茶馆");
  await app.waitFor("text:申请信息");

  const canReview =
    user.permissions.includes("*") ||
    user.permissions.includes("merchant_application.review");
  await app.waitFor(
    canReview ? "text:审核操作" : "text:当前账号没有审核权限",
  );

  return app;
}

test("hides review actions without permission", async () => {
  const app = await openDetail(viewer);

  expect(app.texts()).toContain("当前账号没有审核权限");
  expect(app.shows("id:approve-application")).toBe(false);
  expect(app.shows("id:reject-application")).toBe(false);
});

test("approves a pending application", async () => {
  const app = await openDetail(reviewer);

  await app.press("id:approve-application");
  await app.waitFor("text:确认通过");
  await app.press("id:confirm-approve");

  await app.waitFor("text:申请已通过");
  await app.waitFor("text:申请信息", { state: "gone" });
  expect(app.shows("text:申请信息")).toBe(false);
});

test("requires a reason before rejecting an application", async () => {
  const app = await openDetail(reviewer);

  await app.press("id:reject-application");
  await app.waitFor("text:拒绝申请");

  await app.press("id:confirm-reject");
  await app.waitFor("text:请填写拒绝原因");

  await app.type("id:reject-note", "资料不完整");
  await app.press("id:confirm-reject");
  await app.waitFor("text:申请已拒绝");
  await app.waitFor("text:申请信息", { state: "gone" });
  expect(app.shows("text:申请信息")).toBe(false);
});

test("closes the application detail", async () => {
  const app = await openDetail(reviewer);

  await app.press("id:close-application-detail");
  await app.waitFor("text:申请信息", { state: "gone" });
  expect(app.shows("text:申请信息")).toBe(false);
});
