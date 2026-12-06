import { Avatar } from "nsh/base";

export function EntityAvatar(props: {
  name: string;
  url: string;
  circle?: boolean;
  class?: string;
  fallbackClass?: string;
}) {
  const shape = props.circle ? "rounded-full" : "rounded-md";

  return (
    <Avatar
      src={props.url || null}
      name={props.name || "商"}
      fallbackDelay={0}
      class={`overflow-hidden border border-border ${shape} ${
        props.class ?? "h-8 w-8"
      }`}
      fallbackClass={`items-center justify-center bg-muted font-semibold text-muted-foreground ${shape} ${
        props.fallbackClass ?? "text-xs"
      }`}
    />
  );
}
