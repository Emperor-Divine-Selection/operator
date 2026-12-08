import {
  expect,
  open,
  test,
  type StubRequest,
  type StubResponse,
} from "nsh/test";

import type { AuditLog, CatalogAuditLog } from "./src/api/types";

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

const actorId = "01b00000-0000-7000-8000-000000000001";

const identityLogs: AuditLog[] = [
  {
    id: "audit-role",
    scope: "operator",
    shop_id: "",
    actor_id: actorId,
    action: "operator.role.created",
    target_type: "operator_role",
    target_id: "01b00000-0000-7000-8000-000000000002",
    detail: {
      name: "内容审核",
      permissions: ["category.view"],
    },
    ip: "127.0.0.1",
    user_agent: "Mozilla/5.0 Test",
    created_at: "2026-12-07T10:00:00+00:00",
  },
  {
    id: "audit-shop",
    scope: "operator",
    shop_id: "01b00000-0000-7000-8000-000000000003",
    actor_id: actorId,
    action: "operator.shop.frozen",
    target_type: "shop",
    target_id: "01b00000-0000-7000-8000-000000000003",
    detail: {
      reason: "违规经营",
    },
    ip: "10.0.0.8",
    user_agent: "Mozilla/5.0 Test",
    created_at: "2026-12-07T11:00:00+00:00",
  },
];

const catalogLogs: CatalogAuditLog[] = [
  {
    id: "audit-category",
    actor_id: actorId,
    action: "operator.category.created",
    target_type: "category",
    target_id: "01b00000-0000-7000-8000-000000000004",
    detail: {
      name: "茶具",
      sort_order: 1,
    },
    ip: "127.0.0.1",
    user_agent: "Mozilla/5.0 Test",
    created_at: "2026-12-07T12:00:00+00:00",
  },
];

function response(body: unknown): StubResponse {
  return { status: 200, body };
}

function queryValue(url: string, key: string): string {
  const match = url.match(new RegExp(`[?&]${key}=([^&]*)`));
  return match ? decodeURIComponent(match[1] ?? "") : "";
}

function pageSlice<T>(items: T[], url: string): T[] {
  const page = Number(queryValue(url, "page") || 1);
  const size = Number(queryValue(url, "page_size") || 20);
  return items.slice((page - 1) * size, page * size);
}

function filterIdentity(items: AuditLog[], url: string): AuditLog[] {
  const action = queryValue(url, "action");
  const actor = queryValue(url, "actor_id");
  const targetType = queryValue(url, "target_type");
  const targetId = queryValue(url, "target_id");
  const shopId = queryValue(url, "shop_id");

  return items.filter(
    (item) =>
      (!action || item.action === action) &&
      (!actor || item.actor_id === actor) &&
      (!targetType || item.target_type === targetType) &&
      (!targetId || item.target_id === targetId) &&
      (!shopId || item.shop_id === shopId),
  );
}

function filterCatalog(
  items: CatalogAuditLog[],
  url: string,
): CatalogAuditLog[] {
  const action = queryValue(url, "action");
  const actor = queryValue(url, "actor_id");
  const targetType = queryValue(url, "target_type");
  const targetId = queryValue(url, "target_id");

  return items.filter(
    (item) =>
      (!action || item.action === action) &&
      (!actor || item.actor_id === actor) &&
      (!targetType || item.target_type === targetType) &&
      (!targetId || item.target_id === targetId),
  );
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

    if (url.includes("/operator/merchant-applications")) {
      return response({
        code: 0,
        message: "ok",
        data: [],
        meta: { total: 0, page: 1, page_size: 20 },
        trace_id: "",
      });
    }

    if (url.includes("/operator/catalog-audit-logs")) {
      const matched = filterCatalog(catalogLogs, url);
      return response({
        code: 0,
        message: "ok",
        data: pageSlice(matched, url),
        meta: {
          total: matched.length,
          page: Number(queryValue(url, "page") || 1),
          page_size: 20,
        },
        trace_id: "",
      });
    }

    if (url.includes("/operator/audit-logs")) {
      const matched = filterIdentity(identityLogs, url);
      return response({
        code: 0,
        message: "ok",
        data: pageSlice(matched, url),
        meta: {
          total: matched.length,
          page: Number(queryValue(url, "page") || 1),
          page_size: 20,
        },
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

async function openAudit(user: typeof root) {
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": routeFor(user),
      "POST *": routeFor(user),
      "PATCH *": routeFor(user),
      "DELETE *": routeFor(user),
    },
  });

  await app.waitFor("text:审计日志");
  await app.press("text:审计日志");
  await app.waitFor("text:创建角色组");
  return app;
}

test("lists identity and content audit logs", async () => {
  const app = await openAudit(root);

  expect(app.texts()).toContain("创建角色组");
  expect(app.texts()).not.toContain("operator.role.created");
  expect(app.texts()).toContain("角色组 · 内容审核");
  expect(app.texts()).toContain("127.0.0.1");
  expect(app.texts()).not.toContain(actorId);

  await app.press("text:创建角色组");
  await app.waitFor("text:审计详情");
  expect(app.texts()).toContain("运营账号");
  expect(app.texts()).toContain("内容审核");
  expect(app.texts()).toContain("权限");
  await app.press("id:audit-detail-technical");
  await app.waitFor("text:操作码");
  expect(app.texts()).toContain(actorId);
  expect(app.texts()).toContain("operator.role.created");

  await app.press("id:audit-detail-close");
  await app.waitFor("text:审计详情", { state: "gone" });

  await app.press("id:audit-tab-catalog");
  await app.waitFor("text:创建类目");
  expect(app.shows("id:audit-filter-shop")).toBe(false);

  await app.press("text:创建类目");
  await app.waitFor("text:审计详情");
  expect(app.texts()).toContain("茶具");
});

test("filters audit logs by action", async () => {
  const app = await openAudit(root);

  expect(app.texts()).toContain("全部时间");

  await app.press("id:audit-filter-action");
  await app.press("text:冻结店铺 >> nth=1");
  await app.press("id:audit-filter-apply");
  await app.waitFor("text:创建角色组", { state: "gone" });
  expect(app.shows("text:创建角色组")).toBe(false);

  await app.press("id:audit-filter-reset");
  await app.waitFor("text:创建角色组");
});

test("hides audit logs without permission", async () => {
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
  expect(app.shows("text:审计")).toBe(false);
  expect(app.shows("text:审计日志")).toBe(false);
});

test("selects and clears a date range preset", async () => {
  const app = await openAudit(root);

  await app.press("id:audit-filter-date");
  await app.press("text:最近 7 天");
  await app.waitFor("text:全部时间", { state: "gone" });
  expect(
    app.texts().some((text) => text.includes(" – ")),
  ).toBe(true);

  await app.press("id:audit-filter-reset");
  await app.waitFor("text:全部时间");
});
