import { useState, type FormEvent } from "react";
import { apiUrl } from "./backend.ts";
import { buildCalculationRequest, type BirthForm } from "./request.ts";

const API_BASE = import.meta.env.VITE_API_BASE ?? "";

const INITIAL_FORM: BirthForm = {
  date_of_birth: "2003-04-20",
  time_of_birth: "17:35:00",
  timezone: "Asia/Kolkata",
  latitude: "22.130416",
  longitude: "81.87079",
};

type Endpoint = "/v1/charts" | "/v1/insights";

export function App() {
  const [form, setForm] = useState<BirthForm>(INITIAL_FORM);
  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);

  function update<K extends keyof BirthForm>(key: K, value: BirthForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function run(endpoint: Endpoint) {
    setRunning(true);
    setOutput("");
    try {
      const response = await fetch(apiUrl(endpoint, API_BASE), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(buildCalculationRequest(form)),
      });
      const body: unknown = await response.json();
      setOutput(JSON.stringify(body, null, 2));
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setOutput(JSON.stringify({ error: { code: "REQUEST_FAILED", message } }, null, 2));
    } finally {
      setRunning(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run("/v1/insights");
  }

  return (
    <main>
      <form onSubmit={onSubmit}>
        <label>
          Date
          <input
            type="date"
            value={form.date_of_birth}
            onChange={(event) => update("date_of_birth", event.target.value)}
            required
          />
        </label>
        <label>
          Time
          <input
            type="time"
            step="1"
            value={form.time_of_birth}
            onChange={(event) => update("time_of_birth", event.target.value)}
            required
          />
        </label>
        <label>
          Timezone
          <input
            value={form.timezone}
            onChange={(event) => update("timezone", event.target.value)}
            required
          />
        </label>
        <label>
          Latitude
          <input
            type="number"
            step="any"
            value={form.latitude}
            onChange={(event) => update("latitude", event.target.value)}
            required
          />
        </label>
        <label>
          Longitude
          <input
            type="number"
            step="any"
            value={form.longitude}
            onChange={(event) => update("longitude", event.target.value)}
            required
          />
        </label>
        <div>
          <button type="button" disabled={running} onClick={() => void run("/v1/charts")}>
            Chart
          </button>
          <button type="submit" disabled={running}>
            Insight
          </button>
        </div>
      </form>
      {output ? <pre>{output}</pre> : null}
    </main>
  );
}
