import { API_PREFIX, request } from "./client";
import type {
  AuditLog,
  AuditLogQuery,
  CatalogAuditLog,
  Meta,
} from "./types";

function buildQuery(query: AuditLogQuery, withShop: boolean): string {
  const parts: string[] = [];

  if (query.action) {
    parts.push(`action=${encodeURIComponent(query.action)}`);
  }
  if (query.actor_id) {
    parts.push(`actor_id=${encodeURIComponent(query.actor_id)}`);
  }
  if (withShop && query.shop_id) {
    parts.push(`shop_id=${encodeURIComponent(query.shop_id)}`);
  }
  if (query.target_type) {
    parts.push(`target_type=${encodeURIComponent(query.target_type)}`);
  }
  if (query.target_id) {
    parts.push(`target_id=${encodeURIComponent(query.target_id)}`);
  }
  if (query.from) {
    parts.push(`from=${encodeURIComponent(query.from)}`);
  }
  if (query.to) {
    parts.push(`to=${encodeURIComponent(query.to)}`);
  }
  if (query.page !== undefined) {
    parts.push(`page=${query.page}`);
  }
  if (query.page_size !== undefined) {
    parts.push(`page_size=${query.page_size}`);
  }

  return parts.length === 0 ? "" : `?${parts.join("&")}`;
}

export async function listAuditLogs(
  query: AuditLogQuery,
): Promise<{ items: AuditLog[]; meta: Meta }> {
  const envelope = await request<AuditLog[]>(
    `${API_PREFIX}/operator/audit-logs${buildQuery(query, true)}`,
  );

  return {
    items: envelope.data ?? [],
    meta: envelope.meta,
  };
}

export async function listCatalogAuditLogs(
  query: AuditLogQuery,
): Promise<{ items: CatalogAuditLog[]; meta: Meta }> {
  const envelope = await request<CatalogAuditLog[]>(
    `${API_PREFIX}/operator/catalog-audit-logs${buildQuery(query, false)}`,
  );

  return {
    items: envelope.data ?? [],
    meta: envelope.meta,
  };
}
