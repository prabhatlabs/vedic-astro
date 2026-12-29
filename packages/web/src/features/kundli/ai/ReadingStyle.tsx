import { LuCheck, LuWandSparkles, LuX } from "react-icons/lu";
import { Popover } from "../../../components/Popover.tsx";
import { ORIGINAL_STYLE, STYLE_LANGUAGES, STYLE_PRESETS, isOriginal, styleLabel } from "./readingAi.ts";
import type { ReadingStyleState } from "./useReadingAi.ts";

const LABEL = "mb-2 text-[0.7rem] font-medium uppercase tracking-[0.16em] text-secondary-fg";
const LINK = "cursor-pointer font-medium text-primary-text underline-offset-4 hover:underline";

export function ReadingStyleMenu({ style }: { style: ReadingStyleState }) {
  const current = style.pending ?? style.active;
  return (
    <Popover
      title="Reading style"
      trigger={
        <>
          <LuWandSparkles aria-hidden className="text-accent-text" />
          Reading style
        </>
      }
    >
      {(close) => (
        <div className="grid gap-4">
          <div role="group" aria-label="Style">
            <p className={LABEL}>Style</p>
            <div className="grid gap-0.5">
              {STYLE_PRESETS.map((preset) => {
                const selected = preset.id === current.preset;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      style.choose({ ...current, preset: preset.id });
                      close();
                    }}
                    className={`flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left ${selected ? "bg-secondary-bg" : "hover:bg-surface-alt-bg"}`}
                  >
                    <span>
                      <span className="block text-sm font-medium text-primary-text">{preset.label}</span>
                      <span className="block text-xs text-secondary-fg">{preset.hint}</span>
                    </span>
                    {selected ? <LuCheck aria-hidden className="text-primary-text" /> : null}
                  </button>
                );
              })}
            </div>
          </div>
          <div role="group" aria-label="Language" className="border-t border-secondary-border/70 pt-4">
            <p className={LABEL}>Language</p>
            <div className="grid grid-cols-3 gap-1.5">
              {STYLE_LANGUAGES.map((language) => {
                const selected = language.id === current.language;
                return (
                  <button
                    key={language.id}
                    type="button"
                    lang={language.lang}
                    aria-pressed={selected}
                    onClick={() => {
                      style.choose({ ...current, language: language.id });
                      close();
                    }}
                    className={`cursor-pointer rounded-full border px-2 py-1.5 text-sm ${
                      selected ? "border-primary-bg bg-primary-bg text-primary-fg" : "border-secondary-border text-body-fg hover:border-accent"
                    }`}
                  >
                    {language.label}
                  </button>
                );
              })}
            </div>
          </div>
          <p className="text-xs leading-5 text-secondary-fg">AI rewords your reading and keeps its meaning.</p>
        </div>
      )}
    </Popover>
  );
}

export function ReadingStyleBar({ style }: { style: ReadingStyleState }) {
  const { active, pending, failed } = style;
  const bar = "flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border px-4 py-2.5 text-sm text-body-fg";
  return (
    <div aria-live="polite" className="empty:hidden">
      {pending ? (
        <div className={`${bar} border-accent-soft bg-surface-warm-bg`}>
          <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-accent-soft border-t-primary-text" />
          <span className="flex-1">Rewriting your reading: {styleLabel(pending)}...</span>
          <button type="button" className={LINK} onClick={() => style.choose(active)}>
            Cancel
          </button>
        </div>
      ) : failed ? (
        <div role="alert" className={`${bar} border-danger/25 bg-surface-bg`}>
          <span className="min-w-48 flex-1">We couldn't apply that style. {failed.message}</span>
          <button type="button" className={LINK} onClick={() => style.choose(failed.choice)}>
            Try again
          </button>
          <button type="button" aria-label="Dismiss" onClick={style.dismiss} className="cursor-pointer p-1 text-secondary-fg hover:text-primary-text">
            <LuX aria-hidden />
          </button>
        </div>
      ) : isOriginal(active) ? null : (
        <div className={`${bar} border-accent-soft bg-surface-warm-bg`}>
          <LuWandSparkles aria-hidden className="text-accent-text" />
          <span className="flex-1">
            Reading style: <span className="font-medium text-primary-text">{styleLabel(active)}</span>
          </span>
          <button type="button" className={LINK} onClick={() => style.choose(ORIGINAL_STYLE)}>
            Show original
          </button>
        </div>
      )}
    </div>
  );
}
