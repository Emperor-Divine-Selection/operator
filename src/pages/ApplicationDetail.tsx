import { signal, Text, View } from "nsh";
import { Button, Dialog, Input } from "nsh/base";

import { ApiError } from "../api/client";
import {
  approveMerchantApplication,
  rejectMerchantApplication,
} from "../api/merchant-applications";
import type { MerchantApplication } from "../api/types";
import { StatusBadge } from "../components/StatusBadge";
import { formatDateTime } from "../utils/format";
import { auth } from "../stores/auth";

type ReviewAction = "approve" | "reject";

function Field(props: { label: string; value: string; mono?: boolean }) {
  return (
    <View class="flex-1 gap-1">
      <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {props.label}
      </Text>
      <Text
        class={
          props.mono
            ? "font-mono text-sm text-foreground"
            : "text-sm text-foreground"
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

export function ApplicationDetail(props: {
  application: MerchantApplication;
  onReviewed: () => void;
}) {
  const reviewing = signal<ReviewAction | null>(null);
  const note = signal("");
  const submitting = signal(false);
  const error = signal<string | null>(null);

  const isPending = () => props.application.status === "pending";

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
        await approveMerchantApplication(props.application.id);
      } else {
        await rejectMerchantApplication(props.application.id, reason);
      }

      reviewing.set(null);
      props.onReviewed();
    } catch (failure) {
      error.set(reviewErrorMessage(failure));

      if (failure instanceof ApiError && failure.code === 1006) {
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
    <View class="w-full flex-1 gap-6 bg-background p-6">
      <View class="flex-row items-start justify-between">
        <View class="gap-2">
          <View class="flex-row items-center gap-3">
            <Text class="text-2xl tracking-[0.12em] text-foreground">
              {props.application.shop_name}
            </Text>
            <StatusBadge status={props.application.status} />
          </View>
          <Text class="font-mono text-[11px] text-muted-foreground">
            {props.application.id}
          </Text>
        </View>

        {isPending() ? (
          <View class="flex-row gap-2">
            <Button
              onPress={() => openReview("reject")}
              class="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 active:bg-destructive/20"
            >
              <Text class="text-xs text-destructive">拒绝</Text>
            </Button>
            <Button
              onPress={() => openReview("approve")}
              class="rounded-md bg-primary px-3 py-2 active:bg-primary/90"
            >
              <Text class="text-xs font-semibold text-primary-foreground">通过</Text>
            </Button>
          </View>
        ) : (
          <Text class="text-xs text-muted-foreground">该申请已处理</Text>
        )}
      </View>

      <View class="gap-5 rounded-xl border border-border bg-card p-6">
        <Text class="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          applicant
        </Text>

        <View class="flex-row gap-8">
          <Field label="店铺名" value={props.application.shop_name} />
          <Field label="用户名" value={props.application.username} mono />
          <Field label="邮箱" value={props.application.email} mono />
        </View>

        <View class="h-px bg-border" />

        <View class="flex-row gap-8">
          <Field
            label="提交时间"
            value={formatDateTime(props.application.created_at)}
            mono
          />
          <Field
            label="审核时间"
            value={formatDateTime(props.application.reviewed_at)}
            mono
          />
          <Field
            label="审核备注"
            value={props.application.review_note || "—"}
          />
        </View>
      </View>

      <View class="rounded-xl border border-border bg-card p-4">
        <Text class="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          note
        </Text>
        <Text class="mt-2 text-sm text-muted-foreground">
          通过后创建的是未激活账号；设密邀请邮件还没接，申请人暂时无法登录。
        </Text>
      </View>

      <Dialog
        open={reviewing() !== null}
        onOpenChange={(event) => {
          if (!event.open) {
            closeReview();
          }
        }}
        closeOnEscape={!submitting()}
        closeOnBackdropPress={!submitting()}
        backdropClass="bg-black/60"
        class="m-auto w-[420px] gap-4 rounded-2xl border border-border bg-card p-6"
      >
        <Text class="text-lg text-foreground">
          {reviewing() === "approve" ? "确认通过" : "拒绝申请"}
        </Text>
        <Text class="text-sm text-muted-foreground">
          {reviewing() === "approve"
            ? `通过后会为「${props.application.shop_name}」创建未激活账号。`
            : "请填写拒绝原因，申请人会看到这段说明。"}
        </Text>

        {reviewing() === "reject" ? (
          <Input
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
            class="rounded-md border border-border px-3 py-2 active:bg-muted disabled:opacity-40"
          >
            <Text class="text-xs text-muted-foreground">取消</Text>
          </Button>
          <Button
            onPress={submitReview}
            disabled={submitting()}
            busy={submitting()}
            class={
              reviewing() === "approve"
                ? "rounded-md bg-primary px-3 py-2 active:bg-primary/90 disabled:opacity-50"
                : "rounded-md bg-destructive px-3 py-2 active:bg-destructive/90 disabled:opacity-50"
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
      </Dialog>
    </View>
  );
}
