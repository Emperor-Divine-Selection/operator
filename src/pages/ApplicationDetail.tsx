import {
  cleanup,
  effect,
  LayoutAnimation,
  resource,
  signal,
} from "nsh";

import { ApiError } from "../api/client";
import {
  approveMerchantApplication,
  getMerchantApplication,
  rejectMerchantApplication,
} from "../api/merchant-applications";
import type { MerchantApplication } from "../api/types";
import {
  ApplicationDetailDialog,
  type ApplicationReviewAction,
} from "../components/applications/ApplicationDetailDialog";
import { auth } from "../stores/auth";
import { toast } from "../stores/toast";
import { apiErrorMessage } from "../utils/api-error";

const DIALOG_EXIT_DURATION = 200;

export function ApplicationDetail(props: {
  application: MerchantApplication;
  onClose: () => void;
  onReviewed: () => void;
}) {
  const reviewing = signal<ApplicationReviewAction | null>(null);
  const note = signal("");
  const submitting = signal(false);
  const closing = signal(false);
  const error = signal<string | null>(null);

  let closeTimer: ReturnType<typeof setTimeout> | undefined;

  cleanup(() => {
    if (closeTimer !== undefined) {
      clearTimeout(closeTimer);
    }
  });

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

  function requestClose(after: () => void) {
    if (closing()) {
      return;
    }

    closing.set(true);
    closeTimer = setTimeout(() => {
      closeTimer = undefined;
      after();
    }, DIALOG_EXIT_DURATION);
  }

  function close() {
    if (submitting() || closing()) {
      return;
    }
    requestClose(props.onClose);
  }

  function openReview(action: ApplicationReviewAction) {
    if (closing()) {
      return;
    }

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    note.set("");
    error.set(null);
    reviewing.set(action);
  }

  function closeReview() {
    if (submitting() || closing()) {
      return;
    }

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    reviewing.set(null);
    error.set(null);
  }

  async function submitReview() {
    const action = reviewing();
    if (action === null || submitting() || closing()) {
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

      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      reviewing.set(null);
      requestClose(props.onReviewed);
    } catch (failure) {
      error.set(
        apiErrorMessage(failure, "操作失败，请稍后重试", {
          1004: "店铺名 / 用户名 / 邮箱已被占用",
          1003: "拒绝原因不能为空",
          1006: "该申请已被处理",
        }),
      );

      if (failure instanceof ApiError && failure.code === 1006) {
        toast.info("该申请已被处理");
        LayoutAnimation.configureNext(
          LayoutAnimation.Presets.easeInEaseOut,
        );
        reviewing.set(null);
        requestClose(props.onReviewed);
      } else if (failure instanceof ApiError && failure.code === 1002) {
        auth.refresh();
      }
    } finally {
      submitting.set(false);
    }
  }

  return (
    <ApplicationDetailDialog
      application={application}
      loading={() => detail.loading()}
      failure={() => detail.error()}
      pending={isPending}
      canReview={canReview}
      reviewing={reviewing}
      note={note}
      error={error}
      submitting={submitting}
      closing={closing}
      onClose={close}
      onRetry={() => detail.refetch()}
      onOpenReview={openReview}
      onCancelReview={closeReview}
      onNoteChange={note.set}
      onSubmitReview={submitReview}
    />
  );
}
