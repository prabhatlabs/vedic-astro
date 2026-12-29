import { useEffect, useRef, useState } from "react";
import type { InsightDocument, InsightRequest } from "@vedic-astro/shared";
import type { ChartAnswer } from "../../../api/aiRequests.ts";
import { fetchAiAnswer, fetchAiAvailable, fetchAiPolish } from "../../../api/client.ts";
import { ORIGINAL_STYLE, friendlyAiError, isOriginal, styleKey, styleOptions, type StyleChoice } from "./readingAi.ts";

export type AskContext = { value: string; label: string };

export type AskTurn = {
  id: number;
  question: string;
  context: AskContext | null;
  answer?: ChartAnswer;
  error?: string;
};

type StyleState = { active: StyleChoice; pending?: StyleChoice; failed?: { choice: StyleChoice; message: string } };

// Kept outside the hook so rewrites survive leaving and returning to the page.
const styleCache = new WeakMap<InsightDocument, Map<string, InsightDocument>>();

export function useReadingAi(buildRequest: () => InsightRequest) {
  const [available, setAvailable] = useState(false);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [context, setContext] = useState<AskContext | null>(null);
  const [turns, setTurns] = useState<AskTurn[]>([]);
  const [styles, setStyles] = useState<Record<string, StyleState>>({});
  const nextId = useRef(0);
  const asking = useRef(false);
  const styleRequests = useRef<Record<string, number>>({});

  useEffect(() => {
    let live = true;
    void fetchAiAvailable().then((value) => live && setAvailable(value));
    return () => {
      live = false;
    };
  }, []);

  async function run(turn: AskTurn, earlier: AskTurn[]) {
    if (asking.current) return;
    asking.current = true;
    setTurns([...earlier, turn]);
    const history = earlier.flatMap((item) =>
      item.answer ? [{ question: item.context ? `(About: ${item.context.value}) ${item.question}` : item.question, answer: item.answer.answer }] : [],
    );
    let done: AskTurn;
    try {
      const answer = await fetchAiAnswer(buildRequest(), turn.question, { ...(turn.context ? { context: turn.context.value } : {}), history });
      done = { ...turn, answer };
    } catch (error) {
      done = { ...turn, error: friendlyAiError(error) };
    }
    asking.current = false;
    setTurns((current) => current.map((item) => (item.id === turn.id ? done : item)));
  }

  function ask(text: string, about: AskContext | null = context) {
    const question = text.trim();
    if (!question || asking.current) return;
    setDraft("");
    void run({ id: nextId.current++, question, context: about }, turns);
  }

  function retry(turn: AskTurn) {
    void run(
      { id: turn.id, question: turn.question, context: turn.context },
      turns.filter((item) => item.id !== turn.id),
    );
  }

  function styleFor(scope: string, source: InsightDocument | null) {
    const state: StyleState = styles[scope] ?? { active: ORIGINAL_STYLE };
    const cache = source ? styleCache.get(source) : undefined;
    const shown = cache?.get(styleKey(state.active)) ?? source;

    const update = (next: StyleState) => setStyles((current) => ({ ...current, [scope]: next }));

    async function choose(choice: StyleChoice) {
      if (!source) return;
      const ticket = (styleRequests.current[scope] ?? 0) + 1;
      styleRequests.current[scope] = ticket;
      const key = styleKey(choice);
      if (isOriginal(choice) || styleCache.get(source)?.has(key)) {
        update({ active: choice });
        return;
      }
      update({ active: state.active, pending: choice });
      try {
        const result = await fetchAiPolish(source, styleOptions(choice));
        const entries = styleCache.get(source) ?? new Map<string, InsightDocument>();
        entries.set(key, result);
        styleCache.set(source, entries);
        if (styleRequests.current[scope] === ticket) update({ active: choice });
      } catch (error) {
        if (styleRequests.current[scope] === ticket) update({ active: state.active, failed: { choice, message: friendlyAiError(error) } });
      }
    }

    return {
      ...state,
      document: shown,
      choose: (choice: StyleChoice) => void choose(choice),
      dismiss: () => update({ active: state.active }),
    };
  }

  return {
    available,
    styleFor,
    chat: {
      open,
      draft,
      setDraft,
      context,
      setContext,
      turns,
      busy: turns.some((turn) => !turn.answer && !turn.error),
      ask,
      retry: (turn: AskTurn) => retry(turn),
      show(about?: AskContext) {
        if (about) setContext(about);
        setOpen(true);
      },
      close: () => setOpen(false),
      clear() {
        setTurns([]);
        setContext(null);
        setDraft("");
      },
    },
  };
}

export type ReadingChat = ReturnType<typeof useReadingAi>["chat"];
export type ReadingStyleState = ReturnType<ReturnType<typeof useReadingAi>["styleFor"]>;
