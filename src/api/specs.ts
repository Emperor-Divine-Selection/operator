import { ApiError, API_PREFIX, request } from "./client";
import type {
  CreateSpecGroupInput,
  CreateSpecValueInput,
  SpecGroup,
  SpecValue,
  UpdateSpecGroupInput,
  UpdateSpecValueInput,
} from "./types";

function groupPath(groupId: string, suffix = ""): string {
  return `${API_PREFIX}/operator/spec-groups/${encodeURIComponent(groupId)}${suffix}`;
}

function valuePath(valueId: string): string {
  return `${API_PREFIX}/operator/spec-values/${encodeURIComponent(valueId)}`;
}

/**
 * 规格组列表，组里直接带规格值。
 * 没有分页；1005 / 5000 继续往上抛，由页面处理。
 */
export async function listSpecGroups(): Promise<SpecGroup[]> {
  const envelope = await request<SpecGroup[]>(
    `${API_PREFIX}/operator/spec-groups`,
  );
  return envelope.data ?? [];
}

export async function createSpecGroup(
  input: CreateSpecGroupInput,
): Promise<SpecGroup> {
  const envelope = await request<SpecGroup>(
    `${API_PREFIX}/operator/spec-groups`,
    { method: "POST", body: input },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "规格组创建成功但没有返回数据");
  }
  return envelope.data;
}

export async function updateSpecGroup(
  groupId: string,
  input: UpdateSpecGroupInput,
): Promise<SpecGroup> {
  const envelope = await request<SpecGroup>(groupPath(groupId), {
    method: "PATCH",
    body: input,
  });

  if (envelope.data === null) {
    throw new ApiError(5000, "规格组更新成功但没有返回数据");
  }
  return envelope.data;
}

export async function deleteSpecGroup(groupId: string): Promise<void> {
  await request<null>(groupPath(groupId), { method: "DELETE" });
}

export async function createSpecValue(
  groupId: string,
  input: CreateSpecValueInput,
): Promise<SpecValue> {
  const envelope = await request<SpecValue>(groupPath(groupId, "/values"), {
    method: "POST",
    body: input,
  });

  if (envelope.data === null) {
    throw new ApiError(5000, "规格值创建成功但没有返回数据");
  }
  return envelope.data;
}

export async function updateSpecValue(
  valueId: string,
  input: UpdateSpecValueInput,
): Promise<SpecValue> {
  const envelope = await request<SpecValue>(valuePath(valueId), {
    method: "PATCH",
    body: input,
  });

  if (envelope.data === null) {
    throw new ApiError(5000, "规格值更新成功但没有返回数据");
  }
  return envelope.data;
}

export async function deleteSpecValue(valueId: string): Promise<void> {
  await request<null>(valuePath(valueId), { method: "DELETE" });
}
