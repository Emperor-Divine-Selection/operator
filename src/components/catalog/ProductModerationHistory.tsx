import { Text, View } from "nsh";
import { Button } from "nsh/base";

import type { ProductModerationLog } from "../../api/types";
import { apiErrorMessage } from "../../utils/api-error";
import { formatDateTime } from "../../utils/format";
import { StatusPill, type StatusTone } from "../StatusPill";

export const MAX_MODERATION_LOGS = 100;

const ACTION_META: Record<
  string,
  { label: string; tone: StatusTone }
> = {
  force_off_shelf: { label: "强制下架", tone: "danger" },
  allow_publish: { label: "解除强制下架", tone: "success" },
};

export function ProductModerationHistory(props: {
  logs: () => ProductModerationLog[] | undefined;
  loading: () => boolean;
  failure: () => unknown;
  total: () => number;
  onRetry: () => void;
  onLoadMore: () => void;
}) {
  const items = () => props.logs() ?? [];
  const canLoadMore = () =>
    items().length < props.total() &&
    items().length < MAX_MODERATION_LOGS;

  return (
    <View class="rounded-xl border border-border bg-background/40 p-5">
      <View class="flex-row items-baseline justify-between gap-3">
        <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          监管历史
        </Text>
        <Text class="text-[10px] text-muted-foreground/70">
          {() =>
            props.loading() && props.logs() === undefined
              ? "读取中…"
              : `共 ${props.total()} 条`
          }
        </Text>
      </View>

      {() => {
        const failure = props.failure();
        if (failure === undefined) {
          return null;
        }

        return (
          <View class="mt-3 flex-row items-center justify-between gap-3 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2">
            <Text class="flex-1 text-[11px] text-destructive">
              {apiErrorMessage(failure, "监管历史加载失败", {
                1005: "没有查看监管历史的权限",
                1006: "商品不存在或已被删除",
              })}
            </Text>
            <Button
              onPress={props.onRetry}
              class="rounded-md border border-destructive/30 px-2 py-1 hover:bg-destructive/15 active:bg-destructive/20"
            >
              <Text class="text-[10px] text-destructive">重试</Text>
            </Button>
          </View>
        );
      }}

      {() => {
        if (props.loading() && items().length === 0) {
          return (
            <Text class="mt-3 text-xs text-muted-foreground">
              正在读取监管记录…
            </Text>
          );
        }

        if (items().length === 0) {
          return props.failure() === undefined ? (
            <Text class="mt-3 text-xs text-muted-foreground">
              暂无监管记录
            </Text>
          ) : null;
        }

        return (
          <View class="mt-3 gap-2">
            {items().map((log) => {
              const meta = ACTION_META[log.action] ?? {
                label: "其他操作",
                tone: "neutral" as StatusTone,
              };

              return (
                <View class="gap-1.5 rounded-lg border border-border bg-card px-3 py-2.5">
                  <View class="flex-row items-center justify-between gap-3">
                    <StatusPill tone={meta.tone} label={meta.label} />
                    <Text class="text-[10px] text-muted-foreground">
                      {formatDateTime(log.created_at)}
                    </Text>
                  </View>
                  {log.reason ? (
                    <Text class="text-sm text-foreground">
                      {log.reason}
                    </Text>
                  ) : null}
                  <Text class="font-mono text-[10px] text-muted-foreground">
                    操作人 ID {log.operator_id}
                  </Text>
                </View>
              );
            })}

            {() => {
              if (canLoadMore()) {
                return (
                  <Button
                    testID="product-moderation-load-more"
                    onPress={props.onLoadMore}
                    disabled={props.loading()}
                    busy={props.loading()}
                    class="items-center rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
                  >
                    <Text class="text-[11px] text-muted-foreground">
                      {() =>
                        props.loading() ? "加载中…" : "加载更多"
                      }
                    </Text>
                  </Button>
                );
              }

              if (
                props.total() > MAX_MODERATION_LOGS &&
                items().length >= MAX_MODERATION_LOGS
              ) {
                return (
                  <Text class="text-[10px] text-muted-foreground/70">
                    仅显示最近 {MAX_MODERATION_LOGS} 条
                  </Text>
                );
              }

              return null;
            }}
          </View>
        );
      }}
    </View>
  );
}
