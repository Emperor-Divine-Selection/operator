import { Text, View } from "nsh";

export type SkeletonColumn = {
  label: string;
  widthClass: string;
  lines?: 1 | 2;
  kind?: "text" | "badge" | "button";
};

export function TableSkeleton(props: {
  columns: SkeletonColumn[];
  rows?: number;
}) {
  const rowCount = props.rows ?? 6;

  return (
    <View class="overflow-hidden rounded-xl border border-border bg-card">
      <View class="flex-row items-center gap-3 border-b border-border bg-muted/20 px-4 py-3">
        <Each of={props.columns} key={(column) => column.label}>
          {(column) => (
            <Text
              class={`${column().widthClass} text-[10px] uppercase tracking-[0.16em] text-muted-foreground`}
            >
              {column().label}
            </Text>
          )}
        </Each>
      </View>

      <Each of={Array.from({ length: rowCount }, (_, index) => index)} key={(row) => row}>
        {(row) => (
          <View class="flex-row items-center gap-3 border-b border-border px-4 py-4">
            <Each of={props.columns} key={(column) => column.label}>
              {(column) => (
                <View class={column().widthClass}>
                  {column().kind === "badge" ? (
                    <View class="h-5 w-14 rounded-full bg-muted" />
                  ) : column().kind === "button" ? (
                    <View class="h-7 w-20 rounded-md bg-muted" />
                  ) : column().lines === 2 ? (
                    <View class="gap-2">
                      <View class="h-3 w-28 rounded bg-muted" />
                      <View class="h-2 w-40 rounded bg-muted/70" />
                    </View>
                  ) : (
                    <View class="h-3 w-24 rounded bg-muted" />
                  )}
                </View>
              )}
            </Each>
          </View>
        )}
      </Each>
    </View>
  );
}
