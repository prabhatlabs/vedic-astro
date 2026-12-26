import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  LuBookOpen,
  LuBriefcase,
  LuCalendar,
  LuClock,
  LuCompass,
  LuGlobe,
  LuHeart,
  LuHourglass,
  LuOrbit,
  LuScrollText,
  LuSparkles,
  LuStar,
  LuSun,
  LuUser,
} from "react-icons/lu";
import { Button } from "../../components/Button.tsx";
import { Card } from "../../components/Card.tsx";
import { ErrorBanner } from "../../components/ErrorBanner.tsx";
import { Ornament } from "../../components/Ornament.tsx";
import { PlaceAutocomplete } from "../../components/PlaceAutocomplete.tsx";
import { SegmentedControl } from "../../components/SegmentedControl.tsx";
import { SelectField } from "../../components/SelectField.tsx";
import { TextField } from "../../components/TextField.tsx";
import type { PlaceSuggestion } from "../../api/places.ts";
import {
  clockTime,
  timeZoneOptions,
  validateBirthForm,
  type BirthForm,
  type FormErrors,
  type Gender,
} from "../../request.ts";
import { useKundliSession } from "./session.tsx";

export function KundliFormPage() {
  const navigate = useNavigate();
  const { form, setForm, generate, generating, chartError } = useKundliSession();
  const [errors, setErrors] = useState<FormErrors>({});

  function update<K extends keyof BirthForm>(key: K, value: BirthForm[K]) {
    setForm({ ...form, [key]: value });
  }

  function updatePlaceQuery(value: string) {
    setForm({
      ...form,
      place_of_birth: value,
      latitude: "",
      longitude: "",
    });
  }

  function selectPlace(place: PlaceSuggestion) {
    setForm({
      ...form,
      place_of_birth: place.label,
      latitude: String(place.latitude),
      longitude: String(place.longitude),
      timezone: place.timezone || form.timezone,
    });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateBirthForm(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    const ok = await generate(form);
    if (ok) navigate("/kundli?tab=basic");
  }

  return (
    <div className="grid gap-12 sm:gap-16">
      <section className="w-full pt-2 pb-2 sm:pt-4 sm:pb-4">
        <Ornament className="mb-6" />
        <p className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-saffron-deep">Free Kundli</p>
        <h1 className="mt-3 w-full text-center font-display text-5xl font-semibold text-ink sm:text-6xl">
          Janam Kundli by birth details
        </h1>
        <p className="mx-auto mt-4 max-w-3xl text-center text-base text-muted sm:text-lg">
          Enter the birth moment and place. Vedic Astro calculates the Parashari chart first, then prepares panchang,
          vargas, dasha, and section readings from that same birth data.
        </p>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(16rem,0.8fr)] lg:gap-8">
        <Card title="Birth details" icon={<LuScrollText />}>
          <form className="grid gap-4" onSubmit={(event) => void onSubmit(event)}>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
              <TextField
                label="Full name"
                name="full_name"
                icon={<LuUser />}
                value={form.full_name}
                error={errors.full_name}
                onChange={(event) => update("full_name", event.target.value)}
                autoComplete="name"
              />
              <SegmentedControl<Gender>
                label="Gender"
                value={form.gender}
                options={[
                  { value: "male", label: "Male" },
                  { value: "female", label: "Female" },
                ]}
                onChange={(value) => update("gender", value)}
              />
            </div>
            <div className="grid min-w-0 grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="col-span-2 sm:col-span-1">
                <TextField
                  label="Birth date"
                  name="date_of_birth"
                  type="date"
                  icon={<LuCalendar />}
                  value={form.date_of_birth}
                  error={errors.date_of_birth}
                  onChange={(event) => update("date_of_birth", event.target.value)}
                />
              </div>
              <TextField
                label="Birth time"
                name="time_of_birth"
                type="time"
                icon={<LuClock />}
                value={clockTime(form.time_of_birth)}
                error={errors.time_of_birth}
                onChange={(event) => update("time_of_birth", clockTime(event.target.value))}
              />
              <SelectField
                label="Timezone"
                name="timezone"
                icon={<LuGlobe />}
                value={form.timezone}
                error={errors.timezone}
                options={timeZoneOptions(form.timezone).map((zone) => ({ value: zone, label: zone }))}
                onChange={(event) => update("timezone", event.target.value)}
              />
            </div>
            <PlaceAutocomplete
              label="Birth place"
              name="place_of_birth"
              value={form.place_of_birth}
              error={errors.place_of_birth}
              hint="Choose a suggestion to fill the coordinates for the chart."
              onQueryChange={updatePlaceQuery}
              onSelect={selectPlace}
            />
            {chartError ? <ErrorBanner title="Could not generate the kundli" message={chartError} /> : null}
            <Button type="submit" disabled={generating} className="mt-2 w-full py-3 text-base">
              <LuSparkles />
              {generating ? "Calculating kundli..." : "Generate Kundli"}
            </Button>
          </form>
        </Card>

        <aside className="grid gap-5 self-start">
          <Card title="What you will see" icon={<LuStar />}>
            <ul className="grid gap-3 text-sm text-muted">
              <li className="flex gap-2">
                <LuSun className="mt-0.5 shrink-0 text-saffron-deep" />
                Birth panchang, lagna, avakhada, and nama-akshara
              </li>
              <li className="flex gap-2">
                <LuScrollText className="mt-0.5 shrink-0 text-saffron-deep" />
                North and South Indian charts with D1, D9, D10, and other vargas
              </li>
              <li className="flex gap-2">
                <LuClock className="mt-0.5 shrink-0 text-saffron-deep" />
                Vimshottari mahadasha, antardasha, and pratyantardasha
              </li>
              <li className="flex gap-2">
                <LuSparkles className="mt-0.5 shrink-0 text-saffron-deep" />
                Career, marriage, business, future, horoscope, and a free report
              </li>
            </ul>
          </Card>
          <Card title="Birth time" icon={<LuClock />}>
            <p className="font-display text-2xl font-semibold text-ink">Exact birth time sharpens the lagna</p>
            <p className="mt-2 text-sm text-muted">
              House positions and dasha balance depend on the recorded birth time. Use the most accurate time available.
            </p>
          </Card>
          <Card title="How the chart is made" icon={<LuCompass />}>
            <ul className="grid gap-3 text-sm text-muted">
              <li>Lahiri ayanamsa for sidereal planetary positions</li>
              <li>Whole-sign houses counted from the lagna</li>
              <li>Name and gender are used in the free report reading</li>
              <li>Place search fills latitude, longitude, and timezone</li>
            </ul>
          </Card>
        </aside>
      </div>

      <section className="grid gap-6">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-saffron-deep">How it works</p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-ink">From birth details to a full kundli</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          <Card title="1. Enter the birth" icon={<LuUser />}>
            <p className="text-sm text-muted">
              Add name, gender, date, time, timezone, and birth place. The place suggestion stores the coordinates used
              for the chart.
            </p>
          </Card>
          <Card title="2. Calculate the chart" icon={<LuOrbit />}>
            <p className="text-sm text-muted">
              The app computes lagna, graha positions, panchang, vargas, yogas, and the Vimshottari dasha timeline from
              that birth moment.
            </p>
          </Card>
          <Card title="3. Read each section" icon={<LuBookOpen />}>
            <p className="text-sm text-muted">
              Basic, charts, dasha, career, marriage, business, future, horoscope, and the free report all use the same
              calculated kundli.
            </p>
          </Card>
        </div>
      </section>

      <section className="grid gap-6">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-saffron-deep">On this site</p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-ink">What the kundli includes</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Card title="Panchang" icon={<LuSun />}>
            <p className="text-sm text-muted">Tithi, vara, nakshatra, yoga, karana, sunrise, and sunset for the birth day.</p>
          </Card>
          <Card title="Vargas" icon={<LuScrollText />}>
            <p className="text-sm text-muted">D1 lagna with D9 navamsa and other divisional charts in North or South style.</p>
          </Card>
          <Card title="Dasha" icon={<LuHourglass />}>
            <p className="text-sm text-muted">Moon nakshatra, dasha balance at birth, and the current mahadasha periods.</p>
          </Card>
          <Card title="Life sections" icon={<LuBriefcase />}>
            <p className="text-sm text-muted">
              Career, marriage, business, future timing, and daily to yearly horoscope facts from the same chart.
            </p>
          </Card>
        </div>
        <Card>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <p className="flex items-center gap-2 font-semibold text-ink">
                <LuHeart className="text-saffron-deep" />
                Traditional reading
              </p>
              <p className="mt-2 text-sm text-muted">
                Interpretations follow Parashari practice. They are traditional guidance, not scientific forecasts.
              </p>
            </div>
            <div>
              <p className="flex items-center gap-2 font-semibold text-ink">
                <LuStar className="text-saffron-deep" />
                Avakhada and nama
              </p>
              <p className="mt-2 text-sm text-muted">
                Varna, yoni, gana, nadi, and the birth name syllable are shown with the rest of the basic details.
              </p>
            </div>
            <div>
              <p className="flex items-center gap-2 font-semibold text-ink">
                <LuSparkles className="text-saffron-deep" />
                One kundli, every section
              </p>
              <p className="mt-2 text-sm text-muted">
                After the chart is ready, every reading is prepared together so each tab can open from the same result.
              </p>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
