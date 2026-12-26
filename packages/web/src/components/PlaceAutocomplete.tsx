import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { LuMapPin } from "react-icons/lu";
import { searchPlaces, type PlaceSuggestion } from "../api/places.ts";

type PlaceAutocompleteProps = {
  label: string;
  name: string;
  value: string;
  icon?: ReactNode;
  error?: string | undefined;
  hint?: string | undefined;
  onQueryChange: (value: string) => void;
  onSelect: (place: PlaceSuggestion) => void;
};

export function PlaceAutocomplete({
  label,
  name,
  value,
  icon,
  error,
  hint,
  onQueryChange,
  onSelect,
}: PlaceAutocompleteProps) {
  const fieldId = useId();
  const listId = `${fieldId}-list`;
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const query = value.trim();
    if (!open || query.length < 2) {
      setSuggestions([]);
      setLoading(false);
      setSearchError(null);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      setSearchError(null);
      void searchPlaces(query, controller.signal)
        .then((results) => {
          setSuggestions(results);
          setActiveIndex(0);
        })
        .catch((caught: unknown) => {
          if (controller.signal.aborted) return;
          setSuggestions([]);
          setSearchError(caught instanceof Error ? caught.message : "Place search failed.");
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 250);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [open, value]);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, []);

  function choose(place: PlaceSuggestion) {
    onSelect(place);
    setOpen(false);
    setSuggestions([]);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      setOpen(true);
      return;
    }
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (!suggestions.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + suggestions.length) % suggestions.length);
    } else if (event.key === "Enter") {
      const place = suggestions[activeIndex];
      if (place) {
        event.preventDefault();
        choose(place);
      }
    }
  }

  const showList = open && value.trim().length >= 2;

  return (
    <div ref={rootRef} className="grid min-w-0 w-full gap-1.5 text-sm">
      <label className="inline-flex items-center gap-1.5 font-medium text-primary-text" htmlFor={fieldId}>
        <span className="text-accent-text">{icon ?? <LuMapPin />}</span>
        {label}
      </label>
      <div className="relative">
        <LuMapPin className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secondary-fg" />
        <input
          id={fieldId}
          name={name}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          value={value}
          placeholder="Start typing a city or town"
          className={`w-full min-w-0 max-w-full rounded-xl border bg-surface-alt-bg/60 py-2.5 pl-9 pr-3 text-body-fg outline-none transition placeholder:text-secondary-fg/70 focus:border-accent-bg focus:ring-2 focus:ring-accent-soft ${
            error ? "border-danger" : "border-secondary-border"
          }`}
          onChange={(event) => {
            onQueryChange(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        {showList ? (
          <ul
            id={listId}
            role="listbox"
            className="absolute top-[calc(100%+0.25rem)] z-20 max-h-64 w-full overflow-auto rounded-xl border border-secondary-border bg-surface-bg py-1 shadow-popover"
          >
            {loading ? <li className="px-3 py-2 text-secondary-fg">Searching places...</li> : null}
            {!loading && searchError ? <li className="px-3 py-2 text-danger">{searchError}</li> : null}
            {!loading && !searchError && suggestions.length === 0 ? (
              <li className="px-3 py-2 text-secondary-fg">No matching places</li>
            ) : null}
            {!loading &&
              suggestions.map((place, index) => (
                <li key={place.id} role="option" aria-selected={index === activeIndex}>
                  <button
                    type="button"
                    className={`block w-full px-3 py-2 text-left ${
                      index === activeIndex ? "bg-secondary-bg text-body-fg" : "text-body-fg hover:bg-surface-alt-bg"
                    }`}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => choose(place)}
                  >
                    {place.label}
                  </button>
                </li>
              ))}
          </ul>
        ) : null}
      </div>
      {hint && !error ? <span className="text-xs text-secondary-fg">{hint}</span> : null}
      {error ? <span className="text-xs text-danger">{error}</span> : null}
    </div>
  );
}
