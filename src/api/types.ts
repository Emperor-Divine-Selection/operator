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
  /** 展示名；空值回退到 username */
  nickname?: string | null;
  /** 头像 URL；空串表示没设置 */
  avatar_url?: string | null;
  /** 初始密码未改时，业务接口会返回 1008 */
  must_change_password: boolean;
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

export type MerchantRole = "owner" | "staff";

export type MerchantStatus = "active" | "frozen";

export type MerchantStatusFilter = "" | MerchantStatus;

export interface MerchantAccount {
  id: string;
  username: string;
  email: string;
  shop_id: string;
  shop_name: string;
  role: MerchantRole;
  status: MerchantStatus;
  created_at: string;
}

export interface MerchantList {
  items: MerchantAccount[];
  meta: Meta;
}

export interface ListMerchantsQuery {
  status?: MerchantStatusFilter;
  page?: number;
  page_size?: number;
}

export interface MerchantDetail {
  id: string;
  username: string;
  email: string;
  nickname: string;
  avatar_url: string;
  role_id: string;
  role_code: string;
  role_name: string;
  status: MerchantStatus;
  shop_id: string;
  shop_name: string;
  shop_logo_url: string;
  shop_description: string;
  must_change_password: boolean;
  created_at: string;
  updated_at: string;
}

export interface MerchantStatusReply {
  id: string;
  status: MerchantStatus;
}

export type CategoryStatus = "active" | "disabled";

export type CategoryStatusFilter = "" | CategoryStatus;

export interface Category {
  id: string;
  parent_id: string;
  name: string;
  sort_order: number;
  status: CategoryStatus;
  child_count: number;
  product_count: number;
  created_at: string;
  updated_at: string;
}

export interface ListCategoriesQuery {
  status?: CategoryStatusFilter;
}

export interface CreateCategoryInput {
  parent_id?: string | null;
  name: string;
  sort_order?: number;
}

export interface UpdateCategoryInput {
  name?: string;
  sort_order?: number;
}

export type ProductStatus = "draft" | "on_sale" | "off_shelf";

export type ProductStatusFilter = "" | ProductStatus;

export interface OperatorProduct {
  id: string;
  shop_id: string;
  shop_name: string;
  shop_logo_url: string;
  name: string;
  subtitle: string;
  status: ProductStatus;
  archived: boolean;
  forced_off_shelf: boolean;
  cover_image_url: string;
  min_price_cents: number;
  max_price_cents: number;
  sku_count: number;
  created_at: string;
  updated_at: string;
}

export interface ListOperatorProductsQuery {
  status?: ProductStatusFilter;
  shop_id?: string;
  archived?: boolean;
  page?: number;
  page_size?: number;
}

export interface ProductCategoryRef {
  id: string;
  name: string;
}

export interface ProductBrandRef {
  id: string;
  name: string;
}

export interface ProductDetailImage {
  image_key: string;
  image_url: string;
  sort_order: number;
  is_cover: boolean;
}

export interface ProductSpecValue {
  group_id: string;
  group_name: string;
  value_id: string;
  value: string;
}

export interface ProductSku {
  id: string;
  sku_code: string;
  spec_values: ProductSpecValue[];
  price_cents: number;
  original_price_cents: number | null;
  status: "on_sale" | "off_shelf";
}

export interface ProductAttributeValue {
  attribute_id: string;
  name: string;
  input_type: string;
  value: string;
}

/** 运营端商品详情：商家详情字段 + 店铺展示信息。 */
export interface OperatorProductDetail {
  id: string;
  shop_id: string;
  category: ProductCategoryRef;
  brand: ProductBrandRef | null;
  name: string;
  subtitle: string;
  description: string;
  status: ProductStatus;
  archived: boolean;
  forced_off_shelf: boolean;
  forced_off_shelf_reason: string;
  forced_off_shelf_at: string;
  forced_off_shelf_by: string;
  images: ProductDetailImage[];
  skus: ProductSku[];
  attributes: ProductAttributeValue[];
  created_at: string;
  updated_at: string;
  shop_name: string;
  shop_logo_url: string;
  shop_description: string;
}

export interface ProductModerationLog {
  id: string;
  product_id: string;
  shop_id: string;
  operator_id: string;
  action: string;
  reason: string;
  created_at: string;
}

export interface OperatorPermission {
  code: string;
  label: string;
  group_name: string;
  sort_order: number;
  assignable: boolean;
}

export interface OperatorRole {
  id: string;
  code: string;
  name: string;
  is_protected: boolean;
  permissions: string[];
  created_at: string;
  updated_at: string;
}

export interface CreateOperatorRoleInput {
  name: string;
  permissions: string[];
}

export interface UpdateOperatorRoleInput {
  name?: string;
  permissions?: string[];
}

export type OperatorAccountStatus = "active" | "disabled" | "pending";

export interface OperatorAccount {
  id: string;
  username: string;
  email: string;
  role_id: string;
  role_code: string;
  role_name: string;
  status: OperatorAccountStatus;
  must_change_password: boolean;
  avatar_url: string;
  created_at: string;
  updated_at: string;
}

export interface ListOperatorAccountsQuery {
  page?: number;
  page_size?: number;
}

export interface CreateOperatorAccountInput {
  username: string;
  email: string;
  password: string;
  role_id: string;
}

export interface AuditLog {
  id: string;
  scope: string;
  shop_id: string;
  actor_id: string;
  action: string;
  target_type: string;
  target_id: string;
  detail: Record<string, unknown>;
  ip: string;
  user_agent: string;
  created_at: string;
}

export interface CatalogAuditLog {
  id: string;
  actor_id: string;
  action: string;
  target_type: string;
  target_id: string;
  detail: Record<string, unknown>;
  ip: string;
  user_agent: string;
  created_at: string;
}

export type AuditTab = "identity" | "catalog";

export interface AuditLogQuery {
  action?: string;
  actor_id?: string;
  shop_id?: string;
  target_type?: string;
  target_id?: string;
  from?: string;
  to?: string;
  page?: number;
  page_size?: number;
}

export type AttributeInputType = "text" | "number" | "select";

export interface AttributeOption {
  id: string;
  attribute_id: string;
  value: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CategoryAttribute {
  id: string;
  category_id: string;
  name: string;
  input_type: AttributeInputType;
  is_required: boolean;
  sort_order: number;
  options: AttributeOption[];
  created_at: string;
  updated_at: string;
}

export interface CreateAttributeInput {
  name: string;
  input_type: AttributeInputType;
  is_required?: boolean;
  sort_order?: number;
}

export interface UpdateAttributeInput {
  name?: string;
  input_type?: AttributeInputType;
  is_required?: boolean;
  sort_order?: number;
}

export interface CreateAttributeOptionInput {
  value: string;
  sort_order?: number;
}

export interface UpdateAttributeOptionInput {
  value?: string;
  sort_order?: number;
}

export type ShopStatus = "active" | "frozen";

export type ShopStatusFilter = "" | ShopStatus;

export interface ShopSummary {
  id: string;
  name: string;
  status: ShopStatus;
  created_at: string;
  logo_url: string;
  description: string;
}

export interface ShopDetail extends ShopSummary {
  owner_username: string;
  owner_email: string;
  merchant_count: number;
}

export interface ListShopsQuery {
  status?: ShopStatusFilter;
  keyword?: string;
  page?: number;
  page_size?: number;
}

export type BrandStatus = "active" | "disabled";

export type BrandStatusFilter = "" | BrandStatus;

export interface Brand {
  id: string;
  name: string;
  logo_url: string;
  sort_order: number;
  status: BrandStatus;
  product_count: number;
  created_at: string;
  updated_at: string;
}

export interface BrandLogo {
  logo_key: string;
  logo_url: string;
}

export interface ListBrandsQuery {
  status?: BrandStatusFilter;
  page?: number;
  page_size?: number;
}

export interface CreateBrandInput {
  name: string;
  logo_key?: string;
  sort_order?: number;
}

export interface UpdateBrandInput {
  name?: string;
  logo_key?: string;
  sort_order?: number;
}

export interface SpecValue {
  id: string;
  group_id: string;
  value: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface SpecGroup {
  id: string;
  name: string;
  sort_order: number;
  values: SpecValue[];
  created_at: string;
  updated_at: string;
}

export interface CreateSpecGroupInput {
  name: string;
  sort_order: number;
}

export interface UpdateSpecGroupInput {
  name?: string;
  sort_order?: number;
}

export interface CreateSpecValueInput {
  value: string;
  sort_order: number;
}

export interface UpdateSpecValueInput {
  value?: string;
  sort_order?: number;
}
