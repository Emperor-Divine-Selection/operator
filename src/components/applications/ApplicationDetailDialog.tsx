import { Text, View } from "nsh";
import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { X } from "nsh-icon-tabler";

import type { MerchantApplication } from "../../api/types";
import { apiErrorMessage } from "../../utils/api-error";
import { formatDateTime } from "../../utils/format";
import { ContentDialog } from "../ContentDialog";
import { StatusBadge } from "../StatusBadge";
import { DetailField } from "../forms/FormBits";
import { ApplicationReviewPanel } from "./ApplicationReviewPanel";

export type ApplicationReviewAction = "approve" | "reject";

export function ApplicationDetailDialog(props: {
  application: () => MerchantApplication;
  loading: () => boolean;
  failure: () => unknown;
  pending: () => boolean;
  canReview: boolean;
  reviewing: () => ApplicationReviewAction | null;
  note: () => string;
  error: () => string | null;
  submitting: () => boolean;
  closing: () => boolean;
  onClose: () => void;
  onRetry: () => void;
  onOpenReview: (action: ApplicationReviewAction) => void;
  onCancelReview: () => void;
  onNoteChange: (value: string) => void;
  onSubmitReview: () => void;
}) {
  function footerStatus(): string {
    if (props.loading()) {
      return "正在读取最新状态…";
    }
    if (props.failure() !== undefined) {
      return "详情加载失败，请重试";
    }
    if (!props.pending()) {
      return "该申请已处理";
    }
    if (!props.canReview) {
      return "当前账号没有审核权限";
    }
    return "审核操作";
  }

  const initial =
    props.application().shop_name.trim().slice(0, 1) || "商";

  return (
    <ContentDialog
      open
      onOpenChange={(open) => {
        if (!open && !props.submitting() && !props.closing()) {
          props.onClose();
        }
      }}
      closeOnEscape={
        !props.submitting() &&
        !props.closing() &&
        props.reviewing() === null
      }
      closeOnBackdropPress={
        !props.submitting() &&
        !props.closing() &&
        props.reviewing() === null
      }
      closing={props.closing}
      widthClass="w-[720px]"
      class="flex-col gap-0 overflow-hidden rounded-2xl border border-border bg-card"
    >
      <View class="flex-row items-start justify-between border-b border-border px-6 py-5">
        <View class="flex-row items-center gap-4">
          <View class="h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/30">
            <Text class="text-lg font-semibold text-foreground">
              {initial}
            </Text>
          </View>

          <View class="gap-1.5">
            <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              入驻申请
            </Text>
            <View class="flex-row items-center gap-2.5">
              <Text class="text-xl font-semibold text-foreground">
                {props.application().shop_name}
              </Text>
              <StatusBadge status={props.application().status} />
            </View>
            <View class="flex-row items-center gap-2">
              <Text class="font-mono text-[10px] text-muted-foreground">
                {props.application().id}
              </Text>
              {() =>
                props.loading() ? (
                  <Text class="text-[10px] text-muted-foreground">
                    刷新中…
                  </Text>
                ) : null
              }
            </View>
          </View>
        </View>

        <Button
          testID="close-application-detail"
          onPress={props.onClose}
          disabled={props.submitting() || props.closing()}
          accessibilityLabel="关闭申请详情"
          class="h-8 w-8 shrink-0 items-center justify-center rounded-md border border-transparent hover:border-border hover:bg-muted active:bg-muted disabled:opacity-40"
        >
          <Icon icon={X} size={16} class="text-muted-foreground" />
        </Button>
      </View>

      {() => {
        const failure = props.failure();
        if (failure === undefined) {
          return null;
        }
        return (
          <View class="flex-row items-center justify-between gap-3 border-b border-destructive/20 bg-destructive/10 px-6 py-2.5">
            <Text class="flex-1 text-xs text-destructive">
              {apiErrorMessage(failure, "详情加载失败", {
                1005: "没有查看申请详情的权限",
                1006: "申请不存在或已被删除",
              })}
            </Text>
            <Button
              onPress={props.onRetry}
              class="rounded-md border border-destructive/30 px-2.5 py-1.5 hover:bg-destructive/15 active:bg-destructive/20"
            >
              <Text class="text-[11px] text-destructive">重试</Text>
            </Button>
          </View>
        );
      }}

      <View class="gap-4 p-6">
        <View class="rounded-xl border border-border bg-background/40 p-5">
          <View class="flex-row items-stretch gap-5">
            <View class="flex-1 gap-3">
              <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                申请信息
              </Text>
              <DetailField
                label="店铺名"
                value={props.application().shop_name}
              />
              <DetailField
                label="用户名"
                value={props.application().username}
                mono
              />
              <DetailField
                label="邮箱"
                value={props.application().email}
              />
              <DetailField
                label="提交时间"
                value={formatDateTime(props.application().created_at)}
                mono
              />
            </View>

            <View class="w-px bg-border" />

            <View class="flex-1 gap-3">
              <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                审核记录
              </Text>
              <View class="items-start gap-1">
                <Text class="text-[10px] tracking-[0.08em] text-muted-foreground">
                  审核结果
                </Text>
                <StatusBadge status={props.application().status} />
              </View>
              <DetailField
                label="审核时间"
                value={formatDateTime(props.application().reviewed_at)}
                mono
              />
              <DetailField
                label="审核备注"
                value={props.application().review_note}
              />
            </View>
          </View>
        </View>

        <Text class="text-xs leading-5 text-muted-foreground">
          通过后会创建未激活账号，并自动发送设密邀请邮件；商户完成设置密码后才能登录。
        </Text>
      </View>

      {() => {
        const action = props.reviewing();
        if (action === null) {
          return (
            <View class="flex-row items-center justify-between gap-3 border-t border-border px-6 py-4">
              <Text class="text-xs text-muted-foreground">
                {footerStatus()}
              </Text>

              {() => {
                if (
                  props.loading() ||
                  props.failure() !== undefined ||
                  !props.pending() ||
                  !props.canReview
                ) {
                  return null;
                }
                return (
                  <View class="flex-row gap-2">
                    <Button
                      testID="reject-application"
                      onPress={() => props.onOpenReview("reject")}
                      disabled={props.submitting()}
                      class="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 hover:bg-destructive/15 active:bg-destructive/20 disabled:opacity-40"
                    >
                      <Text class="text-xs text-destructive">拒绝</Text>
                    </Button>
                    <Button
                      testID="approve-application"
                      onPress={() => props.onOpenReview("approve")}
                      disabled={props.submitting()}
                      class="rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
                    >
                      <Text class="text-xs font-semibold text-primary-foreground">
                        通过
                      </Text>
                    </Button>
                  </View>
                );
              }}
            </View>
          );
        }

        return (
          <ApplicationReviewPanel
            approving={action === "approve"}
            shopName={props.application().shop_name}
            note={props.note}
            error={props.error}
            submitting={props.submitting}
            onNoteChange={props.onNoteChange}
            onCancel={props.onCancelReview}
            onSubmit={props.onSubmitReview}
          />
        );
      }}
    </ContentDialog>
  );
}
