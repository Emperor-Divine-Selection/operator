export interface Meta {
  total?: number;
  page?: number;
  page_size?: number;
}

export interface ApiEnvelope<T> {
  code: number;
  message: string;
  data: T | null;
  meta: Meta;
  trace_id: string;
}

export interface OperatorMe {
  id: string;
  username: string;
  email: string;
  role: "operator";
  permissions: string[];
}

export type ApplicationStatus = "pending" | "approved" | "rejected" | "unspecified";

export type ApplicationStatusFilter = "pending" | "approved" | "rejected" | "";

export interface MerchantApplication {
  id: string;
  shop_name: string;
  username: string;
  email: string;
  status: ApplicationStatus;
  review_note: string;
  created_at: string;
  reviewed_at: string;
}

export interface ApplicationList {
  items: MerchantApplication[];
  meta: Meta;
}

export interface ApproveResult {
  merchant_id: string;
}

export interface ListApplicationsQuery {
  status?: ApplicationStatusFilter;
  page?: number;
  page_size?: number;
}

export interface UnactivatedMerchant {
  id: string;
  shop_name: string;
  username: string;
  email: string;
  created_at: string;
}

export interface UnactivatedMerchantList {
  items: UnactivatedMerchant[];
  meta: Meta;
}

export interface ListUnactivatedMerchantsQuery {
  page?: number;
  page_size?: number;
}
