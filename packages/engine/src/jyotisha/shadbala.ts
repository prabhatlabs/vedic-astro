import {
  CLASSICAL_GRAHAS,
  HORA_ORDER,
  NAISARGIKA_BALA,
  RASHI_LORDS,
  SAPTAVARGA,
  SHADBALA_REQUIRED,
} from "../constants.ts";
import {
  ayanamsaValue,
  equationOfTimeDays,
  meanLongitudeTropical,
  sunriseJulianDay,
  sunsetJulianDay,
  tropicalDeclination,
  utcIsoFromJulianDay,
} from "../astronomy/ephemeris.ts";
import { normalizeLongitude, reducedArc } from "../math/angles.ts";
import type {
  CalculationConfig,
  ClassicalGraha,
  GrahaPosition,
  LagnaPosition,
  ShadbalaGraha,
} from "@vedic-astro/shared";
import { julianDayFromUtc } from "../astronomy/ephemeris.ts";
import { compoundRelation, debilitationLongitude, isClassicalGraha } from "./dignity.ts";
import { sripatiDrishtiOn } from "./drishti.ts";
import { vedicSunriseJulianDay } from "./panchanga.ts";
import { isOddRashi, rashiFromIndex } from "./rashi.ts";
import { vargaRashiIndex } from "./varga.ts";

const BODY_BY_GRAHA = {
  Surya: "sun",
  Chandra: "moon",
  Mangala: "mars",
  Budha: "mercury",
  Guru: "jupiter",
  Shukra: "venus",
  Shani: "saturn",
} as const;

const STAR_PLANETS: ClassicalGraha[] = ["Mangala", "Budha", "Guru", "Shukra", "Shani"];

function requireGraha(grahas: GrahaPosition[], name: GrahaPosition["graha"]): GrahaPosition {
  const found = grahas.find((graha) => graha.graha === name);
  if (!found) throw new Error(`Missing graha ${name}`);
  return found;
}

function saptavargajaScore(
  graha: ClassicalGraha,
  longitude: number,
  grahas: GrahaPosition[],
): number {
  let total = 0;
  for (const varga of SAPTAVARGA) {
    const rashiIndex = vargaRashiIndex(longitude, varga);
    const rashi = rashiFromIndex(rashiIndex);
    const lord = RASHI_LORDS[rashi];
    if (varga === "D1") {
      const position = requireGraha(grahas, graha);
      const mt =
        (graha === "Surya" && rashi === "Simha" && position.degree_in_rashi < 20) ||
        (graha === "Chandra" && rashi === "Vrishabha" && position.degree_in_rashi >= 3) ||
        (graha === "Mangala" && rashi === "Mesha" && position.degree_in_rashi < 12) ||
        (graha === "Budha" && rashi === "Kanya" && position.degree_in_rashi >= 15 && position.degree_in_rashi < 20) ||
        (graha === "Guru" && rashi === "Dhanu" && position.degree_in_rashi < 10) ||
        (graha === "Shukra" && rashi === "Tula" && position.degree_in_rashi < 15) ||
        (graha === "Shani" && rashi === "Kumbha" && position.degree_in_rashi < 20);
      if (mt) {
        total += 45;
        continue;
      }
    }
    if (lord === graha) {
      total += 30;
      continue;
    }
    const relation = compoundRelation(graha, lord, grahas);
    if (relation === "adhi_mitra") total += 22.5;
    else if (relation === "mitra") total += 15;
    else if (relation === "sama" || relation === "swa") total += 7.5;
    else if (relation === "shatru") total += 3.75;
    else total += 1.875;
  }
  return total;
}

function isBenefic(graha: GrahaPosition, grahas: GrahaPosition[], elongation: number): boolean {
  if (graha.graha === "Guru" || graha.graha === "Shukra") return true;
  if (graha.graha === "Chandra") return elongation < 180;
  if (graha.graha === "Budha") {
    return !grahas.some(
      (other) =>
        other.graha !== "Budha" &&
        other.rashi === graha.rashi &&
        (other.graha === "Surya" || other.graha === "Mangala" || other.graha === "Shani"),
    );
  }
  return false;
}

function ahargana(civilDate: string): bigint {
  const epoch = Temporal.PlainDate.from("1827-05-02");
  const date = Temporal.PlainDate.from(civilDate);
  const days = epoch.until(date).days;
  return 714404096641n + BigInt(days);
}

function weekdayFromRemainder(remainder: number, startSunday0: number): number {
  const count = remainder === 0 ? 7 : remainder;
  return (startSunday0 + count - 1) % 7;
}

function abdaMasaLords(civilDate: string): { abda: ClassicalGraha; masa: ClassicalGraha } {
  const days = ahargana(civilDate);
  const yearQuotient = days / 360n;
  const yearRemainder = Number((yearQuotient * 3n + 1n) % 7n);
  const monthQuotient = days / 30n;
  const monthRemainder = Number((monthQuotient * 2n + 1n) % 7n);
  const lords: ClassicalGraha[] = ["Surya", "Chandra", "Mangala", "Budha", "Guru", "Shukra", "Shani"];
  const abda = lords[weekdayFromRemainder(yearRemainder, 0)];
  const masa = lords[weekdayFromRemainder(monthRemainder, 0)];
  if (!abda || !masa) throw new Error("Failed to compute abda/masa lords");
  return { abda, masa };
}

function ayanaBala(graha: ClassicalGraha, declination: number): number {
  let signed = declination;
  if (graha === "Chandra" || graha === "Shani") signed = -declination;
  if (graha === "Budha") signed = Math.abs(declination);
  const value = ((24 + signed) / 48) * 60;
  return graha === "Surya" ? value * 2 : value;
}

function nathonnathaBala(
  graha: ClassicalGraha,
  jdUt: number,
  longitude: number,
): number {
  if (graha === "Budha") return 60;
  const utc = Temporal.Instant.from(utcIsoFromJulianDay(jdUt)).toZonedDateTimeISO("UTC");
  const utcHours = utc.hour + utc.minute / 60 + utc.second / 3600;
  const lmtHours = utcHours + longitude / 15;
  const latHours = lmtHours + equationOfTimeDays(jdUt) * 24;
  const wrapped = ((latHours % 24) + 24) % 24;
  let degrees = wrapped * 15;
  if (degrees > 180) degrees = 360 - degrees;
  const diva = degrees / 3;
  const ratri = (180 - degrees) / 3;
  if (graha === "Surya" || graha === "Guru" || graha === "Shukra") return diva;
  return ratri;
}

function meanSidereal(
  jdTt: number,
  graha: ClassicalGraha,
  ayanamsa: number,
): number {
  return normalizeLongitude(meanLongitudeTropical(jdTt, BODY_BY_GRAHA[graha]) - ayanamsa);
}

export function calculateShadbala(args: {
  grahas: GrahaPosition[];
  lagna: LagnaPosition;
  madhyas: number[];
  config: CalculationConfig;
  jdUt: number;
  jdTt: number;
  birthUtc: string;
  timezone: string;
  latitude: number;
  longitude: number;
  civilDate: string;
}): ShadbalaGraha[] {
  const sun = requireGraha(args.grahas, "Surya");
  const moon = requireGraha(args.grahas, "Chandra");
  const elongation = normalizeLongitude(moon.longitude - sun.longitude);
  const pakshaBenefic = reducedArc(elongation) / 3;
  const ayanamsa = ayanamsaValue(args.jdUt, args.config.ayanamsa);
  const vedic = vedicSunriseJulianDay({
    birthUtc: args.birthUtc,
    timezone: args.timezone,
    latitude: args.latitude,
    longitude: args.longitude,
  });
  const sunsetJd = sunsetJulianDay(vedic.sunriseJd, args.latitude, args.longitude);
  const nextSunriseJd = sunriseJulianDay(sunsetJd, args.latitude, args.longitude);
  const { abda, masa } = abdaMasaLords(args.civilDate);
  const varaLords: ClassicalGraha[] = ["Surya", "Chandra", "Mangala", "Budha", "Guru", "Shukra", "Shani"];
  const vara = varaLords[vedic.weekdayIndex];
  if (!vara) throw new Error("Invalid vara lord");

  const birthJd = julianDayFromUtc(args.birthUtc).jd_ut;
  const hoursFromSunrise = (birthJd - vedic.sunriseJd) * 24;
  const horaIndex = Math.max(0, Math.floor(hoursFromSunrise));
  const startHora = HORA_ORDER.indexOf(vara);
  const hora = HORA_ORDER[(startHora + horaIndex) % 7];
  if (!hora) throw new Error("Invalid hora lord");

  const powerless = {
    Surya: args.madhyas[3],
    Mangala: args.madhyas[3],
    Guru: args.madhyas[6],
    Budha: args.madhyas[6],
    Chandra: args.madhyas[9],
    Shukra: args.madhyas[9],
    Shani: args.madhyas[0],
  } as const;

  const results: ShadbalaGraha[] = CLASSICAL_GRAHAS.map((graha) => {
    const position = requireGraha(args.grahas, graha);
    const ochcha = reducedArc(position.longitude - debilitationLongitude(graha)) / 3;
    const saptavargaja = saptavargajaScore(graha, position.longitude, args.grahas);
    const navamsaIndex = vargaRashiIndex(position.longitude, "D9");
    const female = graha === "Chandra" || graha === "Shukra";
    const ojaRashi = female ? !isOddRashi(position.rashi_index) : isOddRashi(position.rashi_index);
    const ojaNavamsa = female ? !isOddRashi(navamsaIndex) : isOddRashi(navamsaIndex);
    const ojayugma = (ojaRashi ? 15 : 0) + (ojaNavamsa ? 15 : 0);
    const house = ((position.rashi_index - args.lagna.rashi_index + 12) % 12) + 1;
    const kendra = house === 1 || house === 4 || house === 7 || house === 10 ? 60 : house === 2 || house === 5 || house === 8 || house === 11 ? 30 : 15;
    const drekkana = Math.floor(position.degree_in_rashi / 10);
    const male = graha === "Surya" || graha === "Mangala" || graha === "Guru";
    const hermaphrodite = graha === "Budha" || graha === "Shani";
    const drekkanaBala =
      (male && drekkana === 0) || (hermaphrodite && drekkana === 1) || (female && drekkana === 2) ? 15 : 0;
    const sthanaTotal = ochcha + saptavargaja + ojayugma + kendra + drekkanaBala;
    const weakPoint = powerless[graha];
    if (weakPoint === undefined) throw new Error("Missing powerless point");
    const dig = reducedArc(position.longitude - weakPoint) / 3;

    const paksha = isBenefic(position, args.grahas, elongation) ? pakshaBenefic : 60 - pakshaBenefic;
    const pakshaValue = graha === "Chandra" ? paksha * 2 : paksha;

    const dayBirth = birthJd >= vedic.sunriseJd && birthJd < sunsetJd;
    let tribhaga = graha === "Guru" ? 60 : 0;
    if (dayBirth) {
      const third = (sunsetJd - vedic.sunriseJd) / 3;
      const part = Math.min(2, Math.floor((birthJd - vedic.sunriseJd) / third));
      const ruler = part === 0 ? "Budha" : part === 1 ? "Surya" : "Shani";
      if (graha === ruler) tribhaga = 60;
    } else {
      const nightStart = birthJd < vedic.sunriseJd ? sunsetJulianDay(vedic.sunriseJd - 1, args.latitude, args.longitude) : sunsetJd;
      const nightEnd = birthJd < vedic.sunriseJd ? vedic.sunriseJd : nextSunriseJd;
      const third = (nightEnd - nightStart) / 3;
      const part = Math.min(2, Math.max(0, Math.floor((birthJd - nightStart) / third)));
      const ruler = part === 0 ? "Chandra" : part === 1 ? "Shukra" : "Mangala";
      if (graha === ruler) tribhaga = 60;
    }

    const declination = tropicalDeclination(args.jdUt, BODY_BY_GRAHA[graha]);
    const ayana = ayanaBala(graha, declination);
    const kala = {
      nathonnatha: nathonnathaBala(graha, args.jdUt, args.longitude),
      paksha: pakshaValue,
      tribhaga,
      abda: graha === abda ? 15 : 0,
      masa: graha === masa ? 30 : 0,
      vara: graha === vara ? 45 : 0,
      hora: graha === hora ? 60 : 0,
      ayana,
      yuddha: 0,
      total: 0,
    };
    kala.total =
      kala.nathonnatha + kala.paksha + kala.tribhaga + kala.abda + kala.masa + kala.vara + kala.hora + kala.ayana;

    let cheshta = 0;
    if (graha === "Surya") cheshta = ayana;
    else if (graha === "Chandra") cheshta = pakshaValue;
    else {
      const meanSun = meanSidereal(args.jdTt, "Surya", ayanamsa);
      const meanPlanet = graha === "Budha" || graha === "Shukra" ? meanSun : meanSidereal(args.jdTt, graha, ayanamsa);
      const seeghra = graha === "Budha" || graha === "Shukra" ? meanSidereal(args.jdTt, graha, ayanamsa) : meanSun;
      const kendra = normalizeLongitude(seeghra - (meanPlanet + position.longitude) / 2);
      cheshta = reducedArc(kendra) / 3;
    }

    let drik = 0;
    for (const other of args.grahas) {
      if (!isClassicalGraha(other.graha) || other.graha === graha) continue;
      const value = sripatiDrishtiOn(other, position.longitude);
      drik += isBenefic(other, args.grahas, elongation) ? value : -value;
    }
    drik /= 4;

    const cheshtaInTotal = graha !== "Surya" && graha !== "Chandra";
    const total =
      sthanaTotal + dig + kala.total + (cheshtaInTotal ? cheshta : 0) + NAISARGIKA_BALA[graha] + drik;

    return {
      graha,
      sthana: {
        ochcha,
        saptavargaja,
        ojayugma,
        kendra,
        drekkana: drekkanaBala,
        total: sthanaTotal,
      },
      dig,
      kala,
      cheshta,
      cheshta_in_total: cheshtaInTotal,
      naisargika: NAISARGIKA_BALA[graha],
      drik,
      total,
      total_rupas: total / 60,
      required: SHADBALA_REQUIRED[graha],
      ratio: total / SHADBALA_REQUIRED[graha],
    };
  });

  for (let i = 0; i < STAR_PLANETS.length; i += 1) {
    for (let j = i + 1; j < STAR_PLANETS.length; j += 1) {
      const leftName = STAR_PLANETS[i];
      const rightName = STAR_PLANETS[j];
      if (!leftName || !rightName) continue;
      const left = results.find((item) => item.graha === leftName);
      const right = results.find((item) => item.graha === rightName);
      const leftPos = requireGraha(args.grahas, leftName);
      const rightPos = requireGraha(args.grahas, rightName);
      if (!left || !right) continue;
      if (reducedArc(leftPos.longitude - rightPos.longitude) > 1) continue;
      const winner = leftPos.longitude >= rightPos.longitude ? left : right;
      const loser = winner === left ? right : left;
      const delta = Math.abs(winner.total - loser.total);
      winner.kala.yuddha += delta;
      loser.kala.yuddha -= delta;
    }
  }

  for (const item of results) {
    item.kala.total += item.kala.yuddha;
    item.total =
      item.sthana.total +
      item.dig +
      item.kala.total +
      (item.cheshta_in_total ? item.cheshta : 0) +
      item.naisargika +
      item.drik;
    item.total_rupas = item.total / 60;
    item.ratio = item.total / item.required;
  }

  return results;
}
