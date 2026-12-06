import { ApiError, API_PREFIX, request } from "./client";
import type {
  Brand,
  BrandLogo,
  CreateBrandInput,
  ListBrandsQuery,
  Meta,
  UpdateBrandInput,
} from "./types";

function buildListQuery(query: ListBrandsQuery): string {
  const parts: string[] = [];

  if (query.status) {
    parts.push(`status=${encodeURIComponent(query.status)}`);
  }
  if (query.page !== undefined) {
    parts.push(`page=${query.page}`);
  }
  if (query.page_size !== undefined) {
    parts.push(`page_size=${query.page_size}`);
  }

  return parts.length === 0 ? "" : `?${parts.join("&")}`;
}

export async function listBrands(
  query: ListBrandsQuery,
): Promise<{ items: Brand[]; meta: Meta }> {
  const envelope = await request<Brand[]>(
    `${API_PREFIX}/operator/brands${buildListQuery(query)}`,
  );

  return {
    items: envelope.data ?? [],
    meta: envelope.meta,
  };
}

export async function createBrand(
  input: CreateBrandInput,
): Promise<Brand> {
  const envelope = await request<Brand>(
    `${API_PREFIX}/operator/brands`,
    {
      method: "POST",
      body: {
        name: input.name,
        logo_key: input.logo_key ?? "",
        sort_order: input.sort_order ?? 0,
      },
    },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "创建成功但没有返回品牌");
  }
  return envelope.data;
}

export async function updateBrand(
  brandId: string,
  input: UpdateBrandInput,
): Promise<Brand> {
  const envelope = await request<Brand>(
    `${API_PREFIX}/operator/brands/${encodeURIComponent(brandId)}`,
    {
      method: "PATCH",
      body: input,
    },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "更新成功但没有返回品牌");
  }
  return envelope.data;
}

export async function deleteBrand(brandId: string): Promise<void> {
  await request<null>(
    `${API_PREFIX}/operator/brands/${encodeURIComponent(brandId)}`,
    { method: "DELETE" },
  );
}

export async function setBrandStatus(
  brandId: string,
  status: "active" | "disabled",
): Promise<Brand> {
  const envelope = await request<Brand>(
    `${API_PREFIX}/operator/brands/${encodeURIComponent(brandId)}/${
      status === "active" ? "enable" : "disable"
    }`,
    { method: "POST" },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "状态变更成功但没有返回品牌");
  }
  return envelope.data;
}

export async function uploadBrandLogo(file: File): Promise<BrandLogo> {
  const bytes = await file.arrayBuffer();

  const envelope = await request<BrandLogo>(
    `${API_PREFIX}/operator/brands/logo`,
    {
      method: "POST",
      rawBody: bytes,
      contentType: file.type || "application/octet-stream",
    },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "上传成功但没有返回 Logo");
  }
  return envelope.data;
}
