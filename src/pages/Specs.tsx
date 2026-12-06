import { computed, effect, resource, signal, Text, View } from "nsh";
import { Button } from "nsh/base";

import { ApiError } from "../api/client";
import { listSpecGroups } from "../api/specs";
import { SpecGroupList } from "../components/catalog/SpecGroupList";
import { SpecValuePanel } from "../components/catalog/SpecValuePanel";
import { ListEmpty } from "../components/list/ListEmpty";
import { ListError } from "../components/list/ListError";
import { auth } from "../stores/auth";
import { apiErrorMessage } from "../utils/api-error";

export function Specs() {
  const groups = resource(() => listSpecGroups());
  const selectedId = signal<string | null>(null);

  const items = computed(() => groups() ?? []);
  const selected = computed(
    () =>
      items().find((item) => item.id === selectedId()) ??
      items()[0] ??
      null,
  );
  const valueCount = computed(() =>
    items().reduce((count, group) => count + group.values.length, 0),
  );
  const initialLoading = computed(
    () => groups.loading() && groups() === undefined,
  );

  effect(() => {
    const failure = groups.error();
    if (failure instanceof ApiError && failure.code === 1002) {
      auth.refresh();
    }
  });

  function refresh() {
    groups.refetch();
  }

  return (
    <View class="w-full flex-1 gap-4 bg-background p-6">
      <View class="flex-row items-end justify-between">
        <View class="gap-1">
          <Text class="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            operator / specs
          </Text>
          <Text class="text-2xl font-semibold tracking-[0.04em] text-foreground">
            规格管理
          </Text>
          <Text class="text-xs text-muted-foreground">
            {() =>
              initialLoading()
                ? "正在读取规格…"
                : `商品规格组与值 · ${items().length} 组 / ${valueCount()} 个值`
            }
          </Text>
        </View>

        <Button
          onPress={refresh}
          class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted"
        >
          <Text class="text-xs text-muted-foreground">刷新</Text>
        </Button>
      </View>

      {() => {
        if (initialLoading()) {
          return (
            <View class="flex-1 rounded-xl border border-border bg-card p-6">
              <Text class="text-xs text-muted-foreground">
                正在读取规格组…
              </Text>
            </View>
          );
        }

        const failure = groups.error();
        if (failure != null) {
          return (
            <ListError
              message={apiErrorMessage(
                failure,
                "加载失败，请稍后重试",
                { 1005: "没有查看规格的权限" },
              )}
              onRetry={refresh}
            />
          );
        }

        if (items().length === 0) {
          return (
            <ListEmpty
              title="暂无规格组"
              description="下一步会支持在这里新建规格组和规格值"
            >
              <Button
                onPress={refresh}
                class="rounded-md border border-border px-4 py-2 hover:bg-muted active:bg-muted"
              >
                <Text class="text-xs text-muted-foreground">刷新</Text>
              </Button>
            </ListEmpty>
          );
        }

        return (
          <View class="flex-1 min-h-0 flex-row gap-4">
            <SpecGroupList
              groups={items}
              selectedId={() => selected()?.id ?? null}
              onSelect={(id) => selectedId.set(id)}
            />
            <SpecValuePanel group={selected} />
          </View>
        );
      }}
    </View>
  );
}
