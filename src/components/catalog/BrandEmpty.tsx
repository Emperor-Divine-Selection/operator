import { Text } from "nsh";
import { Button } from "nsh/base";

import { ListEmpty } from "../list/ListEmpty";

export function BrandEmpty(props: {
  onRefresh: () => void;
  onCreate: () => void;
}) {
  return (
    <ListEmpty
      title="暂无品牌"
      description="新建品牌后，商品就可以选择它"
    >
      <Button
        onPress={props.onRefresh}
        class="rounded-md border border-border px-4 py-2 hover:bg-muted active:bg-muted"
      >
        <Text class="text-xs text-muted-foreground">刷新</Text>
      </Button>
      <Button
        onPress={props.onCreate}
        class="rounded-md bg-primary px-4 py-2 hover:bg-primary/90 active:bg-primary/90"
      >
        <Text class="text-xs font-semibold text-primary-foreground">
          新建品牌
        </Text>
      </Button>
    </ListEmpty>
  );
}
