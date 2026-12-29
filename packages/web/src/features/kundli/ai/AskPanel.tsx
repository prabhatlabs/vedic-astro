import { useEffect, useRef, type FormEvent } from "react";
import type { HoroscopePeriod, InsightGuide } from "@vedic-astro/shared";
import { LuArrowUp, LuArrowUpRight, LuRotateCcw, LuSparkles, LuX } from "react-icons/lu";
import { Sheet } from "../../../components/Sheet.tsx";
import type { KundliTabId } from "../navigation.ts";
import { resolveSource, suggestionsFor, type SourceTarget } from "./readingAi.ts";
import type { AskTurn, ReadingChat } from "./useReadingAi.ts";

type AskPanelProps = {
  chat: ReadingChat;
  tab: KundliTabId;
  period: HoroscopePeriod;
  guide: InsightGuide | undefined;
  onSource: (target: SourceTarget) => void;
};

function Turn({ turn, guide, busy, onRetry, onSource }: { turn: AskTurn; guide: InsightGuide | undefined; busy: boolean; onRetry: () => void; onSource: AskPanelProps["onSource"] }) {
  const { answer } = turn;
  return (
    <li className="grid gap-3">
      <div className="ml-10 justify-self-end rounded-2xl rounded-br-sm bg-primary-bg px-4 py-2.5 text-sm leading-6 text-primary-fg">
        {turn.context ? <p className="text-xs leading-5 text-accent-soft">{turn.context.label}</p> : null}
        <p className="whitespace-pre-wrap break-words">{turn.question}</p>
      </div>
      {answer ? (
        <div className="mr-6 grid gap-3">
          <p className="whitespace-pre-wrap text-[0.95rem] leading-7 text-body-fg">{answer.answer}</p>
          {answer.grounded ? (
            <div>
              <p className="mb-1.5 text-xs text-secondary-fg">From your reading</p>
              <div className="flex flex-wrap gap-1.5">
                {answer.citations.map((citation) => {
                  const target = resolveSource(guide, citation);
                  return target ? (
                    <button
                      key={citation}
                      type="button"
                      onClick={() => onSource(target)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-accent-soft bg-surface-warm-bg px-2.5 py-1 text-left text-xs text-primary-text hover:border-accent"
                    >
                      {citation}
                      <LuArrowUpRight aria-hidden className="shrink-0 text-accent-text" />
                    </button>
                  ) : (
                    <span key={citation} className="rounded-xl bg-secondary-bg/70 px-2.5 py-1 text-xs text-secondary-fg">
                      {citation}
                    </span>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="text-xs text-secondary-fg">Your reading doesn't cover this directly.</p>
          )}
        </div>
      ) : turn.error ? (
        <div role="alert" className="mr-6 rounded-2xl border border-danger/25 bg-danger/5 px-4 py-3 text-sm text-body-fg">
          <p>{turn.error}</p>
          <button type="button" disabled={busy} onClick={onRetry} className="mt-1.5 inline-flex cursor-pointer items-center gap-1.5 font-medium text-primary-text hover:underline">
            <LuRotateCcw aria-hidden />
            Try again
          </button>
        </div>
      ) : (
        <div role="status" className="flex items-center gap-3 text-sm text-secondary-fg">
          <span aria-hidden className="flex gap-1">
            {[0, 150, 300].map((delay) => (
              <span key={delay} style={{ animationDelay: `${delay}ms` }} className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent-bg" />
            ))}
          </span>
          Reading your chart...
        </div>
      )}
    </li>
  );
}

export function AskPanel({ chat, tab, period, guide, onSource }: AskPanelProps) {
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const asked = new Set(chat.turns.map((turn) => turn.question));
  const empty = chat.turns.length === 0;
  const recent = new Set(chat.turns.filter((turn) => turn.context?.value === chat.context?.value).map((turn) => turn.question));
  const suggestions = suggestionsFor(tab, period, Boolean(chat.context))
    .filter((item) => !(chat.context ? recent : asked).has(item))
    .slice(0, empty ? 4 : 2);

  useEffect(() => {
    if (chat.open && !empty) end.current?.scrollIntoView({ block: "end" });
  }, [chat.open, chat.turns, empty]);

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    chat.ask(chat.draft);
  };

  return (
    <Sheet
      open={chat.open}
      onClose={chat.close}
      title="Ask about your reading"
      side="right"
      action={
        empty ? null : (
          <button
            type="button"
            disabled={chat.busy}
            onClick={chat.clear}
            className="cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium text-secondary-fg hover:bg-secondary-bg hover:text-primary-text disabled:opacity-50"
          >
            Clear
          </button>
        )
      }
      footer={
        <form onSubmit={submit} className="grid gap-2">
          {chat.context ? (
            <span className="inline-flex w-fit max-w-full items-center gap-1 rounded-full border border-accent-soft bg-surface-warm-bg py-1 pl-3 pr-1 text-xs text-primary-text">
              <span className="truncate">About: {chat.context.label}</span>
              <button
                type="button"
                aria-label="Remove context"
                onClick={() => {
                  chat.setContext(null);
                  input.current?.focus();
                }}
                className="grid h-5 w-5 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-secondary-bg"
              >
                <LuX aria-hidden />
              </button>
            </span>
          ) : null}
          <div className="flex items-end gap-2 rounded-2xl border border-secondary-border bg-surface-alt-bg p-1.5 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent-soft">
            <textarea
              ref={input}
              data-autofocus
              rows={1}
              maxLength={500}
              aria-label="Your question"
              placeholder={chat.context ? "Ask a follow-up..." : "Ask in your own words..."}
              value={chat.draft}
              onChange={(event) => chat.setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) submit(event);
              }}
              className="field-sizing-content max-h-32 min-w-0 flex-1 resize-none bg-transparent px-2.5 py-1.5 text-base text-body-fg outline-none! placeholder:text-secondary-fg/80 sm:text-sm"
            />
            <button
              type="submit"
              aria-label="Send"
              disabled={chat.busy || !chat.draft.trim()}
              className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-xl bg-primary-bg text-primary-fg hover:bg-primary-bg-hover disabled:cursor-default disabled:bg-secondary-bg disabled:text-secondary-fg"
            >
              <LuArrowUp aria-hidden />
            </button>
          </div>
          <p className="text-center text-[0.7rem] text-secondary-fg">AI answers are drawn from your reading and can be imperfect.</p>
        </form>
      }
    >
      <div className="grid gap-6">
        {empty ? (
          <div>
            <span className="grid h-11 w-11 place-items-center rounded-full bg-primary-bg text-accent-soft">
              <LuSparkles aria-hidden />
            </span>
            <h3 className="mt-4 text-3xl leading-tight text-primary-text">What would you like to know?</h3>
            <p className="mt-2 text-sm leading-6 text-body-fg">Ask anything about your reading in plain words. You can follow up, and this conversation stays here while you browse.</p>
          </div>
        ) : (
          <ol aria-live="polite" className="grid gap-6">
            {chat.turns.map((turn) => (
              <Turn key={turn.id} turn={turn} guide={guide} busy={chat.busy} onRetry={() => chat.retry(turn)} onSource={onSource} />
            ))}
          </ol>
        )}
        {!chat.busy && suggestions.length > 0 ? (
          <div className="grid gap-2">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-secondary-fg">{empty ? "Try asking" : "You could also ask"}</p>
            {suggestions.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  chat.ask(item);
                  input.current?.focus();
                }}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-secondary-border/80 bg-surface-bg px-4 py-2.5 text-left text-sm text-body-fg transition hover:border-accent hover:bg-surface-warm-bg hover:text-primary-text"
              >
                {item}
                <LuArrowUpRight aria-hidden className="shrink-0 text-accent-text" />
              </button>
            ))}
          </div>
        ) : null}
        <div ref={end} className="-mt-6" />
      </div>
    </Sheet>
  );
}
