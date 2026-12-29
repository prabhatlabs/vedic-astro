import type { ChartResult } from "@vedic-astro/shared";
import { LuCalendar, LuMoon, LuScrollText, LuStar, LuSun, LuUser } from "react-icons/lu";
import { Card } from "../../components/Card.tsx";
import { KeyValueGrid } from "../../components/KeyValueGrid.tsx";
import { buildAvakhada, matchNamaAkshara, namaAksharaLabel } from "../../lib/avakhada.ts";
import { formatDate, formatLocalDateTime, formatTime, titleCase } from "../../lib/format.ts";
import { formatDashaBalance } from "../../lib/guideFormat.ts";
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
  const { configuration, dashas } = chart;
  const sun = chart.grahas.find((graha) => graha.graha === "Surya");
  const lagnaLord = chart.house_analysis.houses.find((house) => house.house === 1)?.rashi_lord;

  return (
    <div className="grid gap-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Birth Details" icon={<LuUser />}>
          <KeyValueGrid
            items={[
              { label: "Name", value: form.full_name, icon: <LuUser /> },
              { label: "Gender", value: titleCase(form.gender) },
              { label: "Date of birth", value: formatDate(local.date), icon: <LuCalendar /> },
              { label: "Time of birth", value: local.time },
              { label: "Place of birth", value: form.place_of_birth },
              { label: "Latitude", value: String(chart.birth_input.latitude) },
              { label: "Longitude", value: String(chart.birth_input.longitude) },
              { label: "Timezone", value: `${chart.birth_input.timezone} (${chart.birth_input.utc_offset})` },
            ]}
          />
        </Card>
        <Card title="Birth day and rising sign" icon={<LuSun />}>
          <KeyValueGrid
            items={[
              {
                label: "Tithi",
                value: `${titleCase(chart.panchanga.tithi.paksha)} ${chart.panchanga.tithi.name}`,
                icon: <LuMoon />,
              },
              { label: "Vara", value: chart.panchanga.vara.name },
              {
                label: "Nakshatra",
                value: `${chart.panchanga.nakshatra.nakshatra} pada ${chart.panchanga.nakshatra.pada}`,
                icon: <LuStar />,
              },
              { label: "Birth-star lord", value: GRAHA_LABEL[chart.panchanga.nakshatra.lord] },
              { label: "Day pattern (yoga)", value: chart.panchanga.yoga.name },
              { label: "Half-day period (karana)", value: chart.panchanga.karana.name },
              { label: "Rising sign", value: RASHI_LABEL[chart.lagna.rashi], icon: <LuSun /> },
              { label: "Rising-sign lord", value: lagnaLord ? GRAHA_LABEL[lagnaLord] : "—" },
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
      <Card title="Name and birth-star details" icon={<LuScrollText />}>
        <KeyValueGrid
          columns={3}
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
      <Card title="Calculation details" icon={<LuScrollText />}>
        <KeyValueGrid
          columns={3}
          items={[
            { label: "Ayanamsa", value: `${titleCase(configuration.ayanamsa)} ${configuration.ayanamsa_value.toFixed(2)}°` },
            { label: "Sun sign and star", value: sun ? `${RASHI_LABEL[sun.rashi]} / ${sun.nakshatra}` : "—" },
            { label: "Dasha system", value: "Vimshottari (360-day year)" },
            {
              label: "Dasha balance at birth",
              value: `${GRAHA_LABEL[dashas.balance_at_birth.lord]} ${formatDashaBalance(dashas.balance_at_birth.days)}`,
            },
            { label: "House system", value: titleCase(configuration.house_method) },
            { label: "Nodes", value: titleCase(configuration.node_mode) },
          ]}
        />
      </Card>
    </div>
  );
}
