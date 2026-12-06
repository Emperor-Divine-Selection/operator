import { API_PREFIX, request } from "./client";
import type { SpecGroup } from "./types";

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
