import { Text, View } from "nsh";
import { Button } from "nsh/base";

import { apiErrorMessage } from "../../utils/api-error";

/** 角色组加载失败，或还没有可分配给账号的自建角色组。 */
export function AccountRoleNotice(props: {
  failure: () => unknown;
  noRoles: () => boolean;
  onRetry: () => void;
}) {
  return (
    <>
      {() => {
        const failure = props.failure();
        if (failure === undefined) {
          return null;
        }

        return (
          <View class="flex-row items-center justify-between gap-3 rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-3">
            <Text class="flex-1 text-xs text-destructive">
              {apiErrorMessage(
                failure,
                "角色组加载失败，暂时不能新建或调整账号",
                { 1005: "没有管理角色组的权限" },
              )}
            </Text>
            <Button
              onPress={props.onRetry}
              class="rounded-md border border-destructive/30 px-2.5 py-1.5 hover:bg-destructive/15 active:bg-destructive/20"
            >
              <Text class="text-[11px] text-destructive">重试</Text>
            </Button>
          </View>
        );
      }}

      {() =>
        props.failure() === undefined && props.noRoles() ? (
          <View class="rounded-xl border border-border bg-muted/20 px-4 py-3">
            <Text class="text-xs text-muted-foreground">
              还没有自建角色组，先去「运营角色组」创建后才能新建或调整账号。
            </Text>
          </View>
        ) : null
      }
    </>
  );
}
