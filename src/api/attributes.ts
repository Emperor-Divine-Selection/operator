import { ApiError, API_PREFIX, request } from "./client";
import type {
  AttributeOption,
  CategoryAttribute,
  CreateAttributeInput,
  CreateAttributeOptionInput,
  UpdateAttributeInput,
  UpdateAttributeOptionInput,
} from "./types";

export async function listAttributes(
  categoryId: string,
): Promise<CategoryAttribute[]> {
  const envelope = await request<CategoryAttribute[]>(
    `${API_PREFIX}/operator/categories/${encodeURIComponent(
      categoryId,
    )}/attributes`,
  );

  return envelope.data ?? [];
}

export async function createAttribute(
  categoryId: string,
  input: CreateAttributeInput,
): Promise<CategoryAttribute> {
  const envelope = await request<CategoryAttribute>(
    `${API_PREFIX}/operator/categories/${encodeURIComponent(
      categoryId,
    )}/attributes`,
    {
      method: "POST",
      body: {
        name: input.name,
        input_type: input.input_type,
        is_required: input.is_required ?? false,
        sort_order: input.sort_order ?? 0,
      },
    },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "创建成功但没有返回类目参数");
  }
  return envelope.data;
}

export async function updateAttribute(
  attributeId: string,
  input: UpdateAttributeInput,
): Promise<CategoryAttribute> {
  const envelope = await request<CategoryAttribute>(
    `${API_PREFIX}/operator/attributes/${encodeURIComponent(attributeId)}`,
    {
      method: "PATCH",
      body: input,
    },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "更新成功但没有返回类目参数");
  }
  return envelope.data;
}

export async function deleteAttribute(attributeId: string): Promise<void> {
  await request<null>(
    `${API_PREFIX}/operator/attributes/${encodeURIComponent(attributeId)}`,
    { method: "DELETE" },
  );
}

export async function createAttributeOption(
  attributeId: string,
  input: CreateAttributeOptionInput,
): Promise<AttributeOption> {
  const envelope = await request<AttributeOption>(
    `${API_PREFIX}/operator/attributes/${encodeURIComponent(
      attributeId,
    )}/options`,
    {
      method: "POST",
      body: {
        value: input.value,
        sort_order: input.sort_order ?? 0,
      },
    },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "创建成功但没有返回参数选项");
  }
  return envelope.data;
}

export async function updateAttributeOption(
  optionId: string,
  input: UpdateAttributeOptionInput,
): Promise<AttributeOption> {
  const envelope = await request<AttributeOption>(
    `${API_PREFIX}/operator/attribute-options/${encodeURIComponent(optionId)}`,
    {
      method: "PATCH",
      body: input,
    },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "更新成功但没有返回参数选项");
  }
  return envelope.data;
}

export async function deleteAttributeOption(
  optionId: string,
): Promise<void> {
  await request<null>(
    `${API_PREFIX}/operator/attribute-options/${encodeURIComponent(optionId)}`,
    { method: "DELETE" },
  );
}
