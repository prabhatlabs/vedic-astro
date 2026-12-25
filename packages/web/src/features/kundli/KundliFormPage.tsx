import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/Button.tsx";
import { Card } from "../../components/Card.tsx";
import { ErrorBanner } from "../../components/ErrorBanner.tsx";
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
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(16rem,0.8fr)]">
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-saffron-deep">Free Kundli</p>
        <h1 className="mt-2 font-display text-4xl text-maroon sm:text-5xl">
          Janam Kundli by birth details
        </h1>
        <p className="mt-3 max-w-2xl text-muted">
          Enter the birth moment and place. The chart is calculated first; the reading is prepared only when you open
          the free report.
        </p>

        <Card className="mt-6">
          <form className="grid gap-4" onSubmit={(event) => void onSubmit(event)}>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
              <TextField
                label="Full name"
                name="full_name"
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
                  value={form.date_of_birth}
                  error={errors.date_of_birth}
                  onChange={(event) => update("date_of_birth", event.target.value)}
                />
              </div>
              <TextField
                label="Birth time"
                name="time_of_birth"
                type="time"
                value={clockTime(form.time_of_birth)}
                error={errors.time_of_birth}
                onChange={(event) => update("time_of_birth", clockTime(event.target.value))}
              />
              <SelectField
                label="Timezone"
                name="timezone"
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
              {generating ? "Calculating kundli..." : "Generate Kundli"}
            </Button>
          </form>
        </Card>
      </section>

      <aside className="grid gap-4 self-start">
        <Card title="What you will see">
          <ul className="grid gap-3 text-sm text-muted">
            <li>Birth panchang, lagna, and avakhada details</li>
            <li>North and South Indian charts with D1, D9, and other vargas</li>
            <li>Vimshottari mahadasha, antardasha, and pratyantardasha</li>
            <li>A free kundli report drawn from the calculated chart</li>
          </ul>
        </Card>
        <Card>
          <p className="font-display text-2xl text-maroon">Exact birth time sharpens the lagna</p>
          <p className="mt-2 text-sm text-muted">
            House positions and dasha balance depend on the recorded birth time. Use the most accurate time available.
          </p>
        </Card>
      </aside>
    </div>
  );
}
