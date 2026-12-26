import type { ChartResult } from "@vedic-astro/shared";
import { Card } from "../../components/Card.tsx";
import { KeyValueGrid } from "../../components/KeyValueGrid.tsx";
import { buildAvakhada, matchNamaAkshara, namaAksharaLabel } from "../../lib/avakhada.ts";
import { formatDate, formatLocalDateTime, formatTime, titleCase } from "../../lib/format.ts";
import { GRAHA_LABEL, RASHI_LABEL } from "../../lib/labels.ts";
import type { BirthForm } from "../../request.ts";

type BasicPanelProps = {
  form: BirthForm;
  chart: ChartResult;
};

export function BasicPanel({ form, chart }: BasicPanelProps) {
  const local = formatLocalDateTime(chart.birth_input.local_datetime);
  const avakhada = buildAvakhada(chart);
  const namaAkshara = matchNamaAkshara(form.full_name, avakhada.name_syllable);
  const lagnaLord = chart.house_analysis.houses.find((house) => house.house === 1)?.rashi_lord;

  return (
    <div className="grid gap-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Birth Details">
          <KeyValueGrid
            items={[
              { label: "Name", value: form.full_name },
              { label: "Gender", value: titleCase(form.gender) },
              { label: "Date of birth", value: formatDate(local.date) },
              { label: "Time of birth", value: local.time },
              { label: "Place of birth", value: form.place_of_birth },
              { label: "Latitude", value: String(chart.birth_input.latitude) },
              { label: "Longitude", value: String(chart.birth_input.longitude) },
              { label: "Timezone", value: `${chart.birth_input.timezone} (${chart.birth_input.utc_offset})` },
            ]}
          />
        </Card>
        <Card title="Panchang">
          <KeyValueGrid
            items={[
              {
                label: "Tithi",
                value: `${titleCase(chart.panchanga.tithi.paksha)} ${chart.panchanga.tithi.name}`,
              },
              { label: "Vara", value: chart.panchanga.vara.name },
              { label: "Nakshatra", value: `${chart.panchanga.nakshatra.nakshatra} pada ${chart.panchanga.nakshatra.pada}` },
              { label: "Nakshatra lord", value: GRAHA_LABEL[chart.panchanga.nakshatra.lord] },
              { label: "Yoga", value: chart.panchanga.yoga.name },
              { label: "Karana", value: chart.panchanga.karana.name },
              { label: "Ascendant", value: RASHI_LABEL[chart.lagna.rashi] },
              { label: "Ascendant lord", value: lagnaLord ? GRAHA_LABEL[lagnaLord] : "—" },
              {
                label: "Sunrise",
                value: formatTime(chart.daily_panchanga.sunrise_utc, chart.birth_input.timezone),
              },
              {
                label: "Sunset",
                value: formatTime(chart.daily_panchanga.sunset_utc, chart.birth_input.timezone),
              },
            ]}
          />
        </Card>
      </div>
      <Card title="Avakhada Details">
        <KeyValueGrid
          items={[
            { label: "Varna", value: avakhada.varna },
            { label: "Vashya", value: avakhada.vashya },
            { label: "Yoni", value: avakhada.yoni },
            { label: "Gana", value: avakhada.gana },
            { label: "Nadi", value: avakhada.nadi },
            { label: "Sign", value: RASHI_LABEL[avakhada.sign] },
            { label: "Sign lord", value: GRAHA_LABEL[avakhada.sign_lord] },
            { label: "Charan", value: String(avakhada.charan) },
            { label: "Tatva", value: avakhada.tatva },
            { label: "Name syllable", value: avakhada.name_syllable },
            { label: "Nama-akshara", value: namaAksharaLabel(namaAkshara) },
          ]}
        />
      </Card>
    </div>
  );
}
