import { Text, View } from "nsh";
import { DataTable, type DataTableColumn } from "nsh/base";

import {
  auditActionLabel,
  auditTargetLabel,
  shortId,
  type AuditRow,
} from "../../utils/audit";
import { formatDateTime } from "../../utils/format";

const COLUMNS: DataTableColumn[] = [
  { key: "created_at", title: "时间", width: 180 },
  { key: "action", title: "操作", width: 280, grow: 2 },
  { key: "actor", title: "操作者", width: 150 },
  { key: "target", title: "目标", width: 220, grow: 1 },
  { key: "ip", title: "IP", width: 140 },
];

export function AuditTable(props: {
  rows: AuditRow[];
  onOpen: (row: AuditRow) => void;
}) {
  function openRow(row: number) {
    const entry = props.rows[row];
    if (entry !== undefined) {
      props.onOpen(entry);
    }
  }

  return (
    <View class="min-h-0 flex-1">
      <DataTable
        class="flex-1"
        data={props.rows}
        columns={COLUMNS}
        rowHeight={56}
        headerHeight={40}
        fontSize={13}
        selection={null}
        rowSelectable={false}
        columnSelectable={false}
        cellSelectable={false}
        resizableColumns={false}
        movableColumns={false}
        stripe={false}
        accessibilityLabel="审计日志列表"
        classes={{
          root: "rounded-xl border border-border bg-card",
          header: "bg-muted/20",
          headerCell: "px-4",
          row: "cursor-pointer border-b border-border",
          rowHover: "bg-muted/40",
          cell: "px-4",
          empty: "min-h-[320px]",
        }}
        onRowPress={(event) => openRow(event.row)}
        renderHeaderCell={(cell) => (
          <Text class="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            {cell.title}
          </Text>
        )}
        renderCell={(cell) => {
          const row = props.rows[cell.row];

          if (cell.key === "created_at") {
            return (
              <Text class="text-xs text-muted-foreground">
                {formatDateTime(row.createdAt)}
              </Text>
            );
          }

          if (cell.key === "action") {
            return (
              <View class="min-w-0 gap-0.5">
                <Text class="truncate text-sm text-foreground">
                  {auditActionLabel(row.action)}
                </Text>
                <Text class="truncate font-mono text-[10px] text-muted-foreground">
                  {row.action}
                </Text>
              </View>
            );
          }

          if (cell.key === "actor") {
            return (
              <Text class="font-mono text-[11px] text-muted-foreground">
                {shortId(row.actorId)}
              </Text>
            );
          }

          if (cell.key === "target") {
            return (
              <View class="min-w-0 gap-0.5">
                <Text class="truncate text-sm text-foreground">
                  {auditTargetLabel(row.targetType)}
                </Text>
                <Text class="truncate font-mono text-[10px] text-muted-foreground">
                  {shortId(row.targetId)}
                </Text>
              </View>
            );
          }

          if (cell.key === "ip") {
            return (
              <Text class="font-mono text-[11px] text-muted-foreground">
                {row.ip || "—"}
              </Text>
            );
          }

          return (
            <Text class="truncate text-sm text-muted-foreground">
              {cell.text || "—"}
            </Text>
          );
        }}
      />
    </View>
  );
}
