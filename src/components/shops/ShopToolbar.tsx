import { Text, View } from "nsh";
import { Button, Input } from "nsh/base";

import type { ShopStatusFilter } from "../../api/types";
import { FilterTabs } from "../list/FilterTabs";

const STATUS_TABS: { value: ShopStatusFilter; label: string }[] = [
  { value: "", label: "全部" },
  { value: "active", label: "正常" },
  { value: "frozen", label: "冻结" },
];

export function ShopToolbar(props: {
  status: () => ShopStatusFilter;
  keyword: () => string;
  appliedKeyword: () => string;
  onStatusChange: (status: ShopStatusFilter) => void;
  onKeywordChange: (value: string) => void;
  onApply: () => void;
  onClear: () => void;
}) {
  return (
    <View class="flex-row items-end justify-between gap-4">
      <View class="flex-1">
        <FilterTabs
          tabs={() => STATUS_TABS}
          value={props.status}
          onChange={props.onStatusChange}
          testIDPrefix="shop-tab"
          accessibilityLabel="店铺状态筛选"
        />
      </View>

      <View class="flex-row items-center gap-2 pb-1">
        <Input
          testID="shop-keyword"
          value={props.keyword()}
          onChange={({ value }) => props.onKeywordChange(value)}
          onSubmit={props.onApply}
          placeholder="搜索店名或简介"
          maxLength={64}
          returnKeyType="search"
          class="w-56 rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary"
        />
        <Button
          testID="shop-search"
          onPress={props.onApply}
          class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted"
        >
          <Text class="text-xs text-muted-foreground">查询</Text>
        </Button>
        {() =>
          props.appliedKeyword() ? (
            <Button
              onPress={props.onClear}
              class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted"
            >
              <Text class="text-xs text-muted-foreground">清空</Text>
            </Button>
          ) : null
        }
      </View>
    </View>
  );
}
