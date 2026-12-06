import { Text, View } from "nsh";

import type { MerchantDetail } from "../../api/types";
import { formatDateTime } from "../../utils/format";
import { EntityAvatar } from "../EntityAvatar";
import { LifecycleBadge } from "../LifecycleBadge";
import { DetailField } from "../forms/FormBits";

export function MerchantDetailBody(props: { detail: MerchantDetail }) {
  const detail = props.detail;
  const displayName = detail.nickname || detail.username;

  return (
    <View class="gap-4 p-6">
      <View class="rounded-xl border border-border bg-background/40 p-5">
        <View class="flex-row items-stretch gap-5">
          <View class="flex-1 gap-3">
            <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              商户账号
            </Text>

            <View class="flex-row items-center gap-2.5">
              <EntityAvatar
                name={displayName}
                url={detail.avatar_url}
                circle
                class="h-10 w-10"
                fallbackClass="text-sm"
              />
              <View class="gap-0.5">
                <Text class="text-sm font-medium text-foreground">
                  {displayName}
                </Text>
                <Text class="text-[10px] text-muted-foreground">
                  {detail.role_name}
                </Text>
              </View>
            </View>

            <DetailField label="账号" value={detail.username} />
            <DetailField label="邮箱" value={detail.email} />
            <View class="items-start gap-1">
              <Text class="text-[10px] tracking-[0.08em] text-muted-foreground">
                账号状态
              </Text>
              <LifecycleBadge status={detail.status} />
            </View>
            <DetailField
              label="初始密码"
              value={
                detail.must_change_password
                  ? "待修改（首次登录会要求改密）"
                  : "已设置"
              }
            />
            <DetailField
              label="创建时间"
              value={formatDateTime(detail.created_at)}
              mono
            />
          </View>

          <View class="w-px bg-border" />

          <View class="flex-1 gap-3">
            <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              店铺信息
            </Text>
            <DetailField label="店铺名" value={detail.shop_name} />
            <DetailField
              label="店铺简介"
              value={detail.shop_description}
            />
            <DetailField
              label="店铺 ID"
              value={detail.shop_id}
              mono
            />
            <DetailField
              label="更新时间"
              value={formatDateTime(detail.updated_at)}
              mono
            />
          </View>
        </View>
      </View>

      <Text class="text-xs leading-5 text-muted-foreground">
        冻结只影响这一个商户账号，不会影响同店铺的其他账号。
      </Text>
    </View>
  );
}
