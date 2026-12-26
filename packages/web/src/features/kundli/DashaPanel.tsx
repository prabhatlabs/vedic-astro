import { useMemo, useState } from "react";
import type { ChartResult, DashaPeriod } from "@vedic-astro/shared";
import { LuHourglass } from "react-icons/lu";
import { Badge } from "../../components/Badge.tsx";
import { Card } from "../../components/Card.tsx";
import { IconBadge } from "../../components/IconBadge.tsx";
import { formatDateTime } from "../../lib/format.ts";
import { GRAHA_GLYPH, GRAHA_LABEL } from "../../lib/labels.ts";

type DashaPanelProps = {
  chart: ChartResult;
};

function PeriodCard({
  period,
  timeZone,
  selected,
  onSelect,
}: {
  period: DashaPeriod;
  timeZone: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`rounded-2xl border p-4 text-left transition ${
        selected || period.current ? "border-accent bg-secondary-bg" : "border-secondary-border bg-surface-bg hover:border-accent-soft"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <IconBadge>
            <span className="font-display text-lg leading-none">{GRAHA_GLYPH[period.lord]}</span>
          </IconBadge>
          <h3 className="font-display text-2xl text-primary-text">{GRAHA_LABEL[period.lord]}</h3>
        </div>
        {period.current ? <Badge>Active</Badge> : null}
      </div>
      <p className="mt-1 text-xs text-secondary-fg">
        {formatDateTime(period.start, timeZone)} – {formatDateTime(period.end, timeZone)}
      </p>
    </button>
  );
}

export function DashaPanel({ chart }: DashaPanelProps) {
  const currentMahadasha = chart.dashas.mahadashas.find((period) => period.current) ?? chart.dashas.mahadashas[0];
  const [selectedMahaId, setSelectedMahaId] = useState(currentMahadasha?.id ?? "");
  const selectedMaha = chart.dashas.mahadashas.find((period) => period.id === selectedMahaId) ?? currentMahadasha;
  const currentAntar = selectedMaha?.antardashas?.find((period) => period.current) ?? selectedMaha?.antardashas?.[0];
  const [selectedAntarId, setSelectedAntarId] = useState(currentAntar?.id ?? "");
  const selectedAntar =
    selectedMaha?.antardashas?.find((period) => period.id === selectedAntarId) ?? currentAntar;

  const timeZone = chart.birth_input.timezone;
  const currentAntardasha = useMemo(() => {
    const maha = chart.dashas.mahadashas.find((period) => period.current);
    return maha?.antardashas?.find((period) => period.current) ?? null;
  }, [chart.dashas.mahadashas]);

  return (
    <div className="grid gap-5">
      <Card title="Vimshottari Dasha" icon={<LuHourglass />}>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-secondary-fg">Moon nakshatra</p>
            <p className="mt-1 font-medium">
              {chart.dashas.moon_nakshatra} · {GRAHA_LABEL[chart.dashas.moon_nakshatra_lord]}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-secondary-fg">Balance at birth</p>
            <p className="mt-1 font-medium">
              {GRAHA_LABEL[chart.dashas.balance_at_birth.lord]} · {chart.dashas.balance_at_birth.years.toFixed(2)} years
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-secondary-fg">Current period</p>
            <p className="mt-1 font-medium">
              {currentMahadasha ? GRAHA_LABEL[currentMahadasha.lord] : "—"}
              {currentAntardasha ? ` / ${GRAHA_LABEL[currentAntardasha.lord]}` : ""}
            </p>
          </div>
        </div>
      </Card>

      <Card title="Mahadasha" icon={<LuHourglass />}>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {chart.dashas.mahadashas.map((period) => (
            <PeriodCard
              key={period.id}
              period={period}
              timeZone={timeZone}
              selected={period.id === selectedMaha?.id}
              onSelect={() => {
                setSelectedMahaId(period.id);
                const nextAntar = period.antardashas?.find((entry) => entry.current) ?? period.antardashas?.[0];
                setSelectedAntarId(nextAntar?.id ?? "");
              }}
            />
          ))}
        </div>
      </Card>

      {selectedMaha?.antardashas ? (
        <Card title={`${GRAHA_LABEL[selectedMaha.lord]} Antardasha`} icon={<LuHourglass />}>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {selectedMaha.antardashas.map((period) => (
              <PeriodCard
                key={period.id}
                period={period}
                timeZone={timeZone}
                selected={period.id === selectedAntar?.id}
                onSelect={() => setSelectedAntarId(period.id)}
              />
            ))}
          </div>
        </Card>
      ) : null}

      {selectedAntar?.pratyantardashas ? (
        <Card title={`${GRAHA_LABEL[selectedAntar.lord]} Pratyantardasha`} icon={<LuHourglass />}>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {selectedAntar.pratyantardashas.map((period) => (
              <PeriodCard
                key={period.id}
                period={period}
                timeZone={timeZone}
                selected={period.current}
                onSelect={() => undefined}
              />
            ))}
          </div>
        </Card>
      ) : null}
    </div>
  );
}
