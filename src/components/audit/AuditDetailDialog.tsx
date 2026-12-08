import { Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { X } from "nsh-icon-tabler";

import {
  auditActionLabel,
  auditActorLabel,
  auditDetailEntries,
  auditScopeLabel,
  auditTargetText,
  type AuditRow,
} from "../../utils/audit";
import { formatDateTime } from "../../utils/format";
import { ContentDialog } from "../ContentDialog";
import { DetailField } from "../forms/FormBits";

export function AuditDetailDialog(props: {
  row: AuditRow;
  selfId: string;
  onClose: () => void;
}) {
  const entries = () => auditDetailEntries(props.row.detail);
  const technical = signal(false);

  return (
    <ContentDialog
      open
      onOpenChange={(open) => {
        if (!open) {
          props.onClose();
        }
      }}
      widthClass="w-[720px]"
      class="flex-col gap-0 overflow-hidden rounded-2xl border border-border bg-card"
    >
      <View class="flex-row items-start justify-between gap-4 border-b border-border px-6 py-5">
        <View class="min-w-0 flex-1 gap-1.5">
          <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            审计详情
          </Text>
          <Text class="text-xl font-semibold text-foreground">
            {auditActionLabel(props.row.action)}
          </Text>
          <Text class="text-[11px] text-muted-foreground">
            {formatDateTime(props.row.createdAt)} ·{" "}
            {auditActorLabel(props.row.actorId, props.selfId)}
          </Text>
        </View>

        <Button
          testID="audit-detail-close"
          onPress={props.onClose}
          accessibilityLabel="关闭审计详情"
          class="h-8 w-8 shrink-0 items-center justify-center rounded-md border border-transparent hover:border-border hover:bg-muted active:bg-muted"
        >
          <Icon icon={X} size={16} class="text-muted-foreground" />
        </Button>
      </View>

      <Scroll class="max-h-[520px]">
        <View class="gap-4 p-6">
          <View class="rounded-xl border border-border bg-background/40 p-5">
            <View class="flex-row items-stretch gap-5">
              <View class="flex-1 gap-3">
                <DetailField
                  label="操作者"
                  value={auditActorLabel(props.row.actorId, props.selfId)}
                />
                <DetailField
                  label="操作"
                  value={auditActionLabel(props.row.action)}
                />
                <DetailField
                  label="对象"
                  value={auditTargetText(props.row)}
                />
                <DetailField label="IP" value={props.row.ip} mono />
              </View>

              <View class="w-px bg-border" />

              <View class="flex-1 gap-3">
                <DetailField
                  label="时间"
                  value={formatDateTime(props.row.createdAt)}
                />
                <DetailField
                  label="范围"
                  value={auditScopeLabel(props.row.scope)}
                />
              </View>
            </View>
          </View>

          <View class="rounded-xl border border-border bg-background/40 p-5">
            <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              附加详情
            </Text>

            {() => {
              if (entries().length === 0) {
                return (
                  <Text class="mt-3 text-xs text-muted-foreground">
                    这次操作没有附加详情
                  </Text>
                );
              }

              return (
                <View class="mt-3 gap-2.5">
                  {entries().map((entry) => (
                    <View class="flex-row items-start gap-4">
                      <Text class="w-32 shrink-0 text-xs text-muted-foreground">
                        {entry.label}
                      </Text>
                      <Text class="flex-1 text-sm leading-5 text-foreground">
                        {entry.value}
                      </Text>
                    </View>
                  ))}
                </View>
              );
            }}
          </View>

          <View class="rounded-xl border border-border bg-background/40 p-5">
            <View class="flex-row items-center justify-between gap-3">
              <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                技术信息
              </Text>
              <Button
                testID="audit-detail-technical"
                onPress={() => technical.update((value) => !value)}
                class="rounded-md border border-border px-2.5 py-1.5 hover:bg-muted active:bg-muted"
              >
                <Text class="text-[10px] text-muted-foreground">
                  {() => (technical() ? "收起" : "展开")}
                </Text>
              </Button>
            </View>

            {() =>
              technical() ? (
                <View class="mt-3 gap-2.5">
                  <DetailField
                    label="操作码"
                    value={props.row.action}
                    mono
                  />
                  <DetailField
                    label="操作者 ID"
                    value={props.row.actorId}
                    mono
                  />
                  <DetailField
                    label="对象 ID"
                    value={props.row.targetId}
                    mono
                  />
                  <DetailField
                    label="店铺 ID"
                    value={props.row.shopId}
                    mono
                  />
                  <DetailField
                    label="User-Agent"
                    value={props.row.userAgent}
                    mono
                  />
                </View>
              ) : (
                <Text class="mt-3 text-xs text-muted-foreground">
                  排障时展开；日常审计不需要看这些字段。
                </Text>
              )
            }
          </View>
        </View>
      </Scroll>
    </ContentDialog>
  );
}
