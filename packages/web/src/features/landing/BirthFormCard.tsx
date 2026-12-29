import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { LuCalendar, LuClock, LuGlobe, LuSparkles, LuUser } from "react-icons/lu";
import type { PlaceSuggestion } from "../../api/places.ts";
import { Button } from "../../components/Button.tsx";
import { ErrorBanner } from "../../components/ErrorBanner.tsx";
import { PlaceAutocomplete } from "../../components/PlaceAutocomplete.tsx";
import { SegmentedControl } from "../../components/SegmentedControl.tsx";
import { SelectField } from "../../components/SelectField.tsx";
import { TextField } from "../../components/TextField.tsx";
import { clockTime, timeZoneOptions, validateBirthForm, type BirthForm, type FormErrors, type Gender } from "../../request.ts";
import { GoldRule, SHEET_CLASS } from "../kundli/ReadingSheet.tsx";
import { useKundliSession } from "../kundli/session.tsx";

export function focusBirthForm() {
  document.getElementById("birth-form")?.scrollIntoView({ block: "start" });
  document.querySelector<HTMLInputElement>('#birth-form [name="full_name"]')?.focus({ preventScroll: true });
}

export function BirthFormCard() {
  const navigate = useNavigate();
  const { form, setForm, generate, generating, chartError } = useKundliSession();
  const [errors, setErrors] = useState<FormErrors>({});
  const [editZone, setEditZone] = useState(false);

  function update<K extends keyof BirthForm>(key: K, value: BirthForm[K]) {
    setForm({ ...form, [key]: value });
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
    if (nextErrors.timezone) setEditZone(true);
    if (Object.keys(nextErrors).length > 0) return;
    if (await generate(form)) navigate("/kundli?tab=about");
  }

  return (
    <div id="birth-form" className={`${SHEET_CLASS} scroll-mt-24 p-5 shadow-popover sm:p-8`}>
      <h2 className="text-3xl leading-tight text-primary-text">Your birth details</h2>
      <p className="mt-1 text-sm text-secondary-fg">Everything in your reading comes from these.</p>
      <GoldRule className="my-5" />
      <form className="grid gap-4" onSubmit={(event) => void onSubmit(event)}>
        <div className="grid items-start gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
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
        <div className="grid min-w-0 gap-4 min-[420px]:grid-cols-2">
          <TextField
            label="Birth date"
            name="date_of_birth"
            type="date"
            icon={<LuCalendar />}
            value={form.date_of_birth}
            error={errors.date_of_birth}
            onChange={(event) => update("date_of_birth", event.target.value)}
          />
          <TextField
            label="Birth time"
            name="time_of_birth"
            type="time"
            icon={<LuClock />}
            value={clockTime(form.time_of_birth)}
            error={errors.time_of_birth}
            onChange={(event) => update("time_of_birth", clockTime(event.target.value))}
          />
        </div>
        <PlaceAutocomplete
          label="Birth place"
          name="place_of_birth"
          value={form.place_of_birth}
          error={errors.place_of_birth}
          hint="Pick your town or city from the list."
          onQueryChange={(value) => setForm({ ...form, place_of_birth: value, latitude: "", longitude: "" })}
          onSelect={selectPlace}
        />
        {editZone || errors.timezone ? (
          <SelectField
            label="Timezone"
            name="timezone"
            icon={<LuGlobe />}
            value={form.timezone}
            error={errors.timezone}
            options={timeZoneOptions(form.timezone).map((zone) => ({ value: zone, label: zone }))}
            onChange={(event) => update("timezone", event.target.value)}
          />
        ) : (
          <p className="flex flex-wrap items-center gap-x-2 text-sm text-secondary-fg">
            <LuGlobe aria-hidden className="text-accent-text" />
            Timezone: <span className="text-body-fg">{form.timezone.replaceAll("_", " ")}</span>
            <button
              type="button"
              aria-label="Change timezone"
              onClick={() => {
                setEditZone(true);
                requestAnimationFrame(() => document.querySelector<HTMLElement>('[name="timezone"]')?.focus());
              }}
              className="cursor-pointer font-medium text-primary-text underline underline-offset-4"
            >
              Change
            </button>
          </p>
        )}
        {chartError ? <ErrorBanner title="Could not generate the kundli" message={chartError} /> : null}
        <Button type="submit" size="lg" disabled={generating} className="mt-1 w-full text-base">
          <LuSparkles aria-hidden />
          {generating ? "Preparing your reading..." : "Get my free reading"}
        </Button>
      </form>
    </div>
  );
}
