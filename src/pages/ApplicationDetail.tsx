import { effect, resource, Scroll, signal, Text, type JSX, View } from "nsh";
import { Button, Input, Tooltip } from "nsh/base";
import { Icon } from "nsh-icon";
import { X } from "nsh-icon-tabler";

import { ApiError } from "../api/client";
import {
  approveMerchantApplication,
  getMerchantApplication,
  rejectMerchantApplication,
} from "../api/merchant-applications";
import type { MerchantApplication } from "../api/types";
import { ContentDialog } from "../components/ContentDialog";
import { StatusBadge, statusLabel } from "../components/StatusBadge";
import { auth } from "../stores/auth";
import { toast } from "../stores/toast";
import { formatDateTime } from "../utils/format";

type ReviewAction = "approve" | "reject";

function Section(props: { title: string; children?: JSX.Element }) {
  return (
    <View class="gap-3">
      <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {props.title}
      </Text>
      <View class="gap-3 rounded-lg border border-border bg-background/40 p-4">
        {props.children}
      </View>
    </View>
  );
}

function DetailRow(props: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <View class="flex-row items-start gap-4">
      <Text class="w-20 shrink-0 text-xs text-muted-foreground">
        {props.label}
      </Text>
      <Text
        class={
          props.mono
            ? "flex-1 font-mono text-xs text-foreground"
            : "flex-1 text-sm text-foreground"
        }
      >
        {props.value || "—"}
      </Text>
    </View>
  );
}

function reviewErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === 1004) {
      return "店铺名 / 用户名 / 邮箱已被占用";
    }
    if (error.code === 1003) {
      return "拒绝原因不能为空";
    }
    if (error.code === 1006) {
      return "该申请已被处理";
    }
    if (error.code === 1002) {
      return "登录已失效，正在返回登录页";
    }
    return error.message || "操作失败，请稍后重试";
  }

  return "操作失败，请稍后重试";
}

function detailErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === 1005) {
      return "没有查看申请详情的权限";
    }
    if (error.code === 1006) {
      return "申请不存在或已被删除";
    }
    if (error.code === 1002) {
      return "登录已失效，正在返回登录页";
    }
    return error.message || "详情加载失败";
  }

  return "详情加载失败";
}

export function ApplicationDetail(props: {
  application: MerchantApplication;
  onClose: () => void;
  onReviewed: () => void;
}) {
  const reviewing = signal<ReviewAction | null>(null);
  const note = signal("");
  const submitting = signal(false);
  const error = signal<string | null>(null);

  const detail = resource<string, MerchantApplication>(
    () => props.application.id,
    (id) => getMerchantApplication(id),
    { initialValue: props.application },
  );
  const application = () => detail();

  effect(() => {
    const failure = detail.error();
    if (failure instanceof ApiError && failure.code === 1002) {
      auth.refresh();
    }
  });

  const canReview = auth.hasPermission("merchant_application.review");
  const isPending = () => application().status === "pending";

  function close() {
    if (submitting()) {
      return;
    }
    props.onClose();
  }

  function openReview(action: ReviewAction) {
    note.set("");
    error.set(null);
    reviewing.set(action);
  }

  function closeReview() {
    if (submitting()) {
      return;
    }
    reviewing.set(null);
    error.set(null);
  }

  async function submitReview() {
    const action = reviewing();
    if (action === null || submitting()) {
      return;
    }

    const reason = note().trim();
    if (action === "reject" && reason === "") {
      error.set("请填写拒绝原因");
      return;
    }

    submitting.set(true);
    error.set(null);

    try {
      if (action === "approve") {
        await approveMerchantApplication(application().id);
        toast.success("申请已通过");
      } else {
        await rejectMerchantApplication(application().id, reason);
        toast.success("申请已拒绝");
      }

      reviewing.set(null);
      props.onReviewed();
    } catch (failure) {
      error.set(reviewErrorMessage(failure));

      if (failure instanceof ApiError && failure.code === 1006) {
        toast.info("该申请已被处理");
        reviewing.set(null);
        props.onReviewed();
      } else if (failure instanceof ApiError && failure.code === 1002) {
        auth.refresh();
      }
    } finally {
      submitting.set(false);
    }
  }

  return (
    <View class="absolute inset-0 z-50">
      <View
        role="button"
        accessibilityLabel="关闭申请详情"
        onPress={close}
        class="absolute inset-0 bg-black/40"
      />

      <View
        role="dialog"
        accessibilityLabel={`申请详情：${application().shop_name}`}
        class="absolute bottom-0 right-0 top-0 w-[520px] flex-col border-l border-border bg-card"
      >
        <View class="flex-row items-start justify-between border-b border-border px-5 py-4">
          <View class="gap-1.5">
            <View class="flex-row items-center gap-2.5">
              <Text class="text-lg font-semibold text-foreground">
                {application().shop_name}
              </Text>
              <StatusBadge status={application().status} />
            </View>
            <View class="flex-row items-center gap-2">
              <Text class="font-mono text-[10px] text-muted-foreground">
                {application().id}
              </Text>
              {() =>
                detail.loading() ? (
                  <Text class="text-[10px] text-muted-foreground">
                    刷新中…
                  </Text>
                ) : null
              }
            </View>
          </View>

          <Button
            testID="close-application-detail"
            onPress={close}
            disabled={submitting()}
            accessibilityLabel="关闭申请详情"
            tooltip={
              <Tooltip class="rounded-md border border-border bg-popover px-2 py-1 text-[11px] text-muted-foreground shadow-lg">
                关闭
              </Tooltip>
            }
            class="h-8 w-8 shrink-0 items-center justify-center rounded-md border border-transparent hover:border-border hover:bg-muted active:bg-muted disabled:opacity-40"
          >
            <Icon icon={X} size={16} class="text-muted-foreground" />
          </Button>
        </View>

        {() => {
          const failure = detail.error();
          if (failure === undefined) {
            return null;
          }
          return (
            <View class="flex-row items-center justify-between gap-3 border-b border-destructive/20 bg-destructive/10 px-5 py-2.5">
              <Text class="flex-1 text-xs text-destructive">
                {detailErrorMessage(failure)}
              </Text>
              <Button
                onPress={() => detail.refetch()}
                class="rounded-md border border-destructive/30 px-2.5 py-1.5 hover:bg-destructive/15 active:bg-destructive/20"
              >
                <Text class="text-[11px] text-destructive">重试</Text>
              </Button>
            </View>
          );
        }}

        <Scroll class="flex-1">
          <View class="gap-5 p-5">
            <Section title="申请信息">
              <DetailRow
                label="店铺名"
                value={application().shop_name}
              />
              <DetailRow
                label="用户名"
                value={application().username}
                mono
              />
              <DetailRow label="邮箱" value={application().email} />
              <DetailRow
                label="提交时间"
                value={formatDateTime(application().created_at)}
                mono
              />
            </Section>

            <Section title="审核记录">
              <DetailRow
                label="审核结果"
                value={statusLabel(application().status)}
              />
              <DetailRow
                label="审核时间"
                value={formatDateTime(application().reviewed_at)}
                mono
              />
              <DetailRow
                label="审核备注"
                value={application().review_note}
              />
            </Section>

            <Text class="text-xs leading-5 text-muted-foreground">
              通过后会创建未激活账号，并自动发送设密邀请邮件；商户完成设置密码后才能登录。
            </Text>
          </View>
        </Scroll>

        <View class="flex-row items-center justify-between border-t border-border px-5 py-4">
          <Text class="text-xs text-muted-foreground">
            {() => {
              if (detail.loading()) {
                return "正在读取最新状态…";
              }
              if (detail.error() !== undefined) {
                return "详情加载失败，请重试";
              }
              if (!isPending()) {
                return "该申请已处理";
              }
              if (!canReview) {
                return "当前账号没有审核权限";
              }
              return "审核操作";
            }}
          </Text>

          {() => {
            if (
              detail.loading() ||
              detail.error() !== undefined ||
              !isPending() ||
              !canReview
            ) {
              return null;
            }
            return (
              <View class="flex-row gap-2">
                <Button
                  testID="reject-application"
                  onPress={() => openReview("reject")}
                  disabled={submitting()}
                  class="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 hover:bg-destructive/15 active:bg-destructive/20 disabled:opacity-40"
                >
                  <Text class="text-xs text-destructive">拒绝</Text>
                </Button>
                <Button
                  testID="approve-application"
                  onPress={() => openReview("approve")}
                  disabled={submitting()}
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
      </View>

      <ContentDialog
        open={reviewing() !== null}
        onOpenChange={(open) => {
          if (!open) {
            closeReview();
          }
        }}
        closeOnEscape={!submitting()}
        closeOnBackdropPress={!submitting()}
        class="gap-4 rounded-2xl border border-border bg-card p-6"
      >
        <Text class="text-lg text-foreground">
          {reviewing() === "approve" ? "确认通过" : "拒绝申请"}
        </Text>
        <Text class="text-sm text-muted-foreground">
          {reviewing() === "approve"
            ? `通过后会为「${application().shop_name}」创建未激活账号，并发送设密邀请邮件。`
            : "请填写拒绝原因，申请人会看到这段说明。"}
        </Text>

        {reviewing() === "reject" ? (
          <Input
            testID="reject-note"
            multiline
            value={note()}
            onChange={({ value }) => note.set(value)}
            placeholder="例如：店铺资料不完整"
            class="min-h-[96px] rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary"
          />
        ) : null}

        {error() !== null ? (
          <Text class="text-sm text-destructive">{error()}</Text>
        ) : null}

        <View class="flex-row justify-end gap-2">
          <Button
            onPress={closeReview}
            disabled={submitting()}
            class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
          >
            <Text class="text-xs text-muted-foreground">取消</Text>
          </Button>
          <Button
            testID={
              reviewing() === "approve"
                ? "confirm-approve"
                : "confirm-reject"
            }
            onPress={submitReview}
            disabled={submitting()}
            busy={submitting()}
            class={
              reviewing() === "approve"
                ? "rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
                : "rounded-md bg-destructive px-3 py-2 hover:bg-destructive/90 active:bg-destructive/90 disabled:opacity-40"
            }
          >
            <Text
              class={
                reviewing() === "approve"
                  ? "text-xs font-semibold text-primary-foreground"
                  : "text-xs font-semibold text-white"
              }
            >
              {submitting()
                ? "处理中…"
                : reviewing() === "approve"
                  ? "确认通过"
                  : "确认拒绝"}
            </Text>
          </Button>
        </View>
      </ContentDialog>
    </View>
  );
}
