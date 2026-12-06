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

function route(request: StubRequest): StubResponse {
  const url = request.url;

  if (url.includes("/operator/auth/me") && request.method === "PATCH") {
    return response({
      code: 0,
      message: "ok",
      data: { nickname: "夜航员" },
      meta: {},
      trace_id: "",
    });
  }
  if (url.includes("/operator/auth/me")) {
    return response({
      code: 0,
      message: "ok",
      data: user,
      meta: {},
      trace_id: "",
    });
  }
  if (url.includes("/operator/auth/password")) {
    return response({
      code: 0,
      message: "ok",
      data: null,
      meta: {},
      trace_id: "",
    });
  }
  if (url.includes("/operator/auth/logout")) {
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
}

test("keeps the page after profile update and signs out after password change", async () => {
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": route,
      "PATCH *": route,
      "POST *": route,
    },
  });

  await app.waitFor("text:星尘茶馆");
  await app.press("text:星尘茶馆");
  await app.waitFor("text:申请信息");

  await app.press("id:close-application-detail");
  await app.waitFor("text:申请信息", { state: "gone" });

  await app.press("id:sidebar-account");
  await app.waitFor("text:管理账号资料与登录安全");

  expect(app.texts()).toContain("超级管理员（operator）");
  expect(app.texts()).toContain("全部权限");
  expect(app.texts()).toContain("01a21383-b221-74ea-ac6a-02266970b2c7");

  await app.clear("id:account-nickname");
  await app.type("id:account-nickname", "夜航员");
  await app.press("id:account-save-profile");
  await app.waitFor("text:昵称已更新");

  expect(app.texts()).toContain("个人中心");
  expect(app.texts()).toContain("基本资料");
  expect(app.texts()).toContain("夜航员");

  await app.press("text:安全设置");
  await app.waitFor("text:修改后会发生什么");

  await app.type("id:account-old-password", "pass1234");
  await app.type("id:account-new-password", "newpass1234");
  await app.type("id:account-confirm-password", "newpass1234");
  await app.press("id:account-save-password");

  await app.waitFor("text:进入终端");
  expect(app.texts()).toContain("ARCANA");
});

test("shows the account card in the sidebar and signs out from it", async () => {
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": route,
      "PATCH *": route,
      "POST *": route,
    },
  });

  await app.waitFor("text:星尘茶馆");
  expect(app.texts()).toContain("运营小张");
  expect(app.texts()).toContain("超级管理员");

  await app.press("id:sidebar-sign-out");
  await app.waitFor("text:进入终端");
  expect(app.texts()).toContain("ARCANA");
});
