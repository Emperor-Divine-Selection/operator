import { LayoutAnimation, signal, Text, View } from "nsh";
import { Button } from "nsh/base";

import type {
  MerchantAccount,
  MerchantDetail,
  MerchantStatus,
} from "../../api/types";
import { apiErrorMessage } from "../../utils/api-error";
import { ContentDialog } from "../ContentDialog";
import { MerchantActionPanel } from "./MerchantActionPanel";
import { MerchantDetailBody } from "./MerchantDetailBody";
import { MerchantDetailHeader } from "./MerchantDetailHeader";

type MerchantAction = "freeze" | "unfreeze";

export function MerchantDetailDialog(props: {
  merchant: MerchantAccount;
  detail: () => MerchantDetail | null | undefined;
  detailLoading: () => boolean;
  detailFailure: () => unknown;
  closing: () => boolean;
  canFreeze: boolean;
  canUnfreeze: boolean;
  onClose: () => void;
  onRetryDetail: () => void;
  onChangeMerchantStatus: (status: MerchantStatus) => Promise<void>;
}) {
  const action = signal<MerchantAction | null>(null);
  const error = signal<string | null>(null);
  const submitting = signal(false);

  const disabled = () => props.closing() || submitting();

  function openAction(next: MerchantAction) {
    if (disabled()) {
      return;
    }

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    error.set(null);
    action.set(next);
  }

  function closeAction() {
    if (submitting()) {
      return;
    }

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    error.set(null);
    action.set(null);
  }

  async function confirmAction() {
    const current = action();
    if (current === null || disabled()) {
      return;
    }

    submitting.set(true);
    error.set(null);

    try {
      await props.onChangeMerchantStatus(
        current === "freeze" ? "frozen" : "active",
      );
      LayoutAnimation.configureNext(
        LayoutAnimation.Presets.easeInEaseOut,
      );
      action.set(null);
    } catch (failure) {
      error.set(
        apiErrorMessage(failure, "商户状态变更失败", {
          1005: "没有操作商户账号的权限",
          1006: "商户状态已经变化，请刷新后重试",
        }),
      );
    } finally {
      submitting.set(false);
    }
  }

  function footerText(): string {
    if (props.detailLoading()) {
      return "正在读取商户状态…";
    }
    if (props.detailFailure() !== undefined) {
      return "商户详情加载失败";
    }

    const detail = props.detail();
    if (!detail) {
      return "商户详情不可用";
    }
    if (detail.status === "active") {
      return props.canFreeze ? "账号操作" : "当前账号没有冻结权限";
    }
    return props.canUnfreeze ? "账号操作" : "当前账号没有解冻权限";
  }

  return (
    <ContentDialog
      open
      onOpenChange={(open) => {
        if (!open && !disabled()) {
          props.onClose();
        }
      }}
      closeOnEscape={!disabled()}
      closeOnBackdropPress={!disabled()}
      closing={props.closing}
      widthClass="w-[720px]"
      class="flex-col gap-0 overflow-hidden rounded-2xl border border-border bg-card"
    >
      <MerchantDetailHeader
        merchant={props.merchant}
        detail={props.detail}
        disabled={disabled}
        onClose={props.onClose}
      />

      {() => {
        const failure = props.detailFailure();
        if (failure === undefined) {
          return null;
        }
        return (
          <View class="flex-row items-center justify-between gap-3 border-b border-destructive/20 bg-destructive/10 px-6 py-2.5">
            <Text class="flex-1 text-xs text-destructive">
              {apiErrorMessage(failure, "商户详情加载失败", {
                1005: "没有查看商户详情的权限",
                1006: "商户不存在或已被删除",
              })}
            </Text>
            <Button
              onPress={props.onRetryDetail}
              class="rounded-md border border-destructive/30 px-2.5 py-1.5 hover:bg-destructive/15 active:bg-destructive/20"
            >
              <Text class="text-[11px] text-destructive">重试</Text>
            </Button>
          </View>
        );
      }}

      {() => {
        const detail = props.detail();
        if (detail === null || detail === undefined) {
          return (
            <View class="p-6">
              <View class="rounded-xl border border-border bg-background/40 p-5">
                <Text class="text-xs text-muted-foreground">
                  {props.detailLoading()
                    ? "正在读取商户详情…"
                    : "商户详情暂时不可用"}
                </Text>
              </View>
            </View>
          );
        }

        return <MerchantDetailBody detail={detail} />;
      }}

      {() => {
        const current = action();
        if (current !== null) {
          return (
            <MerchantActionPanel
              freezing={current === "freeze"}
              error={error}
              submitting={submitting}
              onCancel={closeAction}
              onConfirm={confirmAction}
            />
          );
        }

        const detail = props.detail();
        const actionKind =
          detail?.status === "active"
            ? props.canFreeze
              ? "freeze"
              : null
            : detail?.status === "frozen"
              ? props.canUnfreeze
                ? "unfreeze"
                : null
              : null;

        return (
          <View class="flex-row items-center justify-between gap-3 border-t border-border px-6 py-4">
            <Text class="text-xs text-muted-foreground">
              {footerText()}
            </Text>

            {actionKind === "freeze" ? (
              <Button
                testID="merchant-freeze"
                onPress={() => openAction("freeze")}
                disabled={disabled()}
                class="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 hover:bg-destructive/15 active:bg-destructive/20 disabled:opacity-40"
              >
                <Text class="text-xs text-destructive">冻结账号</Text>
              </Button>
            ) : actionKind === "unfreeze" ? (
              <Button
                testID="merchant-unfreeze"
                onPress={() => openAction("unfreeze")}
                disabled={disabled()}
                class="rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
              >
                <Text class="text-xs font-semibold text-primary-foreground">
                  解冻账号
                </Text>
              </Button>
            ) : null}
          </View>
        );
      }}
    </ContentDialog>
  );
}
