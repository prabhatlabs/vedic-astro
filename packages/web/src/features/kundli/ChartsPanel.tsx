import { useState } from "react";
import { IMPLEMENTED_VARGAS, type ChartResult, type Graha, type VargaId } from "@vedic-astro/shared";
import { LuOrbit, LuSun } from "react-icons/lu";
import { Card } from "../../components/Card.tsx";
import { DataTable } from "../../components/DataTable.tsx";
import { KundliChart } from "../../components/KundliChart.tsx";
import { SegmentedControl } from "../../components/SegmentedControl.tsx";
import { SelectField } from "../../components/SelectField.tsx";
import { formatDegree } from "../../lib/format.ts";
import type { ChartStyle } from "../../lib/northIndian.ts";
import {
  DIGNITY_LABEL,
  GRAHA_GLYPH,
  GRAHA_LABEL,
  RELATION_LABEL,
  RASHI_LABEL,
  VARGA_LABEL,
} from "../../lib/labels.ts";

type ChartsPanelProps = {
  chart: ChartResult;
};

type PlanetRow = {
  graha: string;
  rashi: string;
  signLord: string;
  nakshatra: string;
  nakshLord: string;
  degree: string;
  retro: string;
  house: string;
  status: string;
};

function houseForGraha(chart: ChartResult, graha: Graha): string {
  const placement = chart.charts.D1.placements.find((entry) => entry.graha === graha);
  return placement ? String(placement.house) : "—";
}

function statusForGraha(chart: ChartResult, graha: Graha): string {
  const condition = chart.planetary_conditions.find((entry) => entry.graha === graha);
  if (!condition) return "—";
  const parts = [
    ...condition.dignity.map((item) => DIGNITY_LABEL[item]),
    condition.naisargika_relation ? RELATION_LABEL[condition.naisargika_relation] : null,
    condition.combust ? "Combust" : null,
    condition.retrograde ? "Retrograde" : null,
  ].filter((item): item is string => Boolean(item));
  return parts.length > 0 ? parts.join(", ") : "—";
}

export function ChartsPanel({ chart }: ChartsPanelProps) {
  const [style, setStyle] = useState<ChartStyle>("north");
  const [leftVarga, setLeftVarga] = useState<VargaId>("D1");
  const [rightVarga, setRightVarga] = useState<VargaId>("D9");

  const vargaOptions = IMPLEMENTED_VARGAS.map((id) => ({ value: id, label: VARGA_LABEL[id] }));

  const rows: PlanetRow[] = [
    {
      graha: "Rising sign",
      rashi: RASHI_LABEL[chart.lagna.rashi],
      signLord: GRAHA_LABEL[chart.house_analysis.houses.find((house) => house.house === 1)?.rashi_lord ?? "Budha"],
      nakshatra: chart.lagna.nakshatra,
      nakshLord: GRAHA_LABEL[chart.lagna.nakshatra_lord],
      degree: formatDegree(chart.lagna.degree_split),
      retro: "No",
      house: "1",
      status: "—",
    },
    ...chart.grahas.map((graha) => ({
      graha: `${GRAHA_GLYPH[graha.graha]} ${GRAHA_LABEL[graha.graha]}`,
      rashi: RASHI_LABEL[graha.rashi],
      signLord: GRAHA_LABEL[
        chart.planetary_conditions.find((entry) => entry.graha === graha.graha)?.sign_lord ?? "Surya"
      ],
      nakshatra: `${graha.nakshatra} ${graha.pada}`,
      nakshLord: GRAHA_LABEL[graha.nakshatra_lord],
      degree: formatDegree(graha.degree_split),
      retro: graha.retrograde ? "Yes" : "No",
      house: houseForGraha(chart, graha.graha),
      status: statusForGraha(chart, graha.graha),
    })),
  ];

  return (
    <div className="grid gap-5">
      <Card
        title="Birth Charts"
        icon={<LuSun />}
        action={
          <SegmentedControl<ChartStyle>
            value={style}
            options={[
              { value: "north", label: "North" },
              { value: "south", label: "South" },
            ]}
            onChange={setStyle}
          />
        }
      >
        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Left chart"
            value={leftVarga}
            options={vargaOptions}
            onChange={(event) => setLeftVarga(event.target.value as VargaId)}
          />
          <SelectField
            label="Right chart"
            value={rightVarga}
            options={vargaOptions}
            onChange={(event) => setRightVarga(event.target.value as VargaId)}
          />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <KundliChart title={VARGA_LABEL[leftVarga]} chart={chart.charts[leftVarga]} style={style} />
          <KundliChart title={VARGA_LABEL[rightVarga]} chart={chart.charts[rightVarga]} style={style} />
        </div>
      </Card>

      <Card title="Planet positions in detail" icon={<LuOrbit />}>
        <DataTable
          rows={rows}
          rowKey={(row) => row.graha}
          columns={[
            { key: "graha", header: "Planet", render: (row) => row.graha },
            { key: "rashi", header: "Sign", render: (row) => row.rashi },
            { key: "signLord", header: "Sign lord", render: (row) => row.signLord },
            { key: "nakshatra", header: "Birth star", render: (row) => row.nakshatra },
            { key: "nakshLord", header: "Star lord", render: (row) => row.nakshLord },
            { key: "degree", header: "Degree", render: (row) => row.degree },
            { key: "retro", header: "Backward", render: (row) => row.retro },
            { key: "house", header: "Life area", render: (row) => row.house },
            { key: "status", header: "Status", render: (row) => row.status },
          ]}
        />
      </Card>
    </div>
  );
}
