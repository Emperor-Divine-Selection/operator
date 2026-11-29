import { colorScheme, Image } from "nsh";
import type { ImageAsset } from "nsh";

type IconTone = "primary" | "accent" | "muted" | "foreground" | "danger";

const COLORS: Record<IconTone, { light: string; dark: string }> = {
  primary: { light: "#0f8fa0", dark: "#52e5ff" },
  accent: { light: "#6d4aff", dark: "#a78bfa" },
  muted: { light: "#6f657f", dark: "#8b86ad" },
  foreground: { light: "#221a33", dark: "#e9e6ff" },
  danger: { light: "#b8324f", dark: "#ff5c7a" },
};

export function Icon(props: { src: ImageAsset; size?: number; tone?: IconTone }) {
  const tone = props.tone ?? "muted";
  const size = props.size ?? 16;

  return (
    <Image
      src={props.src}
      style={{
        width: size,
        height: size,
        alignSelf: "center",
        tintColor:
          colorScheme() === "dark" ? COLORS[tone].dark : COLORS[tone].light,
      }}
    />
  );
}
