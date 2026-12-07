import { Image, Text, View } from "nsh";

import type {
  OperatorProductDetail,
  ProductSku,
} from "../../api/types";
import { formatDateTime, formatPrice } from "../../utils/format";
import { EntityAvatar } from "../EntityAvatar";
import { DefinitionRow, DetailField } from "../forms/FormBits";
import { StatusPill, type StatusTone } from "../StatusPill";

const SKU_STATUS_META: Record<
  ProductSku["status"],
  { label: string; tone: StatusTone }
> = {
  on_sale: { label: "在售", tone: "success" },
  off_shelf: { label: "已下架", tone: "warning" },
};

function SectionTitle(props: { title: string; hint?: string }) {
  return (
    <View class="flex-row items-baseline justify-between gap-3">
      <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {props.title}
      </Text>
      {props.hint ? (
        <Text class="text-[10px] text-muted-foreground/70">
          {props.hint}
        </Text>
      ) : null}
    </View>
  );
}

export function ProductDetailBody(props: { detail: OperatorProductDetail }) {
  const detail = props.detail;

  const images = [...detail.images].sort(
    (left, right) =>
      Number(right.is_cover) - Number(left.is_cover) ||
      left.sort_order - right.sort_order,
  );

  return (
    <View class="gap-4 p-6">
      {detail.forced_off_shelf ? (
        <View class="gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4">
          <View class="flex-row items-center gap-2">
            <StatusPill tone="danger" label="强制下架" />
            <Text class="text-sm font-medium text-foreground">
              该商品由运营强制下架
            </Text>
          </View>
          <View class="gap-3">
            <DetailField
              label="下架原因"
              value={detail.forced_off_shelf_reason}
            />
            <View class="flex-row gap-8">
              <DetailField
                label="操作时间"
                value={formatDateTime(detail.forced_off_shelf_at)}
              />
              <DetailField
                label="操作人 ID"
                value={detail.forced_off_shelf_by}
                mono
              />
            </View>
          </View>
        </View>
      ) : null}

      <View class="rounded-xl border border-border bg-background/40 p-5">
        <SectionTitle title="店铺" />
        <View class="mt-3 flex-row items-center gap-3">
          <EntityAvatar
            name={detail.shop_name}
            url={detail.shop_logo_url}
            class="h-10 w-10"
            fallbackClass="text-sm"
          />
          <View class="min-w-0 flex-1 gap-1">
            <Text class="text-sm font-medium text-foreground">
              {detail.shop_name || "店铺信息暂缺"}
            </Text>
            <Text class="text-xs leading-5 text-muted-foreground">
              {detail.shop_description || "暂无店铺简介"}
            </Text>
          </View>
        </View>
      </View>

      <View class="rounded-xl border border-border bg-background/40 p-5">
        <SectionTitle
          title="基本信息"
          hint={detail.archived ? "商品已归档" : undefined}
        />
        <View class="mt-3 flex-row items-stretch gap-5">
          <View class="flex-1 gap-3">
            <DetailField label="类目" value={detail.category.name} />
            <DetailField
              label="品牌"
              value={detail.brand?.name ?? ""}
            />
            <DetailField
              label="商品 ID"
              value={detail.id}
              mono
            />
          </View>

          <View class="w-px bg-border" />

          <View class="flex-1 gap-3">
            <DetailField
              label="创建时间"
              value={formatDateTime(detail.created_at)}
            />
            <DetailField
              label="更新时间"
              value={formatDateTime(detail.updated_at)}
            />
            <DetailField
              label="图片 / SKU"
              value={`${detail.images.length} 张 / ${detail.skus.length} 个`}
            />
          </View>
        </View>
      </View>

      <View class="rounded-xl border border-border bg-background/40 p-5">
        <SectionTitle title="商品图片" hint={`${images.length} 张`} />
        {images.length === 0 ? (
          <Text class="mt-3 text-xs text-muted-foreground">
            该商品还没有上传图片
          </Text>
        ) : (
          <View class="mt-3 flex-row flex-wrap gap-2">
            {images.map((image) => (
              <View class="relative h-24 w-24 overflow-hidden rounded-lg border border-border bg-muted">
                <Image
                  src={image.image_url}
                  class="h-full w-full object-cover"
                />
                {image.is_cover ? (
                  <View class="absolute left-1 top-1 rounded bg-black/60 px-1.5 py-0.5">
                    <Text class="text-[9px] text-white">封面</Text>
                  </View>
                ) : null}
              </View>
            ))}
          </View>
        )}
      </View>

      <View class="rounded-xl border border-border bg-background/40 p-5">
        <SectionTitle title="SKU" hint={`${detail.skus.length} 个`} />
        {detail.skus.length === 0 ? (
          <Text class="mt-3 text-xs text-muted-foreground">
            该商品还没有 SKU
          </Text>
        ) : (
          <View class="mt-3 gap-2">
            {detail.skus.map((sku) => {
              const meta = SKU_STATUS_META[sku.status];

              return (
                <View class="flex-row items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2.5">
                  <View class="min-w-0 flex-1 gap-1.5">
                    <View class="flex-row flex-wrap items-center gap-1.5">
                      {sku.spec_values.length === 0 ? (
                        <Text class="text-xs text-muted-foreground">
                          默认规格
                        </Text>
                      ) : (
                        sku.spec_values.map((spec) => (
                          <View class="rounded border border-border bg-muted/40 px-2 py-0.5">
                            <Text class="text-[11px] text-foreground">
                              {spec.group_name} · {spec.value}
                            </Text>
                          </View>
                        ))
                      )}
                    </View>
                    <Text class="font-mono text-[10px] text-muted-foreground">
                      {sku.sku_code}
                    </Text>
                  </View>

                  <View class="flex-row shrink-0 items-center gap-3">
                    <View class="items-end gap-0.5">
                      <Text class="text-sm font-medium text-foreground">
                        {formatPrice(sku.price_cents)}
                      </Text>
                      {sku.original_price_cents !== null &&
                      sku.original_price_cents > sku.price_cents ? (
                        <Text class="text-[10px] text-muted-foreground line-through">
                          {formatPrice(sku.original_price_cents)}
                        </Text>
                      ) : null}
                    </View>
                    <StatusPill tone={meta.tone} label={meta.label} />
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>

      <View class="rounded-xl border border-border bg-background/40 p-5">
        <SectionTitle title="商品参数" hint={`${detail.attributes.length} 项`} />
        {detail.attributes.length === 0 ? (
          <Text class="mt-3 text-xs text-muted-foreground">
            该商品没有填写参数
          </Text>
        ) : (
          <View class="mt-3 gap-2.5">
            {detail.attributes.map((attribute) => (
              <DefinitionRow
                label={attribute.name}
                value={attribute.value}
              />
            ))}
          </View>
        )}
      </View>

      <View class="rounded-xl border border-border bg-background/40 p-5">
        <SectionTitle title="商品描述" />
        <Text class="mt-3 text-sm leading-6 text-foreground">
          {detail.description || "暂无商品描述"}
        </Text>
      </View>
    </View>
  );
}
