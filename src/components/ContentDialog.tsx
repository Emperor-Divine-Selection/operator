import type { JSX } from "nsh";
import { Dialog } from "nsh/base";

/** 与 Sidebar / TopBar 的实际尺寸保持一致。 */
const SIDEBAR_WIDTH = 232;
const TOPBAR_HEIGHT = 64;

/**
 * 内容区模态框：遮罩只盖住侧栏和顶栏之外的内容区。
 * 弹层本身仍用 NSH Dialog，保留 Esc、遮罩点击和焦点管理。
 */
export function ContentDialog(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  closeOnEscape?: boolean;
  closeOnBackdropPress?: boolean;
  widthClass?: string;
  class?: string;
  children?: JSX.Element;
}) {
  return (
    <Dialog
      open={props.open}
      onOpenChange={(event) => props.onOpenChange(event.open)}
      closeOnEscape={props.closeOnEscape}
      closeOnBackdropPress={props.closeOnBackdropPress}
      animation="none"
      backdropClass="bg-black/60"
      backdropStyle={{
        marginLeft: SIDEBAR_WIDTH,
        marginTop: TOPBAR_HEIGHT,
      }}
      class={`m-auto ${
        props.widthClass ?? "w-[420px]"
      } translate-x-[116px] translate-y-[32px] ${props.class ?? ""}`}
    >
      {props.children}
    </Dialog>
  );
}
