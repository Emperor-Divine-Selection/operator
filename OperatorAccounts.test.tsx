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
  role("role-auditor", "auditor-code", "审计组"),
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
      if (method === "PATCH") {
        const id = url.split("/").pop() ?? "";
        const body = JSON.parse(request.body ?? "{}") as {
          role_id: string;
        };
        const item = accounts.find((entry) => entry.id === id);
        const nextRole = roles.find((entry) => entry.id === body.role_id);
        if (item && nextRole) {
          item.role_id = nextRole.id;
          item.role_code = nextRole.code;
          item.role_name = nextRole.name;
        }
        return response({
          code: 0,
          message: "ok",
          data: item,
          meta: {},
          trace_id: "",
        });
      }

      if (method === "POST" && url.endsWith("/disable")) {
        const id = url.split("/").slice(-2)[0] ?? "";
        const item = accounts.find((entry) => entry.id === id);
        if (item) {
          item.status = "disabled";
        }
        return response({
          code: 0,
          message: "ok",
          data: item,
          meta: {},
          trace_id: "",
        });
      }

      if (method === "POST" && url.endsWith("/enable")) {
        const id = url.split("/").slice(-2)[0] ?? "";
        const item = accounts.find((entry) => entry.id === id);
        if (item) {
          item.status = "active";
        }
        return response({
          code: 0,
          message: "ok",
          data: item,
          meta: {},
          trace_id: "",
        });
      }

      if (method === "POST" && url.endsWith("/reset-password")) {
        const id = url.split("/").slice(-2)[0] ?? "";
        const item = accounts.find((entry) => entry.id === id);
        if (item) {
          item.must_change_password = true;
        }
        return response({
          code: 0,
          message: "ok",
          data: null,
          meta: {},
          trace_id: "",
        });
      }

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
  expect(app.shows("id:account-disable")).toBe(true);
  expect(app.shows("id:account-reset")).toBe(true);

  await app.press("id:account-detail-close");
  await app.waitFor("text:运营账号详情", { state: "gone" });

  await app.press("text:root");
  await app.waitFor("text:运营账号详情");
  expect(app.texts()).toContain(
    "超级管理员账号只读，不能停用、换角色或重置密码。",
  );
  expect(app.shows("id:account-disable")).toBe(false);
  expect(app.shows("id:account-reset")).toBe(false);
  expect(app.shows("id:account-change-role")).toBe(false);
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

test("changes role, toggles status and resets the password", async () => {
  const accounts = initial.map((item) => ({ ...item }));
  const app = await openAccounts(root, accounts);

  await app.press("text:reviewer1");
  await app.waitFor("text:运营账号详情");

  await app.press("id:account-change-role");
  await app.waitFor("text:更换角色组");
  await app.press("id:account-role-select");
  await app.press("text:审计组");
  await app.press("id:account-action-confirm");
  await app.waitFor("text:角色组已更换");
  await app.waitFor("text:审计组");

  await app.press("id:account-disable");
  await app.waitFor(
    "text:停用后该账号会立即退出所有登录，无法再登录。",
  );
  await app.press("id:account-action-confirm");
  await app.waitFor("text:账号已停用");
  await app.waitFor("id:account-enable");

  await app.press("id:account-enable");
  await app.waitFor("text:启用后该账号可以重新登录。");
  await app.press("id:account-action-confirm");
  await app.waitFor("text:账号已启用");
  await app.waitFor("id:account-disable");

  await app.press("id:account-reset");
  await app.waitFor(
    "text:重置后会踢掉该账号所有登录，并要求下次登录修改密码。",
  );
  await app.type("id:account-reset-password", "newpass1234");
  await app.type("id:account-reset-confirm", "different1234");
  await app.press("id:account-action-confirm");
  await app.waitFor("text:两次输入的密码不一致");

  await app.clear("id:account-reset-confirm");
  await app.type("id:account-reset-confirm", "newpass1234");
  await app.press("id:account-action-confirm");
  await app.waitFor("text:密码已重置");
  expect(app.texts()).toContain("待修改（下次登录会要求改密）");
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
