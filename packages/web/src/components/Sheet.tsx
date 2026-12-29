import { useEffect, useRef, type ReactNode } from "react";
import { LuX } from "react-icons/lu";

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** "right" is a right drawer on wider screens and full height on phones. */
  side?: "bottom" | "right";
  action?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
};

const SIDE_CLASS = {
  bottom: "mt-auto mb-0 max-h-[85dvh] w-full rounded-t-[1.35rem] border-t sm:m-auto sm:max-w-md sm:rounded-[1.35rem] sm:border",
  right: "sheet-side ml-auto mr-0 h-dvh max-h-dvh w-full sm:max-w-md sm:rounded-l-[1.35rem] sm:border-l",
};

export function Sheet({ open, onClose, title, side = "bottom", action, footer, children }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={`sheet max-w-none overflow-hidden border-secondary-border bg-surface-bg p-0 text-body-fg shadow-popover ${SIDE_CLASS[side]}`}
    >
      {open ? (
        <div className={`flex flex-col ${side === "right" ? "h-full" : "max-h-[85dvh]"}`}>
          <header className="flex items-center justify-between gap-3 border-b border-secondary-border/80 px-5 py-4">
            <h2 className="text-2xl text-primary-text">{title}</h2>
            <div className="flex items-center gap-1">
              {action}
              <button
                type="button"
                aria-label="Close"
                onClick={onClose}
                className="grid h-9 w-9 cursor-pointer place-items-center rounded-full text-secondary-fg hover:bg-secondary-bg hover:text-primary-text"
              >
                <LuX />
              </button>
            </div>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5">{children}</div>
          {footer ? <footer className="border-t border-secondary-border/80 p-4">{footer}</footer> : null}
        </div>
      ) : null}
    </dialog>
  );
}
