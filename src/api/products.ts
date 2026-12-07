import { ApiError, API_PREFIX, request } from "./client";
import type {
  ListOperatorProductsQuery,
  Meta,
  OperatorProduct,
  OperatorProductDetail,
  ProductModerationLog,
} from "./types";

function buildListQuery(query: ListOperatorProductsQuery): string {
  const parts: string[] = [];

  if (query.status) {
    parts.push(`status=${encodeURIComponent(query.status)}`);
  }
  if (query.shop_id) {
    parts.push(`shop_id=${encodeURIComponent(query.shop_id)}`);
  }
  if (query.archived) {
    parts.push("archived=true");
  }
  if (query.page !== undefined) {
    parts.push(`page=${query.page}`);
  }
  if (query.page_size !== undefined) {
    parts.push(`page_size=${query.page_size}`);
  }

  return parts.length === 0 ? "" : `?${parts.join("&")}`;
}

export async function listOperatorProducts(
  query: ListOperatorProductsQuery,
): Promise<{ items: OperatorProduct[]; meta: Meta }> {
  const envelope = await request<OperatorProduct[]>(
    `${API_PREFIX}/operator/products${buildListQuery(query)}`,
  );

  return {
    items: envelope.data ?? [],
    meta: envelope.meta,
  };
}

export async function getOperatorProduct(
  productId: string,
): Promise<OperatorProductDetail> {
  const envelope = await request<OperatorProductDetail>(
    `${API_PREFIX}/operator/products/${encodeURIComponent(productId)}`,
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "商品详情为空");
  }
  return envelope.data;
}

export async function forceOffShelfProduct(
  productId: string,
  reason: string,
): Promise<OperatorProductDetail> {
  const envelope = await request<OperatorProductDetail>(
    `${API_PREFIX}/operator/products/${encodeURIComponent(
      productId,
    )}/force-off-shelf`,
    {
      method: "POST",
      body: { reason },
    },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "强制下架成功但没有返回商品");
  }
  return envelope.data;
}

export async function allowPublishProduct(
  productId: string,
): Promise<OperatorProductDetail> {
  const envelope = await request<OperatorProductDetail>(
    `${API_PREFIX}/operator/products/${encodeURIComponent(
      productId,
    )}/allow-publish`,
    { method: "POST" },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "解除成功但没有返回商品");
  }
  return envelope.data;
}

export async function listProductModerationLogs(
  productId: string,
  query: { page?: number; page_size?: number } = {},
): Promise<{ items: ProductModerationLog[]; meta: Meta }> {
  const parts: string[] = [];

  if (query.page !== undefined) {
    parts.push(`page=${query.page}`);
  }
  if (query.page_size !== undefined) {
    parts.push(`page_size=${query.page_size}`);
  }

  const suffix = parts.length === 0 ? "" : `?${parts.join("&")}`;
  const envelope = await request<ProductModerationLog[]>(
    `${API_PREFIX}/operator/products/${encodeURIComponent(
      productId,
    )}/moderation-logs${suffix}`,
  );

  return {
    items: envelope.data ?? [],
    meta: envelope.meta,
  };
}
