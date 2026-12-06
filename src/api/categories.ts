import { ApiError, API_PREFIX, request } from "./client";
import type {
  Category,
  CreateCategoryInput,
  ListCategoriesQuery,
  UpdateCategoryInput,
} from "./types";

function buildListQuery(query: ListCategoriesQuery): string {
  if (query.status) {
    return `?status=${encodeURIComponent(query.status)}`;
  }
  return "";
}

/**
 * 类目列表：扁平数组，前端自己组树。
 * 1005 / 5000 继续往上抛，由页面处理。
 */
export async function listCategories(
  query: ListCategoriesQuery = {},
): Promise<Category[]> {
  const envelope = await request<Category[]>(
    `${API_PREFIX}/operator/categories${buildListQuery(query)}`,
  );
  return envelope.data ?? [];
}

export async function createCategory(
  input: CreateCategoryInput,
): Promise<Category> {
  const envelope = await request<Category>(
    `${API_PREFIX}/operator/categories`,
    {
      method: "POST",
      body: {
        parent_id: input.parent_id ?? "",
        name: input.name,
        sort_order: input.sort_order ?? 0,
      },
    },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "创建成功但没有返回类目");
  }
  return envelope.data;
}

export async function updateCategory(
  categoryId: string,
  input: UpdateCategoryInput,
): Promise<Category> {
  const envelope = await request<Category>(
    `${API_PREFIX}/operator/categories/${encodeURIComponent(categoryId)}`,
    {
      method: "PATCH",
      body: input,
    },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "更新成功但没有返回类目");
  }
  return envelope.data;
}

export async function moveCategory(
  categoryId: string,
  parentId: string | null,
): Promise<Category> {
  const envelope = await request<Category>(
    `${API_PREFIX}/operator/categories/${encodeURIComponent(categoryId)}/move`,
    {
      method: "POST",
      body: { parent_id: parentId ?? "" },
    },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "移动成功但没有返回类目");
  }
  return envelope.data;
}

export async function deleteCategory(categoryId: string): Promise<void> {
  await request<null>(
    `${API_PREFIX}/operator/categories/${encodeURIComponent(categoryId)}`,
    { method: "DELETE" },
  );
}

export async function setCategoryStatus(
  categoryId: string,
  status: "active" | "disabled",
): Promise<Category> {
  const envelope = await request<Category>(
    `${API_PREFIX}/operator/categories/${encodeURIComponent(
      categoryId,
    )}/${status === "active" ? "enable" : "disable"}`,
    { method: "POST" },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "状态变更成功但没有返回类目");
  }
  return envelope.data;
}
