import { useState } from "react";
import { HOROSCOPE_PERIODS, type HoroscopePeriod } from "@vedic-astro/shared";
import { Heading } from "../../components/Heading.tsx";
import { SegmentedControl } from "../../components/SegmentedControl.tsx";
import { Text } from "../../components/Text.tsx";
import { titleCase } from "../../lib/format.ts";
import { GuideDisclaimer, GuidePending, ReadingGrid } from "./GuideCategoryPanel.tsx";
import { useKundliSession } from "./session.tsx";

const OPTIONS = HOROSCOPE_PERIODS.map((value) => ({ value, label: titleCase(value) }));

export function HoroscopePanel() {
  const { getInsight } = useKundliSession();
  const [period, setPeriod] = useState<HoroscopePeriod>("daily");
  const guide = getInsight("horoscope", period)?.guide;
  if (!guide) return <GuidePending />;

  return (
    <div className="grid gap-5">
      <div className="flex justify-center">
        <SegmentedControl value={period} options={OPTIONS} onChange={setPeriod} />
      </div>
      <div className="text-center">
        <Heading as="h2" size="feature">
          {guide.headline}
        </Heading>
        <Text variant="lead" className="mt-2">
          {guide.intro}
        </Text>
      </div>
      <ReadingGrid readings={guide.readings} />
      <GuideDisclaimer text={guide.disclaimer} />
    </div>
  );
}
