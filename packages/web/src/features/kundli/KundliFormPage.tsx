import { useState, type FormEvent, type MouseEvent } from "react";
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
import { KundliHeroArt } from "../../components/KundliHeroArt.tsx";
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

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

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

  function goTo(id: string) {
    return (event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      scrollToId(id);
    };
  }

  return (
    <div className="grid gap-20 sm:gap-24">
      <section className="grid items-center justify-items-center gap-10 text-center lg:min-h-[calc(100vh-11rem)]">
        <div className="animate-fade-up mx-auto max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-secondary-border bg-surface-bg/80 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-primary-text">
            <span className="font-display text-base leading-none">ॐ</span>
            Free Parashari kundli
          </p>
          <h1 className="mt-6 font-display text-[3.15rem] leading-[0.95] text-primary-text sm:text-6xl lg:text-7xl">
            Your janam kundli, drawn from the birth moment
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-secondary-fg">
            Enter the date, time, and place of birth. Vedic Astro calculates the sidereal chart first, then opens
            panchang, vargas, dasha, and the life sections from that same kundli.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button type="button" className="px-6 py-3" onClick={goTo("birth-form")}>
              Generate Kundli
            </Button>
            <Button type="button" variant="secondary" className="px-6 py-3" onClick={goTo("how-it-works")}>
              How it works
            </Button>
          </div>
        </div>
        <div className="animate-fade-up-delay w-full">
          <KundliHeroArt />
        </div>
      </section>

      <section id="birth-form" className="scroll-mt-28 grid gap-8">
        <div className="animate-fade-up mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent-text">Birth details</p>
          <h2 className="mt-2 font-display text-4xl text-primary-text sm:text-5xl">Enter the moment of birth</h2>
          <p className="mt-3 text-sm leading-6 text-secondary-fg">
            Name and gender are used in the free report. Choose a place suggestion so latitude, longitude, and timezone
            stay aligned with the chart.
          </p>
        </div>

        <div className="animate-fade-up-delay-2 grid items-stretch gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(17rem,0.75fr)]">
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

          <Card title="What the chart includes" icon={<LuStar />} className="flex h-full flex-col">
            <ul className="grid gap-4 text-sm leading-6 text-secondary-fg">
              <li className="flex gap-3">
                <LuSun className="mt-1 shrink-0 text-accent-text" />
                Birth panchang, lagna, avakhada, and nama-akshara
              </li>
              <li className="flex gap-3">
                <LuScrollText className="mt-1 shrink-0 text-accent-text" />
                North and South Indian charts with D1, D9, D10, and other vargas
              </li>
              <li className="flex gap-3">
                <LuClock className="mt-1 shrink-0 text-accent-text" />
                Vimshottari mahadasha, antardasha, and pratyantardasha
              </li>
              <li className="flex gap-3">
                <LuSparkles className="mt-1 shrink-0 text-accent-text" />
                Career, marriage, business, future, horoscope, and a free report
              </li>
            </ul>
            <div className="mt-auto border-t border-secondary-border/80 pt-5">
              <p className="flex items-center gap-2 font-medium text-primary-text">
                <LuCompass className="text-accent-text" />
                Lahiri ayanamsa, whole-sign houses
              </p>
              <p className="mt-2 text-sm leading-6 text-secondary-fg">
                Exact birth time sharpens the lagna. House positions and dasha balance depend on the recorded time.
              </p>
            </div>
          </Card>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-28 grid gap-8">
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent-text">How it works</p>
          <h2 className="mt-2 font-display text-4xl text-primary-text sm:text-5xl">From birth details to a full kundli</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          <Card align="center" title="1. Enter the birth" icon={<LuUser />}>
            <p className="text-sm leading-6 text-secondary-fg">
              Add name, gender, date, time, timezone, and birth place. The place suggestion stores the coordinates used
              for the chart.
            </p>
          </Card>
          <Card align="center" title="2. Calculate the chart" icon={<LuOrbit />}>
            <p className="text-sm leading-6 text-secondary-fg">
              The app computes lagna, graha positions, panchang, vargas, yogas, and the Vimshottari dasha timeline from
              that birth moment.
            </p>
          </Card>
          <Card align="center" title="3. Read each section" icon={<LuBookOpen />}>
            <p className="text-sm leading-6 text-secondary-fg">
              Basic, charts, dasha, career, marriage, business, future, horoscope, and the free report all use the same
              calculated kundli.
            </p>
          </Card>
        </div>
      </section>

      <section id="included" className="scroll-mt-28 grid gap-8">
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent-text">On this site</p>
          <h2 className="mt-2 font-display text-4xl text-primary-text sm:text-5xl">What the kundli includes</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Card align="center" title="Panchang" icon={<LuSun />}>
            <p className="text-sm leading-6 text-secondary-fg">
              Tithi, vara, nakshatra, yoga, karana, sunrise, and sunset for the birth day.
            </p>
          </Card>
          <Card align="center" title="Vargas" icon={<LuScrollText />}>
            <p className="text-sm leading-6 text-secondary-fg">
              D1 lagna with D9 navamsa and other divisional charts in North or South style.
            </p>
          </Card>
          <Card align="center" title="Dasha" icon={<LuHourglass />}>
            <p className="text-sm leading-6 text-secondary-fg">
              Moon nakshatra, dasha balance at birth, and the current mahadasha periods.
            </p>
          </Card>
          <Card align="center" title="Life sections" icon={<LuBriefcase />}>
            <p className="text-sm leading-6 text-secondary-fg">
              Career, marriage, business, future timing, and daily to yearly horoscope facts from the same chart.
            </p>
          </Card>
        </div>
        <Card>
          <div className="grid gap-6 text-center md:grid-cols-3">
            <div>
              <p className="flex items-center justify-center gap-2 font-medium text-primary-text">
                <LuHeart className="text-accent-text" />
                Traditional reading
              </p>
              <p className="mt-2 text-sm leading-6 text-secondary-fg">
                Interpretations follow Parashari practice. They are traditional guidance, not scientific forecasts.
              </p>
            </div>
            <div>
              <p className="flex items-center justify-center gap-2 font-medium text-primary-text">
                <LuStar className="text-accent-text" />
                Avakhada and nama
              </p>
              <p className="mt-2 text-sm leading-6 text-secondary-fg">
                Varna, yoni, gana, nadi, and the birth name syllable are shown with the rest of the basic details.
              </p>
            </div>
            <div>
              <p className="flex items-center justify-center gap-2 font-medium text-primary-text">
                <LuSparkles className="text-accent-text" />
                One kundli, every section
              </p>
              <p className="mt-2 text-sm leading-6 text-secondary-fg">
                After the chart is ready, every reading is prepared together so each tab can open from the same result.
              </p>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
