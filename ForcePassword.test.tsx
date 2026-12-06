import {
  expect,
  open,
  test,
  type StubRequest,
  type StubResponse,
} from "nsh/test";

const user = {
  id: "01a21383-b221-74ea-ac6a-02266970b2c7",
  username: "newoperator",
  nickname: "",
  email: "newoperator@example.com",
  role: "operator",
  permissions: [],
  avatar_url: "",
  must_change_password: true,
};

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

  return response({
    code: 0,
    message: "ok",
    data: null,
    meta: {},
    trace_id: "",
  });
}

test("forces a new operator to change the initial password", async () => {
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: { "GET *": route, "POST *": route },
  });

  await app.waitFor("text:修改初始密码");
  expect(app.shows("text:商户入驻")).toBe(false);

  await app.type("id:force-password-old", "pass1234");
  await app.type("id:force-password-new", "newpass1234");
  await app.type("id:force-password-confirm", "newpass1234");
  await app.press("id:force-password-submit");

  await app.waitFor("text:密码已修改");
  await app.waitFor("text:进入终端");
});

test("shows a readable error when the new passwords do not match", async () => {
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: { "GET *": route, "POST *": route },
  });

  await app.waitFor("text:修改初始密码");
  await app.type("id:force-password-old", "pass1234");
  await app.type("id:force-password-new", "newpass1234");
  await app.type("id:force-password-confirm", "different1234");
  await app.press("id:force-password-submit");

  await app.waitFor("text:两次输入的新密码不一致");
  expect(app.shows("text:修改初始密码")).toBe(true);
});
