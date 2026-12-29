import type { GuideAnswer, GuideCategoryId, InsightGuide } from "@vedic-astro/shared";

export const HERO_FACTS = ["Free to use", "No sign-up", "15 life questions"];

export const SAMPLE_NAME = "Ananya";
export const SAMPLE_TIME_ZONE = "Asia/Kolkata";

export type SampleTab =
  | { id: string; label: string; kind: "about" | "horoscope"; guide: InsightGuide }
  | { id: string; label: string; kind: "answer"; answer: GuideAnswer };

// Excerpts generated once by the report engine for a fictional birth (12 Mar 1996, 08:20, Pune).
export const SAMPLE_TABS: SampleTab[] = [
  {
    id: "about",
    label: "About you",
    kind: "about",
    guide: {
      categories: [],
      disclaimer: "",
      headline: "A gentle dreamer",
      intro: "You are compassionate and imaginative. At heart you tend to be wise and optimistic.",
      readings: [
        {
          id: "nature", title: "Your basic nature",
          label: "Based on your birth weekday (Tuesday)",
          body: "You are energetic, brave and ready to act while others are still thinking. Competition brings out your best. Your temper can rise quickly, but it usually cools just as fast.",
        },
        {
          id: "principles", title: "Your principles",
          label: "Based on your lunar day (Saptami)",
          body: "You believe in openness and keeping life moving. You treat people from different walks of life with respect.",
        },
      ],
    },
  },
  {
    id: "career",
    label: "Career",
    kind: "answer",
    answer: {
      id: "sample_career",
      question: "When can I earn more and grow in my career?",
      verdict: "Your more promising periods for growth are listed below.",
      paragraphs: [
        "During these periods, promotions, better income or new opportunities are more likely to come within reach. Work in teaching, law, finance, counselling or advisory roles may suit your strengths.",
      ],
      items: [],
      timing: [
        { label: "Good for growth", start: "2026-12-29T06:30:00.000Z", end: "2028-01-24T19:19:59.025Z" },
        { label: "Good for growth", start: "2033-12-23T19:19:59.025Z", end: "2035-02-16T19:19:59.025Z" },
      ],
      tips: ["Build useful skills before a good period begins."],
      basis: [],
    },
  },
  {
    id: "love",
    label: "Love",
    kind: "answer",
    answer: {
      id: "sample_love",
      question: "What will my married life be like?",
      verdict: "Marriage can work well when both of you give it patience and care.",
      paragraphs: [
        "Close partnership may ask more effort from you than other areas. Misunderstandings or different expectations can come up, and taking time to choose well makes a real difference.",
      ],
      items: [],
      timing: [{ label: "Supportive for commitment", start: "2026-12-29T06:30:00.000Z", end: "2028-01-24T19:19:59.025Z" }],
      tips: ["Talk openly about money, family and expectations early on."],
      basis: [],
    },
  },
  {
    id: "horoscope",
    label: "Horoscope",
    kind: "horoscope",
    guide: {
      categories: [],
      disclaimer: "",
      headline: "A bright, supportive day ahead",
      intro: "Today, the focus is on work and responsibilities.",
      readings: [
        { id: "work", title: "Work", body: "Work moves at an even pace. Focus on finishing what is already on your plate." },
        { id: "money", title: "Money", body: "Conditions favour income and sensible gains. It is a good time to plan savings." },
        { id: "love", title: "Love and family", body: "Warmth comes easily in relationships. Make time for the people you care about." },
        { id: "health", title: "Wellbeing", body: "Keep a regular routine and your energy should stay even." },
      ],
    },
  },
];

export const LIFE_AREAS: Array<{ id: GuideCategoryId; count: number; question: string; more: string }> = [
  { id: "family", count: 5, question: "What about marriage and family?", more: "Also covers children, love or arranged marriage, your spouse, siblings, and keeping peace at home." },
  { id: "career", count: 3, question: "Job or business for me?", more: "Also covers income growth, changing jobs, and the kind of work that suits your strengths." },
  { id: "challenges", count: 4, question: "Which phase is hardest?", more: "Also covers difficult patterns, luck, recognition, and gemstone suggestions." },
  { id: "home", count: 1, question: "Will I own a home?", more: "Also covers comfort, stability, property timing, and whether home may be away from your birthplace." },
  { id: "health", count: 1, question: "How is my health?", more: "Also covers energy, daily habits, stress, and the areas to watch over." },
  { id: "education", count: 1, question: "How will studies go?", more: "Also covers higher studies, studying abroad, and the subjects and pace that suit you." },
];

export const STEPS = [
  { title: "Share your birth details", body: "Enter your name and the date, time and place you were born." },
  { title: "We calculate your chart", body: "The positions of the planets at that moment are worked out for your birthplace." },
  { title: "Read your answers", body: "Your nature, life questions and horoscope are explained in everyday language." },
];

export const EXPERT_FEATURES = [
  { title: "Panchang", body: "The traditional almanac for your birth day, including tithi, nakshatra, sunrise and sunset." },
  { title: "Vargas", body: "Divisional charts such as D9 and D10, in North or South Indian style." },
  { title: "Dashas", body: "The Vimshottari timeline of life periods, down to three levels." },
  { title: "Lahiri ayanamsa", body: "The standard Indian correction for the sidereal zodiac, with whole-sign houses." },
];

export const FAQS = [
  { question: "Is this really free?", answer: "Yes. Your reading, horoscope and full technical chart are all available at no cost." },
  { question: "Do I need to create an account?", answer: "No. There is no sign-up and we don't ask for an email address or phone number." },
  {
    question: "How accurate does my birth time need to be?",
    answer: "Use the closest time you have. The rising sign can change within a couple of hours, and that affects several answers and their timing.",
  },
  { question: "Do I need to know astrology?", answer: "No. The main reading uses everyday language. The full chart and technical terms are kept in a separate section." },
  {
    question: "How should I use this guidance?",
    answer: "Treat it as traditional guidance for reflection. It describes tendencies, and it doesn't replace medical, financial or legal advice.",
  },
];
