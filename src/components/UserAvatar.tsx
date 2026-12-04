import { Avatar } from "nsh/base";

import type { OperatorMe } from "../api/types";
import { displayName } from "../utils/operator";

/**
 * 统一头像：有图显示图，没图显示昵称首字。
 * 尺寸由调用方通过 class 传，默认 32px。
 */
export function UserAvatar(props: {
  user: OperatorMe;
  class?: string;
  fallbackClass?: string;
}) {
  return (
    <Avatar
      src={props.user.avatar_url || null}
      name={displayName(props.user)}
      fallbackDelay={0}
      class={`overflow-hidden rounded-full border border-border ${
        props.class ?? "h-8 w-8"
      }`}
      fallbackClass={`items-center justify-center rounded-full bg-muted font-semibold text-foreground ${
        props.fallbackClass ?? "text-xs"
      }`}
    />
  );
}
