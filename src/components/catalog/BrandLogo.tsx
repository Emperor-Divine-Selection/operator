import { Avatar } from "nsh/base";

export function BrandLogo(props: {
  name: string;
  url: string;
  class?: string;
  fallbackClass?: string;
}) {
  return (
    <Avatar
      src={props.url || null}
      name={props.name}
      fallbackDelay={0}
      class={`overflow-hidden rounded-md border border-border ${
        props.class ?? "h-8 w-8"
      }`}
      fallbackClass={`items-center justify-center rounded-md bg-muted font-semibold text-muted-foreground ${
        props.fallbackClass ?? "text-xs"
      }`}
    />
  );
}
