import { Text, View } from "nsh";
import { Tab, Tabs } from "nsh/base";

export type FilterTab<T extends string> = {
  value: T;
  label: string;
  count?: number;
};

export function FilterTabs<T extends string>(props: {
  tabs: () => FilterTab<T>[];
  value: () => T;
  onChange: (value: T) => void;
  testIDPrefix?: string;
  accessibilityLabel?: string;
}) {
  return (
    <Tabs
      class="relative flex-row gap-1 border-b border-border"
      indicatorClass="bottom-0 h-[2px] bg-primary"
      accessibilityLabel={props.accessibilityLabel}
    >
      {() => (
        <Each of={props.tabs()} key={(tab) => tab.value}>
          {(tab) => (
            <Tab
              testID={
                props.testIDPrefix
                  ? `${props.testIDPrefix}-${tab().value || "all"}`
                  : undefined
              }
              selected={props.value() === tab().value}
              onPress={() => props.onChange(tab().value)}
              class="px-3 py-3"
            >
              <View class="flex-row items-center gap-1.5">
                <Text
                  class={
                    props.value() === tab().value
                      ? "text-sm font-medium text-foreground"
                      : "text-sm text-muted-foreground hover:text-foreground"
                  }
                >
                  {tab().label}
                </Text>
                {() =>
                  tab().count === undefined ? null : (
                    <Text class="text-[11px] text-muted-foreground">
                      {tab().count}
                    </Text>
                  )
                }
              </View>
            </Tab>
          )}
        </Each>
      )}
    </Tabs>
  );
}
