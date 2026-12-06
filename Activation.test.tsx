import {
  expect,
  open,
  test,
  type StubRequest,
  type StubResponse,
} from "nsh/test";

const user = {
  id: "01a22148-ac24-72cf-baf0-c1c39b52668a",
  username: "root",
  email: "root@example.com",
  role: "operator",
  permissions: ["*"],
};

const merchant = {
  id: "01a22148-ac24-72cf-baf0-c1c39b52668b",
  shop_name: "云端书房",
  username: "cloudbook",
  email: "cloud@example.com",
  created_at: "2026-11-28T08:32:20.516507+00:00",
};

function response(body: unknown): StubResponse {
  return { status: 200, body };
}

function route(request: StubRequest): StubResponse {
  const url = request.url;

  if (url.includes("/operator/auth/me")) {
    return response({ code: 0, message: "ok", data: user, meta: {}, trace_id: "" });
  }
  if (url.includes("/operator/merchants/unactivated")) {
    return response({
      code: 0,
      message: "ok",
      data: [merchant],
      meta: { total: 1, page: 1, page_size: 20 },
      trace_id: "",
    });
  }
  if (url.includes("/resend-invite")) {
    return response({
      code: 0,
      message: "ok",
      data: null,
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

  return response({ code: 0, message: "ok", data: null, meta: {}, trace_id: "" });
}

test("resends an activation invite", async () => {
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: { "GET *": route, "POST *": route },
  });

  await app.waitFor("text:入驻审核");
  await app.press("text:待激活商户");
  await app.waitFor("text:云端书房");
  expect(app.texts()).not.toContain(merchant.id);

  await app.press("id:resend-01a22148-ac24-72cf-baf0-c1c39b52668b");
  await app.waitFor("text:确认重发");
  await app.press("id:confirm-resend");

  await app.waitFor("text:邀请已重发");
  expect(app.texts()).toContain("邀请已重发");
});
