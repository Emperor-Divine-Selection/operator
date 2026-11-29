import { setColorScheme, signal, Storage } from "nsh";

export type ThemeMode = "light" | "dark";

const STORAGE_KEY = "operator.theme";
const mode = signal<ThemeMode>("dark");

let initialized = false;

function apply(next: ThemeMode): void {
  mode.set(next);
  setColorScheme(next);
}

async function init(): Promise<void> {
  if (initialized) {
    return;
  }
  initialized = true;

  try {
    const saved = await Storage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") {
      apply(saved);
      return;
    }
  } catch {
    // 读不到存储就用默认值
  }

  apply(mode());
}

function setMode(next: ThemeMode): void {
  apply(next);
  void Storage.setItem(STORAGE_KEY, next).catch(() => {
    // 存不下主题不影响当前会话
  });
}

function toggle(): void {
  setMode(mode() === "dark" ? "light" : "dark");
}

export const theme = {
  mode,
  init,
  setMode,
  toggle,
};
