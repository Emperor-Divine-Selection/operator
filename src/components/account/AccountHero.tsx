import { Text, View } from "nsh";
import { Button } from "nsh/base";

import type { OperatorMe } from "../../api/types";
import { displayName, roleLabel } from "../../utils/operator";
import { UserAvatar } from "../UserAvatar";

export function AccountHero(props: {
  user: () => OperatorMe | null;
  uploading: () => boolean;
  removing: () => boolean;
  error: () => string | null;
  onUpload: () => void;
  onRemove: () => void;
}) {
  return (
    <View class="flex-row items-center justify-between rounded-xl border border-border bg-card px-6 py-5">
      <View class="flex-row items-center gap-4">
        {() => {
          const user = props.user();
          return user ? (
            <UserAvatar
              user={user}
              class="h-16 w-16"
              fallbackClass="text-xl"
            />
          ) : null;
        }}

        <View class="gap-1">
          <View class="flex-row items-center gap-2">
            <Text class="text-xl font-semibold text-foreground">
              {() => {
                const user = props.user();
                return user ? displayName(user) : "";
              }}
            </Text>
            <View class="rounded-full border border-border bg-muted px-2 py-0.5">
              <Text class="text-[10px] text-muted-foreground">
                {() => {
                  const user = props.user();
                  return user ? roleLabel(user) : "";
                }}
              </Text>
            </View>
          </View>
          <Text class="text-xs text-muted-foreground">
            {() => {
              const user = props.user();
              return user
                ? `${user.username} · ${user.email}`
                : "";
            }}
          </Text>
        </View>
      </View>

      <View class="items-end gap-1.5">
        <View class="flex-row items-center gap-2">
          <Button
            testID="account-upload-avatar"
            onPress={props.onUpload}
            disabled={props.uploading() || props.removing()}
            busy={props.uploading()}
            class="rounded-md border border-border bg-background px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
          >
            <Text class="text-xs text-foreground">
              {props.uploading() ? "上传中…" : "上传头像"}
            </Text>
          </Button>

          {() => {
            const user = props.user();
            if (!user?.avatar_url) {
              return null;
            }
            return (
              <Button
                testID="account-remove-avatar"
                onPress={props.onRemove}
                disabled={props.uploading() || props.removing()}
                class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
              >
                <Text class="text-xs text-muted-foreground">移除</Text>
              </Button>
            );
          }}
        </View>

        {() =>
          props.error() === null ? null : (
            <Text class="text-[11px] text-destructive">{props.error()}</Text>
          )
        }
      </View>
    </View>
  );
}
