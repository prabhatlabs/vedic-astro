import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "./Button.tsx";
import { Sheet } from "./Sheet.tsx";

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const list = window.matchMedia(query);
    const update = () => setMatches(list.matches);
    update();
    list.addEventListener("change", update);
    return () => list.removeEventListener("change", update);
  }, [query]);
  return matches;
}

type PopoverProps = {
  title: string;
  trigger: ReactNode;
  children: (close: () => void) => ReactNode;
};

/** Anchored panel on wider screens, bottom sheet on phones. */
export function Popover({ title, trigger, children }: PopoverProps) {
  const [open, setOpen] = useState(false);
  const wide = useMediaQuery("(min-width: 640px)");
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const close = () => {
    setOpen(false);
    if (wide) root.current?.querySelector("button")?.focus();
  };

  useEffect(() => {
    if (!open || !wide) return;
    panel.current?.querySelector("button")?.focus({ preventScroll: true });
    panel.current?.scrollIntoView({ block: "nearest" });
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, wide]);

  return (
    <div
      ref={root}
      className="relative"
      onBlur={(event) => {
        if (wide && event.relatedTarget && !root.current?.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <Button type="button" variant="secondary" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}>
        {trigger}
      </Button>
      {wide ? (
        open ? (
          <div
            ref={panel}
            role="dialog"
            aria-label={title}
            className="absolute right-0 scroll-mb-4 top-full z-30 mt-2 w-80 rounded-2xl border border-secondary-border bg-surface-bg p-4 shadow-popover"
          >
            {children(close)}
          </div>
        ) : null
      ) : (
        <Sheet open={open} onClose={() => setOpen(false)} title={title}>
          {children(close)}
        </Sheet>
      )}
    </div>
  );
}
