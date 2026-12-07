import {
  expect,
  open,
  test,
  type StubRequest,
  type StubResponse,
} from "nsh/test";

import type {
  Category,
  CategoryAttribute,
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
  username: "viewer1",
  nickname: "只读运营",
  permissions: ["category.view", "attribute.view"],
};

const outsider = {
  ...root,
  username: "reviewer1",
  nickname: "审核小张",
  permissions: ["merchant_application.list", "merchant_application.review"],
};

const categories: Category[] = [
  {
    id: "cat-root",
    parent_id: "",
    name: "服饰",
    sort_order: 1,
    status: "active",
    child_count: 1,
    product_count: 0,
    created_at: "2026-12-06T08:00:00+00:00",
    updated_at: "2026-12-06T09:00:00+00:00",
  },
  {
    id: "cat-tops",
    parent_id: "cat-root",
    name: "上装",
    sort_order: 1,
    status: "active",
    child_count: 1,
    product_count: 0,
    created_at: "2026-12-06T08:00:00+00:00",
    updated_at: "2026-12-06T09:00:00+00:00",
  },
  {
    id: "cat-shirt",
    parent_id: "cat-tops",
    name: "衬衫",
    sort_order: 1,
    status: "active",
    child_count: 0,
    product_count: 0,
    created_at: "2026-12-06T08:00:00+00:00",
    updated_at: "2026-12-06T09:00:00+00:00",
  },
];

function attribute(
  id: string,
  name: string,
  inputType: CategoryAttribute["input_type"],
  isRequired: boolean,
  sortOrder: number,
  options: CategoryAttribute["options"] = [],
): CategoryAttribute {
  return {
    id,
    category_id: "cat-shirt",
    name,
    input_type: inputType,
    is_required: isRequired,
    sort_order: sortOrder,
    options,
    created_at: "2026-12-06T08:00:00+00:00",
    updated_at: "2026-12-06T09:00:00+00:00",
  };
}

function option(
  id: string,
  value: string,
  sortOrder: number,
): CategoryAttribute["options"][number] {
  return {
    id,
    attribute_id: "attr-material",
    value,
    sort_order: sortOrder,
    created_at: "2026-12-06T08:00:00+00:00",
    updated_at: "2026-12-06T09:00:00+00:00",
  };
}

function fixtures() {
  const attributes: Record<string, CategoryAttribute[]> = {
    "cat-shirt": [
      attribute("attr-material", "材质", "select", true, 1, [
        option("option-cotton", "棉", 1),
        option("option-linen", "麻", 2),
      ]),
      attribute("attr-weight", "克重", "number", false, 2),
    ],
  };

  return JSON.parse(JSON.stringify(attributes)) as Record<
    string,
    CategoryAttribute[]
  >;
}

function response(body: unknown): StubResponse {
  return { status: 200, body };
}

function routeFor(
  user: typeof root,
  attributes: Record<string, CategoryAttribute[]>,
) {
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

    const categoryAttributes = url.match(
      /\/operator\/categories\/([^/?]+)\/attributes/,
    );
    if (categoryAttributes) {
      const categoryId = decodeURIComponent(categoryAttributes[1] ?? "");
      const items = (attributes[categoryId] ??= []);

      if (method === "GET") {
        return response({
          code: 0,
          message: "ok",
          data: items,
          meta: {},
          trace_id: "",
        });
      }

      if (method === "POST") {
        const body = JSON.parse(request.body ?? "{}") as {
          name: string;
          input_type: CategoryAttribute["input_type"];
          is_required?: boolean;
          sort_order?: number;
        };
        const created = attribute(
          "attr-new",
          body.name,
          body.input_type,
          body.is_required ?? false,
          body.sort_order ?? 0,
        );
        created.category_id = categoryId;
        items.push(created);
        return response({
          code: 0,
          message: "ok",
          data: created,
          meta: {},
          trace_id: "",
        });
      }
    }

    const attributeOptions = url.match(
      /\/operator\/attributes\/([^/?]+)\/options/,
    );
    if (attributeOptions && method === "POST") {
      const attributeId = decodeURIComponent(attributeOptions[1] ?? "");
      const body = JSON.parse(request.body ?? "{}") as {
        value: string;
        sort_order?: number;
      };
      const item = Object.values(attributes)
        .flat()
        .find((entry) => entry.id === attributeId);
      if (item) {
        item.options.push(option("option-new", body.value, body.sort_order ?? 0));
      }
      return response({
        code: 0,
        message: "ok",
        data: item?.options[item.options.length - 1] ?? null,
        meta: {},
        trace_id: "",
      });
    }

    const attributeIdMatch = url.match(
      /\/operator\/attributes\/([^/?]+)$/,
    );
    if (attributeIdMatch) {
      const attributeId = decodeURIComponent(attributeIdMatch[1] ?? "");
      const item = Object.values(attributes)
        .flat()
        .find((entry) => entry.id === attributeId);

      if (method === "PATCH") {
        const body = JSON.parse(request.body ?? "{}") as {
          name?: string;
          input_type?: CategoryAttribute["input_type"];
          is_required?: boolean;
          sort_order?: number;
        };
        if (item) {
          item.name = body.name ?? item.name;
          item.input_type = body.input_type ?? item.input_type;
          item.is_required = body.is_required ?? item.is_required;
          item.sort_order = body.sort_order ?? item.sort_order;
        }
        return response({
          code: 0,
          message: "ok",
          data: item,
          meta: {},
          trace_id: "",
        });
      }

      if (method === "DELETE") {
        if (attributeId === "attr-weight") {
          return response({
            code: 1006,
            message: "参数已被商品使用，不能删除",
            data: null,
            meta: {},
            trace_id: "",
          });
        }
        for (const key of Object.keys(attributes)) {
          attributes[key] = attributes[key].filter(
            (entry) => entry.id !== attributeId,
          );
        }
        return response({
          code: 0,
          message: "ok",
          data: null,
          meta: {},
          trace_id: "",
        });
      }
    }

    const optionIdMatch = url.match(
      /\/operator\/attribute-options\/([^/?]+)$/,
    );
    if (optionIdMatch) {
      const optionId = decodeURIComponent(optionIdMatch[1] ?? "");
      const item = Object.values(attributes)
        .flat()
        .flatMap((entry) => entry.options)
        .find((entry) => entry.id === optionId);

      if (method === "PATCH") {
        const body = JSON.parse(request.body ?? "{}") as {
          value?: string;
          sort_order?: number;
        };
        if (item) {
          item.value = body.value ?? item.value;
          item.sort_order = body.sort_order ?? item.sort_order;
        }
        return response({
          code: 0,
          message: "ok",
          data: item,
          meta: {},
          trace_id: "",
        });
      }

      if (method === "DELETE") {
        if (optionId === "option-linen") {
          return response({
            code: 1006,
            message: "参数选项已被商品使用，不能删除",
            data: null,
            meta: {},
            trace_id: "",
          });
        }
        for (const entry of Object.values(attributes).flat()) {
          entry.options = entry.options.filter(
            (option) => option.id !== optionId,
          );
        }
        return response({
          code: 0,
          message: "ok",
          data: null,
          meta: {},
          trace_id: "",
        });
      }
    }

    if (url.includes("/operator/categories")) {
      return response({
        code: 0,
        message: "ok",
        data: categories,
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
  };
}

async function openAttributes(user: typeof root) {
  const attributes = fixtures();
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": routeFor(user, attributes),
      "POST *": routeFor(user, attributes),
      "PATCH *": routeFor(user, attributes),
      "DELETE *": routeFor(user, attributes),
    },
  });

  await app.waitFor("text:类目参数");
  await app.press("text:类目参数");
  await app.waitFor("text:服饰");
  await app.press("id:attribute-category-cat-shirt");
  await app.waitFor("text:材质");
  return app;
}

test("lists attributes and options for a category", async () => {
  const app = await openAttributes(root);

  expect(app.texts()).toContain("材质");
  expect(app.texts()).toContain("克重");
  expect(app.texts()).toContain("单选");
  expect(app.texts()).toContain("必填");
  expect(app.texts()).toContain("棉");
  expect(app.texts()).toContain("麻");

  await app.press("id:attribute-category-cat-tops");
  await app.waitFor("text:这个类目还没有参数");
});

test("creates and edits an attribute", async () => {
  const app = await openAttributes(root);

  await app.press("id:attribute-create");
  await app.waitFor("text:新建类目参数");
  await app.type("id:attribute-name", "版型");
  await app.press("id:attribute-required");
  await app.type("id:attribute-sort", "3");
  await app.press("id:attribute-save-create");
  await app.waitFor("text:类目参数已创建");
  await app.waitFor("text:版型");

  await app.press("id:attribute-edit-attr-new");
  await app.waitFor("text:编辑类目参数");
  await app.clear("id:attribute-name");
  await app.type("id:attribute-name", "版型说明");
  await app.press("id:attribute-save-edit");
  await app.waitFor("text:类目参数已更新");
  await app.waitFor("text:版型说明");
});

test("creates options and shows delete guards", async () => {
  const app = await openAttributes(root);

  await app.press("id:attribute-option-create-attr-material");
  await app.waitFor("text:新建参数选项");
  await app.type("id:attribute-option-value", "羊毛");
  await app.press("id:attribute-option-save-create");
  await app.waitFor("text:参数选项已创建");
  await app.waitFor("text:羊毛");

  await app.press("id:attribute-delete-attr-weight");
  await app.waitFor("text:删除类目参数");
  await app.press("id:attribute-confirm-delete");
  await app.waitFor("text:参数已被商品使用，不能删除");

  await app.press("id:attribute-dialog-close");
  await app.waitFor("text:删除类目参数", { state: "gone" });

  await app.press("id:attribute-option-delete-option-linen");
  await app.waitFor("text:删除参数选项");
  await app.press("id:attribute-option-confirm-delete");
  await app.waitFor("text:参数选项已被商品使用，不能删除");
});

test("hides attribute actions without permission", async () => {
  const app = await openAttributes(viewer);

  expect(app.shows("id:attribute-create")).toBe(false);
  expect(app.shows("id:attribute-edit-attr-material")).toBe(false);
  expect(app.shows("id:attribute-delete-attr-weight")).toBe(false);
  expect(
    app.shows("id:attribute-option-create-attr-material"),
  ).toBe(false);
});

test("hides attribute management without permission", async () => {
  const attributes = fixtures();
  const app = await open("./App.tsx", {
    platform: "web",
    width: 1440,
    height: 900,
    network: {
      "GET *": routeFor(outsider, attributes),
      "POST *": routeFor(outsider, attributes),
      "PATCH *": routeFor(outsider, attributes),
      "DELETE *": routeFor(outsider, attributes),
    },
  });

  await app.waitFor("text:入驻审核");
  expect(app.shows("text:类目参数")).toBe(false);
});

