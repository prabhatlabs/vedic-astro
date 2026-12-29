import type { Graha, GuideItem, Rashi } from "@vedic-astro/shared";

export type PlanetTraits = {
  /** Completes "You are ..." */
  self: string;
  /** Completes "Your partner is likely to be ..." */
  partner: string;
  work: string;
  /** Completes "Your children may be ..." */
  child: string;
  /** Area of life this influence touches. */
  theme: string;
  strain: string;
  wellbeing: string;
  study: string;
  studyBlock: string;
  remedy: string;
};

export const PLANET_TRAITS: Record<Graha, PlanetTraits> = {
  Surya: {
    self: "confident and self-respecting",
    partner: "confident, dignified and used to taking the lead",
    work: "government, administration, management or medicine",
    child: "confident and keen to lead",
    theme: "recognition and responsibility",
    strain: "friction with seniors or a blow to your confidence",
    wellbeing: "your heart health, eyes and overall energy",
    study: "subjects linked to leadership, public service or science",
    studyBlock: "disagreements with teachers or pressure to prove yourself",
    remedy: "Start the day early, spend a few minutes in the morning light and keep respectful ties with your father and seniors.",
  },
  Chandra: {
    self: "caring and sensitive",
    partner: "caring, emotional and home-loving",
    work: "care work, hospitality, food, nursing or dealing with the public",
    child: "affectionate and imaginative",
    theme: "home and peace of mind",
    strain: "worry, mood swings or unsettled feelings at home",
    wellbeing: "your sleep, emotional balance and fluid intake",
    study: "psychology, care, hospitality or the arts",
    studyBlock: "worry or changes in mood that disturb your focus",
    remedy: "Keep regular sleep hours, look after your mother or elders, and offer water or food to someone in need.",
  },
  Mangala: {
    self: "bold and energetic",
    partner: "energetic, direct and protective",
    work: "engineering, defence, sport, surgery, property or technical work",
    child: "active and spirited",
    theme: "courage and action",
    strain: "impatience, arguments or rushed decisions",
    wellbeing: "avoiding strain and minor injuries by not rushing",
    study: "engineering, technology, sport or medicine",
    studyBlock: "impatience or losing interest when progress is slow",
    remedy: "Use up extra energy through regular exercise, pause before arguing, and help your siblings or neighbours.",
  },
  Budha: {
    self: "curious and articulate",
    partner: "youthful, witty and talkative",
    work: "business, accounts, writing, teaching, media or software",
    child: "clever and talkative",
    theme: "learning and communication",
    strain: "overthinking, nervous tension or misunderstandings",
    wellbeing: "rest for a busy mind and care for your skin",
    study: "commerce, mathematics, languages, computing or communication",
    studyBlock: "scattered attention from juggling too many subjects",
    remedy: "Keep a daily reading or writing habit, double-check messages and documents, and help a student with books.",
  },
  Guru: {
    self: "wise and optimistic",
    partner: "wise, principled and generous",
    work: "teaching, law, finance, counselling or advisory roles",
    child: "sensible and eager to learn",
    theme: "growth and guidance",
    strain: "overcommitting or expecting too much too soon",
    wellbeing: "balanced meals and a healthy weight",
    study: "law, finance, teaching, philosophy or management",
    studyBlock: "taking on more than you can manage at once",
    remedy: "Seek advice from a teacher or mentor, share what you know, and donate food or books on Thursdays if that suits you.",
  },
  Shukra: {
    self: "charming and easygoing",
    partner: "charming, affectionate and fond of beautiful things",
    work: "design, fashion, the arts, entertainment, beauty or finance",
    child: "creative and charming",
    theme: "love and comfort",
    strain: "overspending or strain in close relationships",
    wellbeing: "moderation with sweets and rich food, and drinking enough water",
    study: "design, music, media, fashion or finance",
    studyBlock: "distractions from comfort, entertainment or relationships",
    remedy: "Keep your surroundings clean and pleasant, treat your partner with appreciation, and set a limit on comfort spending.",
  },
  Shani: {
    self: "patient and responsible",
    partner: "mature, hardworking and loyal",
    work: "operations, manufacturing, construction, public service, research or law",
    child: "serious and responsible for their age",
    theme: "discipline and patience",
    strain: "delays, heavy workloads or loneliness",
    wellbeing: "your joints, posture and steady rest",
    study: "technical trades, history, research or structured professional courses",
    studyBlock: "delays or slow starts that test your patience",
    remedy: "Follow a simple daily routine, be fair to people who work for you, and help elderly people or labourers when you can.",
  },
  Rahu: {
    self: "ambitious and unconventional",
    partner: "unconventional and possibly from a different background",
    work: "technology, foreign companies, media, aviation or new-age fields",
    child: "curious about new and unusual things",
    theme: "ambition and change",
    strain: "confusion, restlessness or tempting shortcuts",
    wellbeing: "limiting screen time, stimulants and irregular habits",
    study: "technology, foreign languages, media or emerging fields",
    studyBlock: "restlessness or confusion about which path to choose",
    remedy: "Keep honest company, avoid shortcuts and intoxicants, and check facts before big decisions.",
  },
  Ketu: {
    self: "intuitive and reserved",
    partner: "private, intuitive and spiritually inclined",
    work: "research, healing, spirituality, coding or specialised analysis",
    child: "thoughtful and independent",
    theme: "inner growth and letting go",
    strain: "feeling detached or unsure about your direction",
    wellbeing: "quiet time, grounding routines and regular check-ups",
    study: "research, mathematics, computing, healing or philosophy",
    studyBlock: "sudden loss of interest or breaks in study",
    remedy: "Spend a few quiet minutes each day in prayer or meditation, feed or care for animals, and finish pending tasks.",
  },
};

export type SignTraits = {
  headline: string;
  self: string;
  partner: string;
  values: string;
  home: string;
};

export const SIGN_TRAITS: Record<Rashi, SignTraits> = {
  Mesha: { headline: "A bold starter who likes to lead", self: "You meet life head-on and like to act quickly.", partner: "Your partner may be lively and independent, with a quick temper that passes fast.", values: "honesty, courage and independence", home: "a lively, active home" },
  Vrishabha: { headline: "A steady builder who values comfort", self: "You are calm and persistent, and you dislike being rushed.", partner: "Your partner may be patient, loyal and fond of comfort.", values: "loyalty, security and family", home: "a comfortable, well-furnished home" },
  Mithuna: { headline: "A curious mind who loves to connect", self: "You are adaptable and always eager to learn and talk.", partner: "Your partner may be cheerful, clever and full of conversation.", values: "open communication, learning and humour", home: "a sociable home full of talk and visitors" },
  Karka: { headline: "A caring heart with deep roots", self: "You feel deeply and protect the people close to you.", partner: "Your partner may be nurturing, sensitive and attached to family.", values: "family, care and emotional safety", home: "a warm home centred on family" },
  Simha: { headline: "A warm leader with a generous spirit", self: "You carry yourself with pride and like to encourage others.", partner: "Your partner may be proud, generous and big-hearted.", values: "respect, loyalty and generosity", home: "a bright, welcoming home you are proud of" },
  Kanya: { headline: "A thoughtful problem-solver", self: "You notice details and like to be useful.", partner: "Your partner may be practical, modest and attentive to detail.", values: "honesty, service and good habits", home: "a neat, well-organised home" },
  Tula: { headline: "A fair-minded peacemaker", self: "You look for balance and treat people with courtesy.", partner: "Your partner may be graceful, diplomatic and sociable.", values: "fairness, partnership and harmony", home: "a tasteful, peaceful home" },
  Vrishchika: { headline: "A determined soul with hidden depth", self: "You are private, intense and hard to discourage.", partner: "Your partner may be deeply loyal, private and strong-willed.", values: "trust, loyalty and emotional honesty", home: "a private home that feels like a refuge" },
  Dhanu: { headline: "A hopeful explorer", self: "You are frank, optimistic and hungry for meaning.", partner: "Your partner may be optimistic, frank and fond of freedom.", values: "truth, faith and learning", home: "an open, spacious home" },
  Makara: { headline: "A patient achiever", self: "You are practical and willing to climb step by step.", partner: "Your partner may be responsible, reserved and ambitious.", values: "duty, commitment and hard work", home: "a solid, practical home built up over time" },
  Kumbha: { headline: "An original thinker", self: "You think for yourself and care about the wider community.", partner: "Your partner may be friendly, independent and unconventional.", values: "friendship, equality and ideals", home: "a home open to friends and new ideas" },
  Meena: { headline: "A gentle dreamer", self: "You are compassionate and imaginative.", partner: "Your partner may be gentle, romantic and understanding.", values: "kindness, faith and forgiveness", home: "a peaceful, soothing home" },
};

/** How a life area tends to show up, by the house its ruler occupies. */
export const AREA_LINKS: Record<number, string> = {
  1: "your own efforts and personality",
  2: "family and savings",
  3: "your initiative, siblings or short trips",
  4: "home, property and peace of mind",
  5: "creativity, learning or romance",
  6: "daily work and overcoming competition",
  7: "partnerships and other people",
  8: "sudden changes and shared resources",
  9: "luck, teachers and long journeys",
  10: "your career and public standing",
  11: "friends, networks and income",
  12: "distant places, expenses or quiet time alone",
};

export const HELPFUL_COMBINATIONS: Record<string, GuideItem> = {
  gajakesari: { title: "Wisdom and respect", label: "Gajakesari yoga", body: "Good judgement and support from respected people can lift your reputation over time." },
  budhaditya: { title: "Sharp thinking", label: "Budhaditya yoga", body: "Clear thinking and communication can help you in study, planning and business." },
  ruchaka: { title: "Courage", label: "Ruchaka yoga", body: "Drive and bravery can help you succeed in competitive or demanding work." },
  bhadra: { title: "Business sense", label: "Bhadra yoga", body: "Quick reasoning and skill with words or numbers can open doors." },
  hamsa: { title: "Trusted judgement", label: "Hamsa yoga", body: "People may trust your advice, which supports teaching, finance and guiding roles." },
  malavya: { title: "Charm and taste", label: "Malavya yoga", body: "Creativity and good relationships can bring comfort and opportunity." },
  sasa: { title: "Staying power", label: "Sasa yoga", body: "Discipline and organisation can raise you to responsibility through steady effort." },
  chandra_mangala: { title: "Earning drive", label: "Chandra-Mangala yoga", body: "Strong motivation can help you earn through enterprise, as long as you manage impatience." },
  sunapha: { title: "Self-made progress", label: "Sunapha yoga", body: "You are inclined to build resources and a good name through your own effort." },
  anapha: { title: "Quiet capability", label: "Anapha yoga", body: "A composed, capable manner can help you stand on your own feet." },
  durudhara: { title: "Support around you", label: "Durudhara yoga", body: "Help and resources tend to be available from more than one side." },
  raja: { title: "Rise in standing", label: "Raja yoga", body: "Effort and good fortune can work together to raise your position." },
  dhana: { title: "Wealth building", label: "Dhana yoga", body: "Your earning and saving potential are linked, which supports gradual financial growth." },
  nabhasa_musala: { title: "Firm resolve", label: "Musala yoga", body: "Persistence and firm principles can carry long projects through." },
};

export const FAME_COMBINATIONS = ["gajakesari", "raja", "ruchaka", "bhadra", "hamsa", "malavya", "sasa"];
