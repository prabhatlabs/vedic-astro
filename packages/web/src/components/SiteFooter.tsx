import { Brand } from "./Brand.tsx";
import { Eyebrow } from "./Eyebrow.tsx";
import { List } from "./List.tsx";
import { Text } from "./Text.tsx";

const GENERATED = [
  "A kundli from your date, time and place of birth",
  "Planet positions using the Lahiri ayanamsa",
  "Whole-sign houses from your rising sign",
];

const PROVIDED = [
  "A portrait of your nature",
  "Answers on love, career, home, health and education",
  "Guidance on challenges and luck",
  "Daily, weekly, monthly and yearly horoscopes",
  "Full charts, panchang and dasha periods",
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-secondary-border/80 bg-surface-bg/20 backdrop-blur-xs">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)_minmax(0,1fr)] md:gap-10">
        <div className="grid gap-3">
          <Brand markClassName="h-10 w-10 text-xl" />
          <Text variant="description" className="max-w-sm">
            A free janam kundli explained in everyday language, with the full traditional chart whenever you want it.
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
