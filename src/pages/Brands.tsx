import {
  computed,
  effect,
  resource,
  signal,
  View,
} from "nsh";

import { ApiError } from "../api/client";
import {
  createBrand,
  deleteBrand,
  listBrands,
  setBrandStatus,
  updateBrand,
  uploadBrandLogo,
} from "../api/brands";
import type { Brand, BrandStatusFilter } from "../api/types";
import { BrandDetailDialog } from "../components/catalog/BrandDetailDialog";
import { BrandEmpty } from "../components/catalog/BrandEmpty";
import { BrandHeader } from "../components/catalog/BrandHeader";
import {
  BrandDialog,
  type BrandDialogMode,
  type BrandDialogSubmit,
} from "../components/catalog/BrandDialog";
import { BrandTable } from "../components/catalog/BrandTable";
import { FilterTabs } from "../components/list/FilterTabs";
import { ListError } from "../components/list/ListError";
import {
  TableSkeleton,
  type SkeletonColumn,
} from "../components/list/TableSkeleton";
import { TablePagination } from "../components/TablePagination";
import { auth } from "../stores/auth";
import { toast } from "../stores/toast";
import { apiErrorMessage } from "../utils/api-error";

const DEFAULT_PAGE_SIZE = 20;

const STATUS_TABS: { value: BrandStatusFilter; label: string }[] = [
  { value: "", label: "全部" },
  { value: "active", label: "启用" },
  { value: "disabled", label: "停用" },
];

const SKELETON_COLUMNS: SkeletonColumn[] = [
  { label: "品牌", widthClass: "flex-[2]", lines: 2 },
  { label: "状态", widthClass: "w-20", kind: "badge" },
  { label: "排序", widthClass: "w-16" },
  { label: "商品", widthClass: "w-16" },
  { label: "更新时间", widthClass: "w-40" },
];

export function Brands() {
  const status = signal<BrandStatusFilter>("");
  const page = signal(1);
  const pageSize = signal(DEFAULT_PAGE_SIZE);
  const selectedId = signal<string | null>(null);
  const modal = signal<BrandDialogMode | null>(null);
  const statusBusy = signal(false);

  const brands = resource(
    () => ({
      status: status(),
      page: page(),
      pageSize: pageSize(),
    }),
    ({ status, page, pageSize }) =>
      listBrands({ status, page, page_size: pageSize }),
  );

  const total = computed(() => brands()?.meta.total ?? 0);
  const pageCount = computed(() =>
    Math.max(1, Math.ceil(total() / pageSize())),
  );
  const initialLoading = computed(
    () => brands.loading() && brands() === undefined,
  );
  const selected = computed(
    () => brands()?.items.find((item) => item.id === selectedId()) ?? null,
  );

  effect(() => {
    const failure = brands.error();
    if (failure instanceof ApiError && failure.code === 1002) {
      auth.refresh();
    }
  });

  function selectStatus(value: BrandStatusFilter) {
    if (status() === value) {
      return;
    }
    status.set(value);
    page.set(1);
  }

  function goToPage(next: number) {
    const target = Math.min(Math.max(1, next), pageCount());
    if (target !== page()) {
      page.set(target);
    }
  }

  function changePageSize(next: number) {
    if (next === pageSize()) {
      return;
    }
    pageSize.set(next);
    page.set(1);
  }

  function refresh() {
    brands.refetch();
  }

  async function handleSubmit(input: BrandDialogSubmit) {
    if (input.mode === "create") {
      const created = await createBrand({
        name: input.name,
        logo_key: input.logoKey,
        sort_order: input.sortOrder,
      });
      toast.success("品牌已创建");
      modal.set(null);
      selectedId.set(created.id);
      refresh();
      return;
    }

    const id = input.brandId;
    if (id === null) {
      return;
    }

    if (input.mode === "edit") {
      await updateBrand(id, {
        name: input.name,
        sort_order: input.sortOrder,
        ...(input.logoKey !== undefined
          ? { logo_key: input.logoKey }
          : {}),
      });
      toast.success("品牌已更新");
      modal.set(null);
      refresh();
      return;
    }

    await deleteBrand(id);
    toast.success("品牌已删除");
    modal.set(null);
    selectedId.set(null);
    refresh();
  }

  async function toggleStatus() {
    const brand = selected();
    if (brand === null || statusBusy()) {
      return;
    }

    statusBusy.set(true);
    try {
      const next = brand.status === "active" ? "disabled" : "active";
      await setBrandStatus(brand.id, next);
      toast.success(next === "active" ? "品牌已启用" : "品牌已停用");
      refresh();
    } catch (failure) {
      toast.error(apiErrorMessage(failure, "状态变更失败"));
      if (failure instanceof ApiError && failure.code === 1002) {
        auth.refresh();
      }
    } finally {
      statusBusy.set(false);
    }
  }

  return (
    <View class="relative w-full flex-1 gap-4 bg-background p-6">
      <BrandHeader
        total={total}
        loading={() => brands.loading() && brands() !== undefined}
        initialLoading={initialLoading}
        onRefresh={refresh}
        onCreate={() => modal.set("create")}
      />

      <FilterTabs
        tabs={() => STATUS_TABS}
        value={() => status()}
        onChange={selectStatus}
        testIDPrefix="brand-tab"
        accessibilityLabel="品牌状态筛选"
      />

      {() => {
        if (initialLoading()) {
          return <TableSkeleton columns={SKELETON_COLUMNS} />;
        }

        const failure = brands.error();
        if (failure != null) {
          return (
            <ListError
              message={apiErrorMessage(
                failure,
                "加载失败，请稍后重试",
                { 1005: "没有管理品牌的权限" },
              )}
              onRetry={refresh}
            />
          );
        }

        const data = brands();
        if (!data || data.items.length === 0) {
          return (
            <BrandEmpty
              onRefresh={refresh}
              onCreate={() => modal.set("create")}
            />
          );
        }

        return (
          <BrandTable
            rows={data.items}
            onOpen={(id) => selectedId.set(id)}
          />
        );
      }}

      <TablePagination
        page={page}
        pageCount={pageCount}
        total={total}
        pageSize={pageSize}
        loading={initialLoading}
        loadingLabel="正在读取品牌…"
        unit="个"
        paginationLabel="品牌列表分页"
        pageSizeTestID="brands-page-size"
        onPageChange={goToPage}
        onPageSizeChange={changePageSize}
      />

      {() => {
        const brand = selected();
        if (brand === null || modal() !== null) {
          return null;
        }

        return (
          <BrandDetailDialog
            brand={brand}
            submitting={statusBusy()}
            onClose={() => selectedId.set(null)}
            onEdit={() => modal.set("edit")}
            onToggleStatus={toggleStatus}
            onDelete={() => modal.set("delete")}
          />
        );
      }}

      {() => {
        const mode = modal();
        if (mode === null) {
          return null;
        }

        return (
          <BrandDialog
            mode={mode}
            brand={selected()}
            onClose={() => modal.set(null)}
            onSubmit={handleSubmit}
            onUploadLogo={uploadBrandLogo}
          />
        );
      }}
    </View>
  );
}
