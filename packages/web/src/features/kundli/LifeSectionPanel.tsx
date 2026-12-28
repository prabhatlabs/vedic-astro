import { useState } from "react";
import {
  HOROSCOPE_PERIODS,
  RASHIS,
  type ChartResult,
  type HoroscopePeriod,
  type ProductId,
} from "@vedic-astro/shared";
import { LuBriefcase, LuChevronDown, LuChevronUp, LuHeart, LuHourglass, LuOrbit, LuStore } from "react-icons/lu";
import { Button } from "../../components/Button.tsx";
import { Card } from "../../components/Card.tsx";
import { Heading } from "../../components/Heading.tsx";
import { Text } from "../../components/Text.tsx";
import { DataTable } from "../../components/DataTable.tsx";
import { EmptyState } from "../../components/EmptyState.tsx";
import { IconBadge } from "../../components/IconBadge.tsx";
import { KeyValueGrid } from "../../components/KeyValueGrid.tsx";
import { List } from "../../components/List.tsx";
import { ListCard } from "../../components/ListCard.tsx";
import { SegmentedControl } from "../../components/SegmentedControl.tsx";
import { formatDateTime } from "../../lib/format.ts";
import { formatInsightText } from "../../lib/insightFormat.ts";
import { GRAHA_GLYPH, GRAHA_LABEL, RASHI_LABEL } from "../../lib/labels.ts";
import {
  formatDashaFocus,
  formatHouseSummary,
  formatOccupants,
  grahaPlacement,
  houseFromRashi,
  houseOccupants,
  upcomingMahadashas,
} from "./chartFacts.ts";
import { InsightReading } from "./InsightReading.tsx";
import { useKundliSession } from "./session.tsx";

export type LifeSectionId = "career" | "marriage" | "business" | "future" | "horoscope";

const SECTION_PRODUCT: Record<LifeSectionId, ProductId> = {
  career: "career",
  marriage: "love",
  business: "business",
  future: "dasha_phal",
  horoscope: "horoscope",
};

const SECTION_COPY: Record<LifeSectionId, { factsTitle: string; eyebrow: string; icon: typeof LuBriefcase }> = {
  career: {
    factsTitle: "Career facts",
    eyebrow: "Career",
    icon: LuBriefcase,
  },
  marriage: {
    factsTitle: "Marriage facts",
    eyebrow: "Marriage",
    icon: LuHeart,
  },
  business: {
    factsTitle: "Business facts",
    eyebrow: "Business",
    icon: LuStore,
  },
  future: {
    factsTitle: "Future timing facts",
    eyebrow: "Future",
    icon: LuHourglass,
  },
  horoscope: {
    factsTitle: "Horoscope facts",
    eyebrow: "Horoscope",
    icon: LuOrbit,
  },
};

const PERIOD_OPTIONS = HOROSCOPE_PERIODS.map((period) => ({
  value: period,
  label: period.charAt(0).toUpperCase() + period.slice(1),
}));

function houseItems(chart: ChartResult, house: number, label: string) {
  return [
    { label: `${label} rashi and lord`, value: formatHouseSummary(chart, house) },
    { label: `${label} occupants`, value: formatOccupants(houseOccupants(chart, house)) },
  ];
}

function CareerFacts({ chart }: { chart: ChartResult }) {
  return (
    <KeyValueGrid
      items={[
        ...houseItems(chart, 10, "10th house"),
        { label: "D10 lagna", value: chart.charts.D10?.ascendant.rashi ? RASHI_LABEL[chart.charts.D10.ascendant.rashi] : "Not available" },
        { label: "Current dasha", value: formatDashaFocus(chart) },
      ]}
    />
  );
}

function MarriageFacts({ chart }: { chart: ChartResult }) {
  const shukra = grahaPlacement(chart, "Shukra");
  const mangala = grahaPlacement(chart, "Mangala");
  const moon = grahaPlacement(chart, "Chandra");
  const mangalaFromMoon =
    mangala && moon ? houseFromRashi(moon.rashi, mangala.rashi, RASHIS) : null;
  const mangalaFromShukra =
    mangala && shukra ? houseFromRashi(shukra.rashi, mangala.rashi, RASHIS) : null;

  return (
    <KeyValueGrid
      items={[
        ...houseItems(chart, 7, "7th house"),
        { label: "D9 lagna", value: chart.charts.D9?.ascendant.rashi ? RASHI_LABEL[chart.charts.D9.ascendant.rashi] : "Not available" },
        {
          label: "Shukra",
          value: shukra
            ? `${RASHI_LABEL[shukra.rashi]} · house ${shukra.house ?? "—"} · ${shukra.nakshatra}`
            : "Not available",
        },
        {
          label: "Mangala from Lagna, Chandra, Shukra",
          value:
            mangala && mangalaFromMoon && mangalaFromShukra
              ? `House ${mangala.house ?? "—"} / ${mangalaFromMoon} / ${mangalaFromShukra}`
              : "Not available",
        },
        { label: "Current dasha", value: formatDashaFocus(chart) },
      ]}
    />
  );
}

function BusinessFacts({ chart }: { chart: ChartResult }) {
  return (
    <KeyValueGrid
      items={[
        ...houseItems(chart, 2, "2nd house"),
        ...houseItems(chart, 7, "7th house"),
        ...houseItems(chart, 10, "10th house"),
        ...houseItems(chart, 11, "11th house"),
        { label: "D10 lagna", value: chart.charts.D10?.ascendant.rashi ? RASHI_LABEL[chart.charts.D10.ascendant.rashi] : "Not available" },
        { label: "Current dasha", value: formatDashaFocus(chart) },
      ]}
    />
  );
}

function FutureFacts({ chart }: { chart: ChartResult }) {
  const timeZone = chart.birth_input.timezone;
  const periods = upcomingMahadashas(chart);

  return (
    <div className="grid gap-4">
      <KeyValueGrid
        items={[
          { label: "Moon nakshatra", value: `${chart.dashas.moon_nakshatra} · ${GRAHA_LABEL[chart.dashas.moon_nakshatra_lord]}` },
          { label: "Current dasha", value: formatDashaFocus(chart) },
        ]}
      />
      <List gap="md">
        {periods.map((period) => (
          <ListCard
            key={period.id}
            icon={
              <IconBadge className="h-8 w-8">
                <span className="font-display text-base leading-none">{GRAHA_GLYPH[period.lord]}</span>
              </IconBadge>
            }
            title={`${GRAHA_LABEL[period.lord]} mahadasha${period.current ? " · current" : ""}`}
            description={`${formatDateTime(period.start, timeZone)} – ${formatDateTime(period.end, timeZone)}`}
          />
        ))}
      </List>
    </div>
  );
}

function HoroscopeFacts({ chart, period }: { chart: ChartResult; period: HoroscopePeriod }) {
  const moon = grahaPlacement(chart, "Chandra");
  const transits = chart.transits?.grahas ?? [];

  return (
    <div className="grid gap-4">
      <KeyValueGrid
        items={[
          { label: "Lagna rashi", value: RASHI_LABEL[chart.lagna.rashi] },
          { label: "Moon rashi", value: moon ? RASHI_LABEL[moon.rashi] : "Not available" },
          { label: "Selected period", value: period.charAt(0).toUpperCase() + period.slice(1) },
          { label: "Current dasha", value: formatDashaFocus(chart) },
        ]}
      />
      {transits.length > 0 ? (
        <DataTable
          rows={transits}
          rowKey={(row) => row.graha}
          columns={[
            { key: "graha", header: "Graha", render: (row) => `${GRAHA_GLYPH[row.graha]} ${GRAHA_LABEL[row.graha]}` },
            { key: "rashi", header: "Transit rashi", render: (row) => RASHI_LABEL[row.rashi] },
            { key: "lagna", header: "House from Lagna", render: (row) => String(row.house_from_lagna) },
            { key: "moon", header: "House from Moon", render: (row) => String(row.house_from_moon) },
            { key: "nakshatra", header: "Nakshatra", render: (row) => row.nakshatra },
          ]}
        />
      ) : (
        <EmptyState variant="inline" message="Current transits were not calculated for this chart." />
      )}
    </div>
  );
}

export function LifeSectionPanel({ chart, section }: { chart: ChartResult; section: LifeSectionId }) {
  const { getInsight, insightLoading } = useKundliSession();
  const [period, setPeriod] = useState<HoroscopePeriod>("daily");
  const [showDetails, setShowDetails] = useState(false);
  const product = SECTION_PRODUCT[section];
  const insightPeriod = section === "horoscope" ? period : undefined;
  const copy = SECTION_COPY[section];
  const SectionIcon = copy.icon;

  const insight = getInsight(product, insightPeriod);
  const timeZone = chart.birth_input.timezone;

  return (
    <div className="grid gap-5">
      {section === "horoscope" ? (
        <SegmentedControl label="Period" value={period} options={PERIOD_OPTIONS} onChange={setPeriod} />
      ) : null}

      <Card title={`${copy.eyebrow} in simple words`} icon={<SectionIcon />}>
        {insight ? (
          <div className="grid gap-4">
            <Heading as="h3" size="sub">
              {formatInsightText(insight.tldr.headline, timeZone)}
            </Heading>
            <div className="grid gap-3 sm:grid-cols-2">
              {insight.tldr.points.map((item) => (
                <article
                  key={item.topic}
                  className="rounded-xl border border-secondary-border/80 bg-surface-alt-bg/70 px-4 py-3"
                >
                  <Heading as="h4" size="sub" className="text-xl">
                    {formatInsightText(item.topic, timeZone)}
                  </Heading>
                  <Text variant="body" className="mt-2">
                    {formatInsightText(item.body, timeZone)}
                  </Text>
                </article>
              ))}
            </div>
            <div>
              <Button type="button" variant="secondary" onClick={() => setShowDetails((value) => !value)}>
                {showDetails ? <LuChevronUp /> : <LuChevronDown />}
                {showDetails ? "Show less" : "More details"}
              </Button>
            </div>
          </div>
        ) : (
          <Text variant="body">{insightLoading ? "Preparing this summary..." : "This summary is being prepared."}</Text>
        )}
      </Card>

      <Card title={copy.factsTitle} icon={<SectionIcon />}>
        {section === "career" ? <CareerFacts chart={chart} /> : null}
        {section === "marriage" ? <MarriageFacts chart={chart} /> : null}
        {section === "business" ? <BusinessFacts chart={chart} /> : null}
        {section === "future" ? <FutureFacts chart={chart} /> : null}
        {section === "horoscope" ? <HoroscopeFacts chart={chart} period={period} /> : null}
      </Card>

      {showDetails ? (
        <InsightReading
          insight={insight}
          insightLoading={insightLoading}
          timeZone={timeZone}
          eyebrow={`${copy.eyebrow} — more details`}
        />
      ) : null}
    </div>
  );
}
