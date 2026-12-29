import type {
  Graha,
  GuideAnswer,
  GuideCategory,
  GuideItem,
  GuideTiming,
  InsightGemstoneReading,
  KaalSarpResult,
  MangalDoshaResult,
  SadeSatiResult,
} from "@vedic-astro/shared";
import { AREA_LINKS, FAME_COMBINATIONS, HELPFUL_COMBINATIONS, PLANET_TRAITS, SIGN_TRAITS } from "../knowledge/guide/traits.ts";
import { rashiProfile } from "../knowledge/rashis.ts";
import { band, blend, pick, type Band, type Scorer, type Window } from "./scoring.ts";

export type GuideInputs = {
  mangal: MangalDoshaResult;
  kaalSarp: KaalSarpResult;
  sadeSati: SadeSatiResult;
  gemstones: InsightGemstoneReading[];
};

const YEAR_MS = 365.25 * 86_400_000;
const NO_WINDOW = "No particular period stands out in the coming years, so let your own readiness guide the timing.";

function answer(
  id: string,
  question: string,
  verdict: string,
  paragraphs: string[],
  extra: Partial<Pick<GuideAnswer, "items" | "timing" | "tips" | "basis">> = {},
): GuideAnswer {
  return { id, question, verdict, paragraphs, items: [], timing: [], tips: [], basis: [], ...extra };
}

const traits = (graha: Graha) => PLANET_TRAITS[graha];
const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const link = (s: Scorer, n: number) => AREA_LINKS[s.at(s.lord(n)).house]!;
const total = (score: number) => `Overall score ${score.toFixed(1)} (${band(score)})`;

/** The most strained influence among the given planets. */
function weakest(s: Scorer, grahas: readonly Graha[]): Graha {
  return [...grahas].sort((x, y) => s.planet(x) - s.planet(y))[0]!;
}
function strongest(s: Scorer, grahas: readonly Graha[]): Graha {
  return [...grahas].sort((x, y) => s.planet(y) - s.planet(x))[0]!;
}

function presentYogas(s: Scorer): string[] {
  return [...new Set(s.a.chart.yogas.filter((item) => item.status === "present").map((item) => item.rule_id))];
}

function timingNote(windows: readonly Window[], found: string): string {
  return windows.length ? found : NO_WINDOW;
}

// ---------------------------------------------------------------- family

function marriage(s: Scorer, input: GuideInputs): GuideAnswer {
  const lord = s.lord(7);
  const keys: Graha[] = [lord, "Shukra"];
  const mangal = input.mangal.status === "present";
  const score = blend([s.houseScore(7), 3], [s.planet("Shukra"), 2], [s.varga("D9", keys), 1.5]) - (mangal ? 0.4 : 0);
  const b = band(score);
  const windows = s.windows({ houses: [7, 2, 11], karakas: ["Shukra"], minAge: 21, maxAge: 40, horizonYears: 10 });
  const delay = s.influences("Shani", 7) || s.at(lord).house === 12 || s.at(lord).house === 8;
  return answer(
    "married_life",
    "What will my married life be like?",
    pick(b, {
      strong: "A warm and supportive married life is indicated.",
      mixed: "Married life looks steady, with the usual ups and downs.",
      effort: "Marriage can work well when both of you give it patience and care.",
    }),
    [
      pick(b, {
        strong: "Partnership is one of the better-supported parts of your life. You are likely to find companionship and cooperation at home, and your partner may add to your happiness and progress.",
        mixed: "Your married life is likely to have real affection along with phases that need adjustment. Most differences can be settled when you both speak openly.",
        effort: "Close partnership may ask more effort from you than other areas. Misunderstandings or different expectations can come up, and taking time to choose well makes a real difference.",
      }) +
        ` Your married life is closely tied to ${link(s, 7)}.` +
        (delay ? " Commitment may come a little later or mature slowly, which often makes it steadier." : ""),
      mangal
        ? "There is a fiery streak in the way you relate. It brings passion and protectiveness, and it works best when disagreements are handled calmly."
        : `In a relationship you tend to be ${traits(s.a.lagnaLord).self}, so a partner who understands that side of you will suit you.`,
    ],
    {
      timing: s.timing(windows, "Supportive for commitment"),
      tips: [
        "Talk openly about money, family and expectations early on.",
        "Make regular time for each other without distractions.",
        ...(mangal ? [traits("Mangala").remedy] : []),
      ],
      basis: [s.describeHouse(7), s.describePlanet("Shukra"), s.describeVarga("D9", keys), `Mangal dosha: ${input.mangal.status}`, total(score), ...s.describeWindows(windows)],
    },
  );
}

function children(s: Scorer): GuideAnswer {
  const lord = s.lord(5);
  const keys: Graha[] = [lord, "Guru"];
  const score = blend([s.houseScore(5), 3], [s.planet("Guru"), 2], [s.varga("D7", keys), 1.5]);
  const b = band(score);
  const windows = s.windows({ houses: [5, 9, 11], karakas: ["Guru"], minAge: 23, maxAge: 42, horizonYears: 10 });
  const influence = s.house(5).occupants[0] ?? lord;
  return answer(
    "children",
    "What can I expect about having children?",
    pick(b, {
      strong: "The signs for children and family happiness are encouraging.",
      mixed: "The signs for children are fair, and timing may follow its own pace.",
      effort: "Starting a family may take some patience and planning.",
    }),
    [
      pick(b, {
        strong: "Children are traditionally seen as a source of joy for you. Parenthood is well supported, and you are likely to share an affectionate bond with them.",
        mixed: "Parenthood is supported in a moderate way. Things may happen on a slightly different schedule than you expect, and the bond with your children grows stronger with attention.",
        effort: "This area traditionally suggests delays or extra care around starting a family. Many people with similar indications go on to raise happy families, so treat this as a gentle tendency only.",
      }),
      `Any children you raise may be ${traits(influence).child}. Encouraging their natural bent, while giving them steady affection, will help them flourish.`,
    ],
    {
      timing: s.timing(windows, "Supportive for family plans"),
      tips: ["Look after your health together as a couple and consult a doctor for any concern.", traits("Guru").remedy],
      basis: [s.describeHouse(5), s.describePlanet("Guru"), s.describeVarga("D7", keys), total(score), ...s.describeWindows(windows)],
    },
  );
}

function marriageType(s: Scorer): GuideAnswer {
  const reasons: string[] = [];
  let love = 0;
  let family = 0;
  const add = (cond: boolean, side: "love" | "family", weight: number, why: string) => {
    if (!cond) return;
    if (side === "love") love += weight;
    else family += weight;
    reasons.push(`${side === "love" ? "Love" : "Arranged"} +${weight}: ${why}`);
  };
  add(s.housesLinked(5, 7), "love", 2, "5th and 7th lords connected");
  add(s.housesLinked(1, 5) || s.housesLinked(1, 7), "love", 1, "Lagna lord connected to 5th or 7th");
  add(s.linked("Shukra", "Mangala"), "love", 1, "Shukra linked with Mangala");
  add(s.linked("Shukra", "Rahu") || [5, 7].includes(s.at("Rahu").house), "love", 1.25, "Rahu influence on Shukra, 5th or 7th");
  add([5, 7, 11].includes(s.at("Shukra").house), "love", 0.75, "Shukra in 5th, 7th or 11th");
  add(s.housesLinked(2, 7), "family", 1.5, "2nd and 7th lords connected");
  add(s.housesLinked(9, 7) || s.housesLinked(4, 7), "family", 1, "7th connected to 9th or 4th");
  add(s.influences("Guru", 7) || s.influences("Guru", 5), "family", 1, "Guru influences 7th or 5th");
  add(s.influences("Shani", 7), "family", 0.75, "Shani influences 7th");
  const diff = love - family + 0.1;
  const kind = diff >= 1.25 ? "love" : diff <= -0.75 ? "arranged" : "both";
  return answer(
    "marriage_type",
    "Will I have a love marriage or an arranged marriage?",
    {
      love: "You lean towards choosing your own partner.",
      arranged: "You lean towards a match brought together by family.",
      both: "A blend of your own choice and family approval looks likely.",
    }[kind],
    [
      {
        love: "Romance and personal choice have a strong say in your life. You may fall for someone you meet through study, work, friends or online, and prefer to decide for yourself.",
        arranged: "Family and tradition carry weight in your married life. An introduction through relatives or trusted contacts is well supported, and their blessing matters to you.",
        both: "Both personal choice and family involvement show up for you. You might find someone yourself and seek your family's blessing, or meet through family and take time to know each other.",
      }[kind],
      "This shows a leaning only. Your circumstances and your own wishes ultimately decide how you marry.",
    ],
    {
      tips: ["Get to know each other's values before committing.", "Involve family early and calmly so they feel included."],
      basis: [...reasons, `Love ${love} vs arranged ${family}`],
    },
  );
}

function spouse(s: Scorer): GuideAnswer {
  const info = s.house(7);
  const sign = SIGN_TRAITS[info.rashi];
  const influence = info.occupants.find((g) => g !== info.lord) ?? info.lord;
  const meeting: Record<number, string> = {
    1: "through your own initiative", 2: "through family", 3: "through siblings, neighbours, messages or a short trip",
    4: "near home or through your mother's side", 5: "through study, hobbies or romance", 6: "through daily work or colleagues",
    7: "through business, travel or social dealings", 8: "unexpectedly, or through a friend's introduction", 9: "through higher study, travel or a religious or family event",
    10: "through work or professional circles", 11: "through friends or social networks", 12: "away from your hometown, online or in a quiet setting",
  };
  const work = influence === info.lord ? traits(info.lord).work : `${traits(info.lord).work}; or ${traits(influence).work}`;
  return answer(
    "spouse",
    "What will my spouse be like?",
    `Your spouse is likely to be ${traits(influence).partner}.`,
    [`${sign.partner} You may meet ${meeting[s.at(info.lord).house]}.`],
    {
      items: [
        { title: "Nature", body: `${cap(traits(info.lord).partner)}.` },
        { title: "Values", body: `They are likely to care about ${sign.values}.` },
        { title: "Possible work", body: `Fields such as ${work} may suit them.` },
      ],
      tips: ["Use this as a rough sketch; real people are always richer than a description."],
      basis: [s.describeHouse(7), `Main influence: ${influence}`],
    },
  );
}

function siblings(s: Scorer): GuideAnswer {
  const keys: Graha[] = [s.lord(3), "Mangala"];
  const younger = s.houseScore(3);
  const elder = s.houseScore(11);
  const score = blend([younger, 3], [elder, 1.5], [s.planet("Mangala"), 1.5], [s.varga("D3", keys), 1]);
  const b = band(score);
  const lean =
    Math.abs(younger - elder) < 0.8
      ? "Your ties with elder and younger siblings look fairly even."
      : younger > elder
        ? "You may find it especially easy to get along with younger siblings or cousins."
        : "Elder siblings or cousins may be a particular source of support.";
  return answer(
    "siblings",
    "How will my relationship with my siblings be?",
    pick(b, {
      strong: "Supportive and friendly ties with siblings are indicated.",
      mixed: "A generally good bond, with occasional differences.",
      effort: "The bond with siblings may need extra understanding.",
    }),
    [
      pick(b, {
        strong: "Brothers and sisters, or cousins close to you, are likely to stand by you. You can share responsibilities and enjoy each other's company.",
        mixed: "There is goodwill between you and your siblings, though opinions or priorities may sometimes clash. Staying in touch keeps the bond healthy.",
        effort: "Distance, rivalry or different temperaments may create gaps at times. Small, regular gestures help rebuild closeness.",
      }),
      lean,
    ],
    {
      tips: ["Keep money and shared property matters clear and written down.", "Stay in touch even when life gets busy."],
      basis: [s.describeHouse(3), s.describeHouse(11), s.describePlanet("Mangala"), s.describeVarga("D3", keys), total(score)],
    },
  );
}

// ------------------------------------------------------------ challenges

function hardest(s: Scorer): GuideAnswer {
  const question = "Which phase of life may be hardest for me, and what can help?";
  const phase = s.hardestPhase();
  if (!phase) {
    return answer("hardest_phase", question, "No single demanding phase stands out.", ["Steady habits and good support help in every phase of life."]);
  }
  const t = traits(phase.lord);
  const score = s.period(phase.lord);
  const past = Date.parse(phase.end) < s.now;
  const current = Date.parse(phase.start) <= s.now && !past;
  return answer(
    "hardest_phase",
    question,
    score > 0.3
      ? "Even your more demanding phase looks fairly manageable."
      : `A phase that tests ${t.theme} may ask the most of you.`,
    [
      `${current ? "You are in this phase now." : past ? "This phase is already behind you." : "This phase lies ahead."} Compared with your other chapters, it may bring more ${t.strain}. Matters connected with ${AREA_LINKS[s.at(phase.lord).house]} can need extra attention.`,
      "A demanding phase is not bad throughout. It has lighter stretches, and the patience and skills you build in it often support you later.",
    ],
    {
      timing: [{ label: "More demanding phase", start: phase.start, end: phase.end }],
      tips: [t.remedy, "Keep some savings aside and avoid rushed commitments.", "Lean on trusted people instead of handling everything alone."],
      basis: [`${phase.lord} mahadasha, period score ${score.toFixed(1)}, role ${s.at(phase.lord).role}`, s.describePlanet(phase.lord)],
    },
  );
}

function sadeSatiWindow(result: SadeSatiResult, now: number): GuideTiming[] {
  const periods = result.periods.filter((p) => p.kind === "sade_sati").sort((x, y) => x.start.localeCompare(y.start));
  const groups: Array<{ start: string; end: string }> = [];
  for (const p of periods) {
    const last = groups[groups.length - 1];
    if (last && Date.parse(p.start) - Date.parse(last.end) < 1.5 * YEAR_MS) last.end = p.end;
    else groups.push({ start: p.start, end: p.end });
  }
  const next = groups.find((g) => Date.parse(g.end) > now);
  return next ? [{ label: "Seven-and-a-half-year testing phase", ...next }] : [];
}

function doshas(s: Scorer, input: GuideInputs): GuideAnswer {
  const { mangal, kaalSarp, sadeSati } = input;
  const items: GuideItem[] = [];
  const tips: string[] = [];
  let count = 0;
  if (mangal.status === "present") {
    count++;
    items.push({ title: "Intensity in relationships", label: "Mangal dosha", body: "This is a common pattern linked with strong energy and impatience in partnership. Calm communication and a well-matched partner are the traditional response." });
    tips.push("On Tuesdays, offer prayers in your own way or donate red lentils.", traits("Mangala").remedy);
  } else if (mangal.status === "cancelled") {
    items.push({ title: "Intensity in relationships (eased)", label: "Mangal dosha", body: "This pattern appears, but other factors traditionally cancel or soften it, so it is not considered a concern." });
  } else if (mangal.status === "indeterminate") {
    items.push({ title: "Intensity in relationships (unclear)", label: "Mangal dosha", body: "A more exact birth time is needed to judge this pattern." });
  }
  if (kaalSarp.status === "present") {
    count++;
    items.push({ title: "Uneven early progress", label: "Kaal Sarp dosha", body: "Some traditions link this pattern with delays and sudden turns, especially earlier in life. Views on it differ widely, and many successful people have it." });
    tips.push(traits("Rahu").remedy, "If it suits your faith, a simple Monday prayer is a traditional practice.");
  } else if (kaalSarp.status === "indeterminate") {
    items.push({ title: "Uneven early progress (unclear)", label: "Kaal Sarp dosha", body: "A more exact birth time is needed to judge this pattern." });
  }
  if (sadeSati.active || sadeSati.small_panoti) {
    count++;
    items.push(
      sadeSati.active
        ? { title: "A testing phase is running", label: "Sade Sati", body: "Everyone passes through this phase of about seven and a half years a few times in life. It tends to bring responsibility and slower results, and rewards honest, steady work." }
        : { title: "A lighter testing phase is running", label: "Shani dhaiya", body: "This shorter phase of about two and a half years can add pressure around home or responsibilities. Steady routines help." },
    );
    tips.push(traits("Shani").remedy);
  }
  return answer(
    "doshas",
    "Are there any difficult patterns in my life, and how can I ease them?",
    count === 0
      ? "None of the common difficult patterns is active for you."
      : count === 1
        ? "One common pattern is present, and it can be handled calmly."
        : "A few common patterns are present, and simple steps can help.",
    [
      count === 0
        ? "The well-known patterns people often worry about are not active in your case right now. You can go ahead with your plans without concern on this front."
        : "These patterns are very common and describe tendencies only. They are no reason for fear, and costly rituals are not needed.",
    ],
    {
      items,
      timing: sadeSatiWindow(sadeSati, s.now),
      tips: tips.length ? [...new Set(tips)] : ["Keep up honest work, kindness and a balanced routine."],
      basis: [
        `Mangal dosha: ${mangal.status} (Mars in ${mangal.houses_from_lagna} from Lagna, ${mangal.houses_from_moon} from Moon, ${mangal.houses_from_venus} from Venus)`,
        `Kaal Sarp: ${kaalSarp.status}${kaalSarp.type ? ` (${kaalSarp.type})` : ""}`,
        `Sade Sati: ${sadeSati.active ? sadeSati.phase : sadeSati.small_panoti ? "small panoti" : "inactive"}`,
      ],
    },
  );
}

function fame(s: Scorer): GuideAnswer {
  const yogas = presentYogas(s).filter((id) => FAME_COMBINATIONS.includes(id));
  const score =
    blend([s.houseScore(10), 2.5], [s.houseScore(11), 1], [s.planet("Surya"), 1.5], [s.planet("Chandra"), 1], [s.houseScore(1), 1]) +
    Math.min(0.6, yogas.length * 0.3) - 0.3;
  const b = band(score);
  const source = s.house(10).occupants[0] ?? s.lord(10);
  const windows = s.windows({ houses: [10, 11, 1], karakas: ["Surya"], minAge: 18, maxAge: 75, horizonYears: 15, count: 1, quality: 1 });
  return answer(
    "fame",
    "Will I become well known?",
    pick(b, {
      strong: "You have good promise for recognition and a strong public name.",
      mixed: "You are likely to be respected within your own field and circle.",
      effort: "Recognition is likely to come quietly and gradually.",
    }),
    [
      pick(b, {
        strong: "Your work and personality can attract attention. With consistent effort, your name may travel well beyond your immediate circle.",
        mixed: "Respect among colleagues, clients or your community is well within reach. Wider fame depends a lot on how visible you choose to make your work.",
        effort: "You may do your best work away from the spotlight. Appreciation tends to build slowly, through people who know the quality of what you do.",
      }),
      `Recognition is most likely through ${link(s, 10)}, and in areas such as ${traits(source).work}.`,
    ],
    {
      timing: s.timing(windows, "Good for visibility"),
      tips: ["Share your work regularly so the right people can see it.", "Build a reputation for reliability; it lasts longer than quick attention."],
      basis: [s.describeHouse(10), s.describeHouse(11), s.describePlanet("Surya"), s.describePlanet("Chandra"), `Supportive yogas: ${yogas.join(", ") || "none"}`, total(score)],
    },
  );
}

function gemstones(input: GuideInputs): GuideAnswer {
  const purpose: Record<string, string> = {
    life: "Traditionally worn for confidence and overall wellbeing.",
    lucky: "Traditionally worn for luck and support.",
    fortune: "Traditionally worn for fortune and growth.",
  };
  const seen = new Set<string>();
  const items = input.gemstones
    .filter((gem) => !seen.has(gem.gemstone) && seen.add(gem.gemstone))
    .map((gem) => ({ title: gem.gemstone, label: gem.title, body: `${purpose[gem.role] ?? "A traditional choice for you."} ${gem.how_to_wear}` }));
  const sapphire = items.some((item) => item.title.includes("Blue Sapphire"));
  return answer(
    "gemstones",
    "Which gemstones suit me, and what care should I take?",
    items[0] ? `${items[0].title} is the main stone traditionally suggested for you.` : "No particular gemstone is suggested.",
    [
      "Gemstones are an optional traditional custom. There is no need to wear one to do well in life, and you never need all of them together.",
      ...(sapphire ? ["Blue Sapphire is traditionally treated with extra caution, so many people try it for a few days first or skip it."] : []),
    ],
    {
      items,
      tips: [
        "Set a modest budget. An expensive stone is not required, and a simpler substitute is often used.",
        "Buy from a trusted seller and ask for an independent authenticity certificate.",
        "Be wary of anyone who pressures you or promises guaranteed results.",
        "Stop wearing it if it irritates your skin or makes you uneasy.",
      ],
      basis: input.gemstones.map((gem) => `${gem.title}: ${gem.gemstone}. ${gem.rationale}`),
    },
  );
}

// ---------------------------------------------------------------- career

const workInfluence = (s: Scorer): Graha => s.house(10).occupants[0] ?? s.lord(10);

function growth(s: Scorer): GuideAnswer {
  const yogas = presentYogas(s).filter((id) => HELPFUL_COMBINATIONS[id]);
  const priority = ["raja", "dhana", "gajakesari"];
  yogas.sort((x, y) => Number(priority.includes(y)) - Number(priority.includes(x)));
  const windows = s.windows({ houses: [10, 11, 2, 9], minAge: 18, maxAge: 70, horizonYears: 12, count: 3, quality: 1 });
  const source = workInfluence(s);
  return answer(
    "career_growth",
    "When can I earn more and grow in my career?",
    windows.length ? "Your more promising periods for growth are listed below." : "Steady effort matters more than any single period now.",
    [
      `${timingNote(windows, "During these periods, promotions, better income or new opportunities are more likely to come within reach.")} Work in ${traits(source).work} may suit your strengths.`,
      yogas.length
        ? "You also have some helpful combinations that can support success when you act on them."
        : `None of the special combinations checked here stands out, which is common. Your progress rests on your own ability, especially being ${traits(strongest(s, [s.lord(10), s.lord(11), s.lord(2)])).self}.`,
    ],
    {
      items: yogas.slice(0, 4).map((id) => ({ ...HELPFUL_COMBINATIONS[id]! })),
      timing: s.timing(windows, "Good for growth"),
      tips: ["Build useful skills before a good period begins.", "Save a fixed share of every increase in income."],
      basis: [s.describeHouse(10), s.describeHouse(11), s.describeHouse(2), `Yogas: ${yogas.join(", ") || "none"}`, ...s.describeWindows(windows)],
    },
  );
}

function jobChange(s: Scorer): GuideAnswer {
  const windows = s.windows({ houses: [12, 3, 5, 9, 10], karakas: ["Rahu", "Ketu"], minAge: 20, maxAge: 62, horizonYears: 8, quality: 0 });
  const movable = rashiProfile(s.house(10).rashi).modality;
  return answer(
    "job_change",
    "When might I change jobs?",
    windows.length ? "These are the coming periods when a change of work is more likely." : "No particular time for a job change stands out.",
    [
      timingNote(windows, "In these stretches you may feel ready for a new role, employer or direction. A change could also happen within the same organisation."),
      {
        movable: "You tend to welcome change at work and may switch paths more than once.",
        fixed: "You prefer stability at work and usually move only for a solid reason.",
        dual: "You adapt well at work and can handle more than one kind of role.",
      }[movable],
    ],
    {
      timing: s.timing(windows, "Change more likely"),
      tips: ["Where possible, secure the next offer before leaving.", "Compare learning and growth as well as salary."],
      basis: [s.describeHouse(10), `10th sign modality: ${movable}`, ...s.describeWindows(windows)],
    },
  );
}

function jobOrBusiness(s: Scorer): GuideAnswer {
  const job = blend([s.houseScore(6), 2], [s.planet("Shani"), 1.5], [s.planet("Surya"), 1]) + (s.housesLinked(6, 10) ? 0.5 : 0);
  const business =
    blend([s.houseScore(7), 2], [s.houseScore(3), 1], [s.planet("Budha"), 1.5], [s.houseScore(11), 1]) + (s.housesLinked(7, 10) || s.housesLinked(7, 11) ? 0.5 : 0);
  const diff = business - job + 0.2;
  const kind = diff > 0.5 ? "business" : diff < -0.5 ? "job" : "both";
  return answer(
    "job_or_business",
    "Is a job or a business better for me?",
    { job: "A steady job looks like the more natural fit.", business: "Business or independent work looks promising for you.", both: "Both can work; starting with a job and moving gradually is a good path." }[kind],
    [
      {
        job: "You are likely to thrive with a clear role, regular income and room to grow inside an organisation. Reliability and skill in handling daily challenges are your strengths.",
        business: "Initiative, dealing with people and spotting opportunities come fairly naturally to you. Running something of your own, or working independently, can reward you.",
        both: "You have support for both employment and enterprise. Gaining experience in a job first, then trying a venture on the side, lets you use both.",
      }[kind],
      kind === "business" && s.houseScore(7) < 0
        ? "Choose partners carefully and put every agreement in writing."
        : `Fields such as ${traits(workInfluence(s)).work} are worth considering.`,
    ],
    {
      tips:
        kind === "job"
          ? ["Keep upgrading your skills to stay valuable.", "A side project can satisfy any wish to build something of your own."]
          : ["Test an idea on a small scale before investing heavily.", "Keep an emergency fund and separate business money from personal money."],
      basis: [s.describeHouse(6), s.describeHouse(7), s.describeHouse(3), `Job ${job.toFixed(1)} vs business ${business.toFixed(1)}`],
    },
  );
}

// ------------------------------------------------------------------ home

function homeScore(s: Scorer) {
  return blend([s.houseScore(4), 3], [s.planet("Mangala"), 1.5], [s.planet("Shukra"), 1], [s.planet("Shani"), 0.75], [s.varga("D4", [s.lord(4), "Mangala"]), 1.5]);
}

function house(s: Scorer): GuideAnswer {
  const score = homeScore(s);
  const b = band(score);
  const windows = s.windows({ houses: [4, 11, 2], karakas: ["Mangala"], minAge: 25, maxAge: 70, horizonYears: 15 });
  const away = [9, 12, 3].includes(s.at(s.lord(4)).house) || s.at("Rahu").house === 4;
  return answer(
    "own_house",
    "Will I own a home?",
    pick(b, {
      strong: "The prospects for owning a home are good.",
      mixed: "Owning a home looks achievable with planning.",
      effort: "Owning a home may take longer and need careful saving.",
    }),
    [
      pick(b, {
        strong: "Property and comforts are well supported for you. You may find good opportunities to buy or build, and enjoy what you own.",
        mixed: "You have reasonable support for owning property. Steady saving and choosing the right moment will matter most.",
        effort: "Buying property may involve delays or extra effort. Patient saving and modest first steps can still get you there.",
      }) + ` You are likely to want ${SIGN_TRAITS[s.house(4).rashi].home}.`,
      away ? "Your home may well be away from where you were born." : `For you, matters of home are linked with ${link(s, 4)}.`,
    ],
    {
      timing: s.timing(windows, "Favourable for property"),
      tips: ["Check legal papers carefully before paying anything.", "Keep loan repayments comfortably within your income."],
      basis: [s.describeHouse(4), s.describePlanet("Mangala"), s.describePlanet("Shukra"), s.describePlanet("Shani"), s.describeVarga("D4", [s.lord(4), "Mangala"]), total(score), ...s.describeWindows(windows)],
    },
  );
}

// ---------------------------------------------------------------- health

function healthScore(s: Scorer) {
  const sixth = s.at(s.lord(6)).house;
  return blend([s.houseScore(1), 3], [s.planet(s.a.lagnaLord), 1.5], [s.planet("Surya"), 1], [s.planet("Chandra"), 1], [s.houseScore(8), 1]) - ([1, 8].includes(sixth) ? 0.4 : 0);
}

function health(s: Scorer): GuideAnswer {
  const score = healthScore(s);
  const b = band(score);
  const strained = [...new Set<Graha>([...s.house(6).occupants, ...s.house(8).occupants, weakest(s, s.a.grahas.map((g) => g.graha)), s.lord(6)])].slice(0, 3);
  return answer(
    "health",
    "How is my health likely to be, and what should I look after?",
    pick(b, {
      strong: "Your general vitality looks good.",
      mixed: "Your health looks fair and benefits from regular habits.",
      effort: "Your wellbeing deserves steady, attentive care.",
    }),
    [
      pick(b, {
        strong: "You are traditionally seen as having good energy and the ability to recover well. Sensible habits will help you keep it that way.",
        mixed: "Your energy is generally adequate but can dip when routine slips. Sleep, movement and regular meals make a noticeable difference.",
        effort: "Your energy may fluctuate, so rest and prevention are worth taking seriously. This is a traditional tendency and says nothing certain about any illness.",
      }),
      `Traditional associations suggest paying some attention to ${strained.map((g) => traits(g).wellbeing).join("; ")}. These are general pointers, and only a doctor can assess your health.`,
    ],
    {
      tips: ["Keep regular sleep, meals and physical activity.", "Have routine check-ups and see a doctor about any symptom that worries you.", traits(strained[0]!).remedy],
      basis: [s.describeHouse(1), s.describeHouse(6), s.describeHouse(8), `Focus areas from: ${strained.join(", ")}`, total(score)],
    },
  );
}

// ------------------------------------------------------------- education

function educationScore(s: Scorer) {
  return blend([s.houseScore(5), 2], [s.houseScore(4), 1.5], [s.planet("Budha"), 1.5], [s.planet("Guru"), 1.5], [s.varga("D24", [s.lord(5), "Budha"]), 1]) * 1.2 + 0.1;
}

function education(s: Scorer): GuideAnswer {
  const score = educationScore(s);
  const b = band(score);
  const higher = band(blend([s.houseScore(9), 2], [s.planet("Guru"), 1], [score, 1.5]));
  const block = s.house(5).occupants.find((g) => ["Shani", "Rahu", "Ketu", "Mangala"].includes(g)) ?? weakest(s, [s.lord(4), s.lord(5), "Budha"]);
  const abroadReasons: string[] = [];
  if (s.housesLinked(9, 12)) abroadReasons.push("9th and 12th connected");
  if (s.housesLinked(4, 12) || s.housesLinked(5, 12)) abroadReasons.push("4th/5th connected to 12th");
  if ([4, 9, 12].includes(s.at("Rahu").house)) abroadReasons.push("Rahu in 4th, 9th or 12th");
  if (s.housesLinked(5, 9) || s.housesLinked(4, 9)) abroadReasons.push("4th/5th connected to 9th");
  const abroad = abroadReasons.length >= 3 ? "good" : abroadReasons.length >= 1 ? "some" : "low";
  const windows = s.windows({ houses: [5, 9, 4], karakas: ["Budha", "Guru"], minAge: 14, maxAge: 40, horizonYears: 8 });
  return answer(
    "education",
    "How will my studies go, and could I study further or abroad?",
    pick(b, {
      strong: "Learning is one of your strengths.",
      mixed: "You can do well in studies with consistent effort.",
      effort: "Studies may need extra persistence, and you can still progress well.",
    }),
    [
      `The main hurdle to watch for is ${traits(block).studyBlock}. You may enjoy ${traits(strongest(s, [s.lord(5), s.lord(4), "Budha", "Guru"])).study}.`,
    ],
    {
      items: [
        {
          title: "Further studies",
          body: pick(higher, {
            strong: "Higher education is well supported. A specialised or advanced course could serve you well.",
            mixed: "Further study is worthwhile when it has a clear purpose for your goals.",
            effort: "Shorter, practical or skill-based courses may suit you better than a very long academic route.",
          }),
        },
        {
          title: "Studying abroad",
          body: {
            good: "There are encouraging signs for studying abroad or far from home.",
            some: "Studying away from home is possible, especially with early planning.",
            low: "Study closer to home looks more natural, though online or later opportunities abroad remain open to you.",
          }[abroad],
        },
      ],
      timing: s.timing(windows, "Good for learning"),
      tips: ["Study in short, regular sessions.", traits(block).remedy],
      basis: [s.describeHouse(4), s.describeHouse(5), s.describeHouse(9), s.describeVarga("D24", [s.lord(5), "Budha"]), `Abroad factors: ${abroadReasons.join(", ") || "none"}`, total(score)],
    },
  );
}

// ------------------------------------------------------------ categories

export function buildCategories(s: Scorer, input: GuideInputs): GuideCategory[] {
  const overview = (b: Band, strong: string, mixed: string, effort: string) => pick(b, { strong, mixed, effort });
  const family = blend([s.houseScore(7), 1], [s.houseScore(5), 1], [s.houseScore(4), 1], [s.houseScore(2), 1]) * 1.4;
  const career = blend([s.houseScore(10), 1.5], [s.houseScore(11), 1], [s.houseScore(2), 1]) * 1.3 +
    Math.min(0.9, presentYogas(s).filter((id) => HELPFUL_COMBINATIONS[id]).length * 0.3);
  const now = s.a.currentMahadasha;
  return [
    {
      id: "family",
      title: "Love, marriage and family",
      overview: overview(band(family), "Close relationships are a real source of strength for you.", "Your relationships bring both joy and lessons, and grow with care.", "Family life rewards patience and honest conversation for you."),
      answers: [marriage(s, input), children(s), marriageType(s), spouse(s), siblings(s)],
    },
    {
      id: "challenges",
      title: "Challenges, luck and recognition",
      overview: now
        ? `Your current chapter of life puts the focus on ${traits(now.lord).theme}. Here is how to handle harder stretches and make the most of your luck.`
        : "Here is how to handle harder stretches and make the most of your luck.",
      answers: [hardest(s), doshas(s, input), fame(s), gemstones(input)],
    },
    {
      id: "career",
      title: "Career and money",
      overview: overview(band(career), "Work and earnings are well supported in your life.", "Your career and income can grow steadily with good choices.", "Career progress may be gradual, and persistence pays off for you."),
      answers: [growth(s), jobChange(s), jobOrBusiness(s)],
    },
    {
      id: "home",
      title: "Home and comfort",
      overview: overview(band(s.houseScore(4) * 0.7), "Home is likely to be a place of comfort and support.", "A settled home life comes with some planning and adjustment.", "Peace and stability at home grow as you build them patiently."),
      answers: [house(s)],
    },
    {
      id: "health",
      title: "Health and wellbeing",
      overview: overview(band(healthScore(s)), "You start with a good base of energy.", "Balance and routine are the keys to your wellbeing.", "Gentle, consistent self-care supports you best."),
      answers: [health(s)],
    },
    {
      id: "education",
      title: "Education and learning",
      overview: overview(band(educationScore(s)), "Study and learning come to you quite naturally.", "You learn well when you have a clear goal and routine.", "You learn best at your own pace and in practical ways."),
      answers: [education(s)],
    },
  ];
}
