import { initWasmEphemeris } from "../src/astronomy/wasm.ts";
import { calculateChart } from "../src/calculation/orchestrator.ts";

const BIRTH = {
  date_of_birth: "2000-05-15",
  time_of_birth: "10:30:00",
  timezone: "Asia/Kolkata",
  latitude: 21.2514,
  longitude: 81.6296,
};

await initWasmEphemeris();
const result = calculateChart({
  birth: BIRTH,
  evaluation: {
    date: "2026-12-25",
    time: "12:00:00",
    timezone: "Asia/Kolkata",
  },
});

process.stdout.write(JSON.stringify(result));
