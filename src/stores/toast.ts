import { ToastManager, type ToastMotion } from "nsh/base";
import { signal } from "nsh";

export type ToastTone = "success" | "error" | "info";

export type ToastItem = {
  title: string;
  description?: string;
  tone: ToastTone;
};

/** 与 ToastStack 共用，避免 manager 和布局的节奏不一致。 */
export const TOAST_MOTION: ToastMotion = {
  duration: 300,
  exitDuration: 300,
  collapsedPeek: 14,
  expandedGap: 10,
  collapsedScaleStep: 0.04,
  collapsedVisible: 3,
};

const TONE_TIMEOUT: Record<ToastTone, number> = {
  success: 3200,
  info: 4200,
  error: 6000,
};

const manager = new ToastManager(TOAST_MOTION);
const version = signal(0);

let nextId = 0;

function show(item: ToastItem): string {
  const id = `toast-${++nextId}`;
  manager.push(id, item, { timeout: TONE_TIMEOUT[item.tone] });
  version.update((value) => value + 1);
  return id;
}

function dismiss(id: string): void {
  if (manager.dismiss(id)) {
    version.update((value) => value + 1);
  }
}

function dismissNewest(): void {
  const entries = manager.entries();

  for (let index = entries.length - 1; index >= 0; index -= 1) {
    const entry = entries[index];
    if (entry.status !== "ending") {
      dismiss(entry.id);
      return;
    }
  }
}

function success(title: string, description?: string): string {
  return show({ title, description, tone: "success" });
}

function error(title: string, description?: string): string {
  return show({ title, description, tone: "error" });
}

function info(title: string, description?: string): string {
  return show({ title, description, tone: "info" });
}

export const toast = {
  manager,
  version,
  show,
  dismiss,
  dismissNewest,
  success,
  error,
  info,
};
