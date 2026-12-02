import { signal } from "nsh";
import { ToastManager } from "nsh/base";

export type ToastTone = "success" | "error" | "info";

export type ToastItem = {
  title: string;
  description?: string;
  tone: ToastTone;
};

const manager = new ToastManager();
const version = signal(0);

let nextId = 0;

function show(item: ToastItem): string {
  const id = `toast-${++nextId}`;
  manager.push(id, item, {
    timeout: item.tone === "error" ? 5000 : 3000,
  });
  version.update((value) => value + 1);
  return id;
}

function dismiss(id: string): void {
  if (manager.dismiss(id)) {
    version.update((value) => value + 1);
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
  success,
  error,
  info,
};
