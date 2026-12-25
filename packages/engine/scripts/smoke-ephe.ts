import "../src/astronomy/use-native.ts";
import { calculateBody, ensureEphemeris, julianDayUt, setLahiri } from "../src/astronomy/ephemeris.ts";

ensureEphemeris();
setLahiri();

const jd = julianDayUt(2000, 1, 1, 12);
const sun = calculateBody(jd, "sun");
console.log(
  JSON.stringify(
    {
      sweph_ok: true,
      julian_day_ut: jd,
      sun_sidereal_longitude: sun.longitude,
    },
    null,
    2,
  ),
);
