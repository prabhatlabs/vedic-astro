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
import { Chip } from "../../components/Chip.tsx";
import { ErrorBanner } from "../../components/ErrorBanner.tsx";
import { Heading } from "../../components/Heading.tsx";
import { IconList } from "../../components/IconList.tsx";
import { KundliHeroArt } from "../../components/KundliHeroArt.tsx";
import { ZodiacWheel } from "../../components/ZodiacWheel.tsx";
import { PlaceAutocomplete } from "../../components/PlaceAutocomplete.tsx";
import { SectionHeader } from "../../components/SectionHeader.tsx";
import { SegmentedControl } from "../../components/SegmentedControl.tsx";
import { SelectField } from "../../components/SelectField.tsx";
import { Text } from "../../components/Text.tsx";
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
    if (ok) navigate("/kundli?tab=about");
  }

  function goTo(id: string) {
    return (event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      scrollToId(id);
    };
  }

  return (
    <div className="relative isolate grid gap-20 sm:gap-24">
      <ZodiacWheel
        om
        inner={0.62}
        iconSize={0.17}
        className="absolute -top-40 right-[calc(50%-50vw-10rem)] -z-10 w-[32rem] text-accent-text opacity-20 sm:-top-56 sm:right-[calc(50%-50vw-16rem)] sm:w-[52rem] sm:opacity-25"
      />
      <section className="grid items-center justify-items-center gap-10 text-center lg:min-h-[calc(100vh-11rem)]">
        <div className="animate-fade-up mx-auto max-w-3xl">
          <Chip variant="eyebrow" icon={<span className="font-display text-base leading-none">ॐ</span>}>
            Free Parashari kundli
          </Chip>
          <Heading as="h1" size="hero" className="mt-6">
            Your janam kundli, drawn from the birth moment
          </Heading>
          <Text variant="lead" className="mx-auto mt-5 max-w-2xl">
            Enter the date, time, and place of birth. Vedic Astro calculates the sidereal chart first, then turns it
            into simple answers about your life, with the full chart one tap away.
          </Text>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button type="button" size="lg" onClick={goTo("birth-form")}>
              Generate Kundli
            </Button>
            <Button type="button" variant="secondary" size="lg" onClick={goTo("how-it-works")}>
              How it works
            </Button>
          </div>
        </div>
        <div className="animate-fade-up-delay w-full">
          <KundliHeroArt />
        </div>
      </section>

      <section id="birth-form" className="scroll-mt-28 grid gap-8">
        <SectionHeader
          className="animate-fade-up"
          eyebrow="Birth details"
          title="Enter the moment of birth"
          description="Name and gender are used in the free report. Choose a place suggestion so latitude, longitude, and timezone stay aligned with the chart."
        />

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
              <Button type="submit" size="lg" disabled={generating} className="mt-2 w-full text-base">
                <LuSparkles />
                {generating ? "Calculating kundli..." : "Generate Kundli"}
              </Button>
            </form>
          </Card>

          <Card title="What the chart includes" icon={<LuStar />} className="flex h-full flex-col">
            <IconList
              items={[
                { icon: <LuSun />, content: "Birth panchang, lagna, avakhada, and nama-akshara" },
                { icon: <LuScrollText />, content: "North and South Indian charts with D1, D9, D10, and other vargas" },
                { icon: <LuClock />, content: "Vimshottari mahadasha, antardasha, and pratyantardasha" },
                { icon: <LuSparkles />, content: "Plain answers on love, career, home, health, and education, plus your horoscope" },
              ]}
            />
            <div className="mt-auto border-t border-secondary-border/80 pt-5">
              <Text variant="emphasis" className="flex items-center gap-2">
                <LuCompass className="text-accent-text" />
                Lahiri ayanamsa, whole-sign houses
              </Text>
              <Text variant="description" className="mt-2">
                Exact birth time sharpens the lagna. House positions and dasha balance depend on the recorded time.
              </Text>
            </div>
          </Card>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-28 grid gap-8">
        <SectionHeader eyebrow="How it works" title="From birth details to a full kundli" />
        <div className="grid gap-5 md:grid-cols-3">
          <Card align="center" title="1. Enter the birth" icon={<LuUser />}>
            <Text variant="description">
              Add name, gender, date, time, timezone, and birth place. The place suggestion stores the coordinates used
              for the chart.
            </Text>
          </Card>
          <Card align="center" title="2. Calculate the chart" icon={<LuOrbit />}>
            <Text variant="description">
              The app computes lagna, graha positions, panchang, vargas, yogas, and the Vimshottari dasha timeline from
              that birth moment.
            </Text>
          </Card>
          <Card align="center" title="3. Read each section" icon={<LuBookOpen />}>
            <Text variant="description">
              Your personality, life questions, horoscope, and technical details all come from the same calculated
              kundli.
            </Text>
          </Card>
        </div>
      </section>

      <section id="included" className="scroll-mt-28 grid gap-8">
        <SectionHeader eyebrow="On this site" title="What the kundli includes" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Card align="center" title="Panchang" icon={<LuSun />}>
            <Text variant="description">
              Tithi, vara, nakshatra, yoga, karana, sunrise, and sunset for the birth day.
            </Text>
          </Card>
          <Card align="center" title="Vargas" icon={<LuScrollText />}>
            <Text variant="description">
              D1 lagna with D9 navamsa and other divisional charts in North or South style.
            </Text>
          </Card>
          <Card align="center" title="Dasha" icon={<LuHourglass />}>
            <Text variant="description">
              Moon nakshatra, dasha balance at birth, and the current mahadasha periods.
            </Text>
          </Card>
          <Card align="center" title="Life questions" icon={<LuBriefcase />}>
            <Text variant="description">
              Simple answers about relationships, work, home, wellbeing, and learning, with timing where it matters.
            </Text>
          </Card>
        </div>
        <Card>
          <div className="grid gap-6 text-center md:grid-cols-3">
            <div>
              <Text variant="emphasis" className="flex items-center justify-center gap-2">
                <LuHeart className="text-accent-text" />
                Traditional reading
              </Text>
              <Text variant="description" className="mt-2">
                Interpretations follow Parashari practice. They are traditional guidance, not scientific forecasts.
              </Text>
            </div>
            <div>
              <Text variant="emphasis" className="flex items-center justify-center gap-2">
                <LuStar className="text-accent-text" />
                Avakhada and nama
              </Text>
              <Text variant="description" className="mt-2">
                Varna, yoni, gana, nadi, and the birth name syllable are shown with the rest of the basic details.
              </Text>
            </div>
            <div>
              <Text variant="emphasis" className="flex items-center justify-center gap-2">
                <LuSparkles className="text-accent-text" />
                One kundli, every section
              </Text>
              <Text variant="description" className="mt-2">
                After the chart is ready, every reading is prepared together so each tab can open from the same result.
              </Text>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
