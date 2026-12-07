import {
  expect,
  open,
  test,
  type StubRequest,
  type StubResponse,
} from "nsh/test";

import type {
  OperatorAccount,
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

function role(
  id: string,
  code: string,
  name: string,
  isProtected = false,
): OperatorRole {
  return {
    id,
    code,
    name,
    is_protected: isProtected,
    permissions: isProtected ? ["*"] : ["category.view"],
    created_at: "2026-12-06T08:00:00+00:00",
    updated_at: "2026-12-06T09:00:00+00:00",
  };
}

const roles: OperatorRole[] = [
  role("role-super", "super_admin", "超级管理员", true),
  role("role-reviewer", "reviewer-code", "内容审核"),
];

const initial: OperatorAccount[] = [
  {
    id: "operator-root",
    username: "root",
    email: "root@example.com",
    role_id: "role-super",
    role_code: "super_admin",
    role_name: "超级管理员",
    status: "active",
    must_change_password: false,
    avatar_url: "",
    created_at: "2026-12-06T08:00:00+00:00",
    updated_at: "2026-12-06T09:00:00+00:00",
  },
  {
    id: "operator-reviewer",
    username: "reviewer1",
    email: "reviewer1@example.com",
    role_id: "role-reviewer",
    role_code: "reviewer-code",
    role_name: "内容审核",
    status: "active",
    must_change_password: true,
    avatar_url: "",
    created_at: "2026-12-06T08:00:00+00:00",
    updated_at: "2026-12-06T09:00:00+00:00",
  },
  {
    id: "operator-night",
    username: "nightowl",
    email: "night@example.com",
    role_id: "role-reviewer",
    role_code: "reviewer-code",
    role_name: "内容审核",
    status: "disabled",
    must_change_password: false,
    avatar_url: "",
    created_at: "2026-12-06T08:00:00+00:00",
    updated_at: "2026-12-06T09:00:00+00:00",
  },
];

function response(body: unknown): StubResponse {
  return { status: 200, body };
}

function pageParam(url: string): number {
  const match = url.match(/[?&]page=(\d+)/);
  return match ? Number(match[1]) : 1;
}

function routeFor(user: typeof root, accounts: OperatorAccount[]) {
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

    if (url.includes("/operator/roles")) {
      return response({
        code: 0,
        message: "ok",
        data: roles,
        meta: {},
        trace_id: "",
      });
    }

    if (url.includes("/operator/operators")) {
      if (method === "GET") {
        const page = pageParam(url);
        return response({
          code: 0,
          message: "ok",
          data: accounts.slice((page - 1) * 20, page * 20),
          meta: { total: accounts.length, page, page_size: 20 },
          trace_id: "",
        });
      }

      if (method === "POST" && url.endsWith("/operator/operators")) {
        const body = JSON.parse(request.body ?? "{}") as {
          username: string;
          email: string;
          role_id: string;
        };
        const created: OperatorAccount = {
          id: "operator-new",
          username: body.username,
          email: body.email,
          role_id: body.role_id,
          role_code: "reviewer-code",
          role_name: "内容审核",
          status: "active",
          must_change_password: true,
          avatar_url: "",
          created_at: "2026-12-07T08:00:00+00:00",
          updated_at: "2026-12-07T08:00:00+00:00",
        };
        accounts.push(created);
        return response({
          code: 0,
          message: "ok",
          data: created,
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

async function openAccounts(user: typeof root, accounts: OperatorAccount[]) {
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": routeFor(user, accounts),
      "POST *": routeFor(user, accounts),
      "PATCH *": routeFor(user, accounts),
      "DELETE *": routeFor(user, accounts),
    },
  });

  await app.waitFor("text:运营账号");
  await app.press("text:运营账号");
  await app.waitFor("text:reviewer1");
  return app;
}

test("lists accounts and opens account details", async () => {
  const accounts = initial.map((item) => ({ ...item }));
  const app = await openAccounts(root, accounts);

  expect(app.texts()).toContain("正常");
  expect(app.texts()).toContain("已停用");
  expect(app.texts()).toContain("待修改");
  expect(app.texts()).toContain("已设置");
  expect(app.texts()).not.toContain("operator-reviewer");

  await app.press("text:reviewer1");
  await app.waitFor("text:运营账号详情");
  expect(app.texts()).toContain("reviewer1@example.com");
  expect(app.texts()).toContain("待修改（下次登录会要求改密）");
  expect(app.texts()).toContain(
    "账号可以正常登录；首次登录会要求修改初始密码。",
  );

  await app.press("id:account-detail-close");
  await app.waitFor("text:运营账号详情", { state: "gone" });

  await app.press("text:root");
  await app.waitFor("text:运营账号详情");
  expect(app.texts()).toContain(
    "超级管理员账号只读，不能停用、换角色或重置密码。",
  );
});

test("creates an operator account with the default role", async () => {
  const accounts = initial.map((item) => ({ ...item }));
  const app = await openAccounts(root, accounts);

  await app.press("id:account-create");
  await app.waitFor("text:新建运营账号");
  await app.press("id:account-create-close");
  await app.waitFor("text:新建运营账号", { state: "gone" });
  await app.press("id:account-create");
  await app.waitFor("text:新建运营账号");

  await app.type("id:account-username", "newop");
  await app.type("id:account-email", "newop@example.com");
  await app.type("id:account-password", "pass1234");
  await app.type("id:account-confirm-password", "pass1234");
  await app.press("id:account-create-submit");

  await app.waitFor("text:运营账号已创建");
  await app.waitFor("text:newop");
  expect(app.texts()).toContain("内容审核");
});

test("validates the create account form", async () => {
  const accounts = initial.map((item) => ({ ...item }));
  const app = await openAccounts(root, accounts);

  await app.press("id:account-create");
  await app.waitFor("text:新建运营账号");
  await app.type("id:account-username", "ab");
  await app.type("id:account-email", "ab@example.com");
  await app.type("id:account-password", "pass1234");
  await app.type("id:account-confirm-password", "pass1234");
  await app.press("id:account-create-submit");

  await app.waitFor(
    "text:用户名需要 3–32 个字符，只能包含字母、数字和下划线",
  );
});

test("hides account management without permission", async () => {
  const accounts = initial.map((item) => ({ ...item }));
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": routeFor(viewer, accounts),
      "POST *": routeFor(viewer, accounts),
      "PATCH *": routeFor(viewer, accounts),
      "DELETE *": routeFor(viewer, accounts),
    },
  });

  await app.waitFor("text:入驻审核");
  expect(app.shows("text:平台管理")).toBe(false);
  expect(app.shows("text:运营账号")).toBe(false);
});
