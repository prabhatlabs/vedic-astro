import type { ReactNode } from "react";
import type { InsightDocument, InsightSection } from "@vedic-astro/shared";
import {
  LuCircleAlert,
  LuGem,
  LuHourglass,
  LuOrbit,
  LuScrollText,
  LuShield,
  LuSparkles,
  LuStar,
  LuSun,
} from "react-icons/lu";
import { Badge } from "../../components/Badge.tsx";
import { BulletList } from "../../components/BulletList.tsx";
import { Card } from "../../components/Card.tsx";
import { Eyebrow } from "../../components/Eyebrow.tsx";
import { Heading } from "../../components/Heading.tsx";
import { KeyValueGrid } from "../../components/KeyValueGrid.tsx";
import { Text } from "../../components/Text.tsx";
import { formatInsightText } from "../../lib/insightFormat.ts";

type InsightReadingProps = {
  insight: InsightDocument | null;
  insightLoading: boolean;
  timeZone: string;
  eyebrow: string;
};

function formatGemRole(role: string): string {
  return role.charAt(0).toUpperCase() + role.slice(1);
}

const PLANET_ENGLISH: Record<string, string> = {
  Surya: "Sun",
  Chandra: "Moon",
  Mangala: "Mars",
  Budha: "Mercury",
  Guru: "Jupiter",
  Shukra: "Venus",
  Shani: "Saturn",
  Rahu: "Rahu",
  Ketu: "Ketu",
};

const SIGN_ENGLISH: Record<string, string> = {
  Mesha: "Aries",
  Vrishabha: "Taurus",
  Mithuna: "Gemini",
  Karka: "Cancer",
  Simha: "Leo",
  Kanya: "Virgo",
  Tula: "Libra",
  Vrishchika: "Scorpio",
  Dhanu: "Sagittarius",
  Makara: "Capricorn",
  Kumbha: "Aquarius",
  Meena: "Pisces",
};

function englishPlanet(value: string): string {
  return PLANET_ENGLISH[value] ?? value;
}

function englishSign(value: string): string {
  return SIGN_ENGLISH[value] ?? value;
}

function confidenceLabel(confidence: string): string {
  if (confidence === "low") return "Less certain";
  if (confidence === "high") return "Clearer reading";
  return "Balanced reading";
}

function yogaToneLabel(tone: string): string {
  if (tone === "supportive") return "Supportive pattern";
  if (tone === "challenging") return "Challenging pattern";
  return "Mixed pattern";
}

const SOURCE_KIND_LABEL: Record<string, string> = {
  classical: "Classical tradition",
  calculation: "Calculation",
  modern: "Plain-language summary",
};

function sectionIcon(section: InsightSection): ReactNode {
  switch (section.kind) {
    case "overview":
      return <LuSparkles />;
    case "ascendant":
      return <LuSun />;
    case "planets":
      return <LuOrbit />;
    case "dashas":
      return <LuHourglass />;
    case "yogas":
      return <LuStar />;
    case "doshas":
      return <LuShield />;
    case "gemstones":
      return <LuGem />;
    default:
      return <LuScrollText />;
  }
}

function Subsection({ title, body, timeZone }: { title: string; body: string; timeZone: string }) {
  return (
    <article className="rounded-xl border border-secondary-border/80 bg-surface-alt-bg/70 px-4 py-3">
      <Heading as="h4" size="sub" className="text-xl">
        {formatInsightText(title, timeZone)}
      </Heading>
      <Text variant="body" className="mt-2">
        {formatInsightText(body, timeZone)}
      </Text>
    </article>
  );
}

function SectionContent({ section, timeZone }: { section: InsightSection; timeZone: string }) {
  switch (section.kind) {
    case "overview":
      return (
        <div className="grid gap-3">
          {section.paragraphs.map((paragraph, index) => (
            <Text key={index} variant="body">
              {formatInsightText(paragraph, timeZone)}
            </Text>
          ))}
        </div>
      );
    case "ascendant":
      return (
        <div className="grid gap-4">
          <Text variant="caption">
            {englishSign(section.rashi)} rising · ruled by {englishPlanet(section.lord)}
          </Text>
          <div className="grid gap-3 sm:grid-cols-2">
            {section.subsections.map((item) => (
              <Subsection key={item.title} title={item.title} body={item.body} timeZone={timeZone} />
            ))}
          </div>
        </div>
      );
    case "planets":
      return (
        <div className="grid gap-3 lg:grid-cols-2">
          {section.items.map((item) => (
            <article
              key={item.graha}
              className="rounded-xl border border-secondary-border/80 bg-surface-alt-bg/70 px-4 py-3"
            >
              <div className="flex items-start justify-between gap-3">
                <Heading as="h4" size="sub" className="text-xl">
                  {englishPlanet(item.graha)}
                </Heading>
                <Badge tone="secondary">{confidenceLabel(item.confidence)}</Badge>
              </div>
              <Text variant="caption" className="mt-1">
                {englishSign(item.rashi)}
                {item.house !== null ? ` · life area ${item.house}` : ""} · birth star {formatInsightText(item.nakshatra, timeZone)} part {item.pada}
                {item.retrograde ? " · appears backward" : ""}
                {item.dignity.length > 0 ? ` · ${item.dignity.map((label) => formatInsightText(label, timeZone)).join(", ")}` : ""}
              </Text>
              <Text variant="body" className="mt-2">
                {formatInsightText(item.reading, timeZone)}
              </Text>
            </article>
          ))}
        </div>
      );
    case "dashas":
      return (
        <div className="grid gap-3">
          {section.items.map((item) => (
            <article
              key={`${item.lord}-${item.start}`}
              className="rounded-xl border border-secondary-border/80 bg-surface-alt-bg/70 px-4 py-3"
            >
              <div className="flex items-start justify-between gap-3">
                <Heading as="h4" size="sub" className="text-xl">
                  {englishPlanet(item.lord)} life phase
                </Heading>
                {item.current ? <Badge tone="accent">Current</Badge> : null}
              </div>
              <Text variant="caption" className="mt-1">
                {formatInsightText(item.start, timeZone)} – {formatInsightText(item.end, timeZone)}
              </Text>
              <Text variant="body" className="mt-2">
                {formatInsightText(item.reading, timeZone)}
              </Text>
            </article>
          ))}
        </div>
      );
    case "yogas":
      return section.items.length === 0 ? (
        <Text variant="description">No implemented yoga combination is marked present in this chart.</Text>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {section.items.map((item) => (
            <article
              key={item.rule_id}
              className="rounded-xl border border-secondary-border/80 bg-surface-alt-bg/70 px-4 py-3"
            >
              <div className="flex items-start justify-between gap-3">
                <Heading as="h4" size="sub" className="text-xl">
                  {formatInsightText(item.name, timeZone)}
                </Heading>
                <div className="flex flex-col items-end gap-1">
                  <Badge tone={item.status === "present" ? "success" : "secondary"}>
                    {item.status === "present" ? "Present" : formatInsightText(item.status, timeZone)}
                  </Badge>
                  <Badge tone={item.tone === "supportive" ? "success" : item.tone === "challenging" ? "accent" : "secondary"}>
                    {yogaToneLabel(item.tone)}
                  </Badge>
                </div>
              </div>
              <Text variant="caption" className="mt-2 block">
                {formatInsightText(item.definition, timeZone)}
              </Text>
              <Text variant="body" className="mt-2">
                {formatInsightText(item.effect, timeZone)}
              </Text>
            </article>
          ))}
        </div>
      );
    case "doshas":
      return (
        <div className="grid gap-3 lg:grid-cols-2">
          {section.items.map((item, index) => (
            <article
              key={`${item.key}-${item.name}-${index}`}
              className="rounded-xl border border-secondary-border/80 bg-surface-alt-bg/70 px-4 py-3"
            >
              <div className="flex items-start justify-between gap-3">
                <Heading as="h4" size="sub" className="text-xl">
                  {formatInsightText(item.name, timeZone)}
                </Heading>
                <Badge tone="secondary">{formatInsightText(item.status, timeZone)}</Badge>
              </div>
              <Text variant="body" className="mt-2">
                {formatInsightText(item.reading, timeZone)}
              </Text>
            </article>
          ))}
        </div>
      );
    case "gemstones":
      return (
        <div className="grid gap-3 lg:grid-cols-3">
          {section.items.map((item) => (
            <article
              key={item.role}
              className="flex flex-col rounded-xl border border-secondary-border/80 bg-surface-alt-bg/70 px-4 py-3"
            >
              <Badge tone="accent">{formatGemRole(formatInsightText(item.role, timeZone))}</Badge>
              <Heading as="h4" size="sub" className="mt-2 text-xl">
                {formatInsightText(item.gemstone, timeZone)}
              </Heading>
              <Text variant="caption" className="mt-1 block">
                {formatInsightText(item.title, timeZone)}
              </Text>
              <Text variant="body" className="mt-3">
                {formatInsightText(item.rationale, timeZone)}
              </Text>
              {item.note ? (
                <Text variant="small" className="mt-3">
                  <span className="font-medium text-primary-text">Note:</span>{" "}
                  {formatInsightText(item.note, timeZone)}
                </Text>
              ) : null}
              <Text variant="small" className="mt-3">
                <span className="font-medium text-primary-text">Wear:</span>{" "}
                {formatInsightText(item.how_to_wear, timeZone)}
              </Text>
              <Text variant="small" className="mt-2">
                <span className="font-medium text-primary-text">Mantra:</span>{" "}
                {formatInsightText(item.mantra, timeZone)}
              </Text>
            </article>
          ))}
        </div>
      );
    case "paragraphs":
      return (
        <div className="grid gap-4">
          {section.items.map((item, index) => (
            <article key={`${item.heading ?? "paragraph"}-${index}`}>
              {item.heading ? (
                <Heading as="h4" size="sub" className="text-xl">
                  {formatInsightText(item.heading, timeZone)}
                </Heading>
              ) : null}
              <Text variant="body" className={item.heading ? "mt-2" : ""}>
                {formatInsightText(item.body, timeZone)}
              </Text>
            </article>
          ))}
        </div>
      );
    case "subsections":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          {section.items.map((item) => (
            <Subsection key={item.title} title={item.title} body={item.body} timeZone={timeZone} />
          ))}
        </div>
      );
    case "facts":
      return (
        <KeyValueGrid
          items={section.items.map((item) => ({
            label: formatInsightText(item.label, timeZone),
            value: formatInsightText(item.value, timeZone),
          }))}
        />
      );
  }
}

export function InsightReading({ insight, insightLoading, timeZone, eyebrow }: InsightReadingProps) {
  if (insightLoading || !insight) return null;

  return (
    <>
      <Card>
        <Eyebrow variant="label" withOm>
          {eyebrow}
        </Eyebrow>
        <Heading as="h2" size="feature" className="mt-2">
          {formatInsightText(insight.title, timeZone)}
        </Heading>
        <Text className="mt-3 text-secondary-fg">{formatInsightText(insight.summary, timeZone)}</Text>
      </Card>

      {insight.sections.map((section) => (
        <Card key={section.id} title={formatInsightText(section.title, timeZone)} icon={sectionIcon(section)}>
          <SectionContent section={section} timeZone={timeZone} />
        </Card>
      ))}

      <Card title="Sources and how this was made" icon={<LuScrollText />}>
        <div className="grid gap-3">
          {insight.sources.map((source) => (
            <article key={source.label} className="rounded-xl border border-secondary-border/80 bg-surface-alt-bg/70 px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <Heading as="h4" size="sub" className="text-xl">
                  {formatInsightText(source.label, timeZone)}
                </Heading>
                <Badge tone="accent">{SOURCE_KIND_LABEL[source.kind] ?? formatInsightText(source.kind, timeZone)}</Badge>
              </div>
              <Text variant="body" className="mt-2">
                {formatInsightText(source.detail, timeZone)}
              </Text>
            </article>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Guidance" icon={<LuScrollText />}>
          <BulletList items={insight.guidance.map((item) => formatInsightText(item, timeZone))} />
        </Card>
        <Card title="Cautions" icon={<LuCircleAlert />}>
          <BulletList items={insight.cautions.map((item) => formatInsightText(item, timeZone))} />
        </Card>
        <Card title="Qualifications" icon={<LuShield />}>
          <BulletList items={insight.qualifications.map((item) => formatInsightText(item, timeZone))} />
        </Card>
      </div>
    </>
  );
}
