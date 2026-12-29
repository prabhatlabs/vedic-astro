import { Brand } from "./Brand.tsx";
import { Eyebrow } from "./Eyebrow.tsx";
import { List } from "./List.tsx";
import { Text } from "./Text.tsx";

const GENERATED = [
  "Sidereal janam kundli from date, time, and place of birth",
  "Lahiri ayanamsa planetary positions",
  "Whole-sign houses counted from the lagna",
];

const PROVIDED = [
  "Birth panchang, avakhada, and nama-akshara",
  "North and South Indian charts with vargas",
  "Vimshottari dasha periods",
  "Career, marriage, business, future, and horoscope sections",
  "A free traditional report from the same kundli",
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-secondary-border/80 bg-page-bg/90">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)_minmax(0,1fr)] md:gap-10">
        <div className="grid gap-3">
          <Brand markClassName="h-10 w-10 text-xl" />
          <Text variant="description" className="max-w-sm">
            A free Parashari kundli generated from the birth moment, then opened into the traditional sections of the
            same chart.
          </Text>
        </div>

        <div>
          <Eyebrow variant="label">What we generate</Eyebrow>
          <List className="mt-3">
            {GENERATED.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </List>
        </div>

        <div>
          <Eyebrow variant="label">What you receive</Eyebrow>
          <List className="mt-3">
            {PROVIDED.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </List>
        </div>
      </div>
      <div className="border-t border-secondary-border/70">
        <Text variant="small" className="mx-auto max-w-7xl px-4 py-4 text-center leading-5 sm:px-6">
          Interpretations follow traditional Parashari practice. They are guidance from the calculated kundli, not
          scientific forecasts.
        </Text>
      </div>
    </footer>
  );
}
