import type { ClassicalGraha, Rashi } from "@vedic-astro/shared";

export const RASHI_ORDER: readonly Rashi[] = [
  "Mesha",
  "Vrishabha",
  "Mithuna",
  "Karka",
  "Simha",
  "Kanya",
  "Tula",
  "Vrishchika",
  "Dhanu",
  "Makara",
  "Kumbha",
  "Meena",
];

export const RASHI_LORDS: Record<Rashi, ClassicalGraha> = {
  Mesha: "Mangala",
  Vrishabha: "Shukra",
  Mithuna: "Budha",
  Karka: "Chandra",
  Simha: "Surya",
  Kanya: "Budha",
  Tula: "Shukra",
  Vrishchika: "Mangala",
  Dhanu: "Guru",
  Makara: "Shani",
  Kumbha: "Shani",
  Meena: "Guru",
};

export type RashiProfile = {
  rashi: Rashi;
  english: string;
  lord: ClassicalGraha;
  element: "fire" | "earth" | "air" | "water";
  modality: "movable" | "fixed" | "dual";
  keywords: string[];
  expression: string;
  personality: string;
  physical: string;
  health: string;
  career: string;
  relationship: string;
};

export const RASHI_PROFILES: Record<Rashi, RashiProfile> = {
  Mesha: {
    rashi: "Mesha",
    english: "Aries",
    lord: "Mangala",
    element: "fire",
    modality: "movable",
    keywords: ["initiative", "courage", "directness"],
    expression: "direct, brisk, and pioneering",
    personality:
      "Mesha rising tends to meet life head-on: quick to decide, candid, and energised by fresh challenges. The temperament is enterprising and protective of its independence, though impatience can appear when progress feels slow.",
    physical:
      "The build is often described as compact, active, and expressive in movement, with a strong or prominent head and an alert, direct gaze. Physical energy is quick to rise and quick to recover when rest is respected.",
    health:
      "Traditional readings associate Mesha rising with heat, headaches, and a tendency to push the body too hard. Rest, hydration, and pacing exertion are emphasised rather than sudden bursts followed by exhaustion.",
    career:
      "Career suits pioneering or competitive settings where initiative is rewarded, such as entrepreneurship, sport, engineering, emergency work, or leadership roles. The native does best when allowed to own decisions and move quickly.",
    relationship:
      "Relationships favour honesty and momentum; the native is loyal and passionate but benefits from allowing a partner room to lead sometimes. Directness should be softened with patience during disagreements.",
  },
  Vrishabha: {
    rashi: "Vrishabha",
    english: "Taurus",
    lord: "Shukra",
    element: "earth",
    modality: "fixed",
    keywords: ["stability", "sensuality", "patience"],
    expression: "steady, grounded, and deliberate",
    personality:
      "Vrishabha rising gives a steady, sensory, and reliability-focused temperament. These natives value comfort, beauty, and tangible progress, and tend to be patient until a boundary is crossed.",
    physical:
      "Traditionally associated with a solid, well-proportioned build, a calm face, and an appreciation for good food and pleasant surroundings. Movement tends to be unhurried and grounded.",
    health:
      "Readings emphasise the throat, neck, and metabolic steadiness; moderation in diet and regular movement are traditional recommendations. The native benefits from routines that do not feel overly restrictive.",
    career:
      "Good for finance, design, agriculture, construction, luxury goods, hospitality, and any work that builds lasting value. Patience with slow, compounding results is a professional strength.",
    relationship:
      "Loyal and committed, seeking security and physical affection; possessiveness or resistance to change is the traditional caution. Trust builds through consistency rather than dramatic gestures.",
  },
  Mithuna: {
    rashi: "Mithuna",
    english: "Gemini",
    lord: "Budha",
    element: "air",
    modality: "dual",
    keywords: ["curiosity", "communication", "versatility"],
    expression: "curious, articulate, and adaptable",
    personality:
      "Mithuna rising is curious, communicative, and mentally quick, with a talent for seeing several sides of a question. Variety stimulates them, while routine can feel stifling.",
    physical:
      "Often described as light, expressive, and youthful, with lively eyes and restless hands. The face and gestures carry much of the native's characteristic energy.",
    health:
      "Traditional themes include the lungs, nervous system, and sleep; balancing mental stimulation with rest is advised. Screens and overstimulation are best balanced with quiet time.",
    career:
      "Fits writing, media, teaching, sales, commerce, analysis, and roles that reward adaptability and conversation. Multiple streams of work can be natural when priorities stay clear.",
    relationship:
      "Needs intellectual companionship and open communication; consistency and emotional depth are the growth themes. Honest curiosity about the partner keeps the bond fresh.",
  },
  Karka: {
    rashi: "Karka",
    english: "Cancer",
    lord: "Chandra",
    element: "water",
    modality: "movable",
    keywords: ["care", "memory", "security"],
    expression: "protective, receptive, and emotionally attuned",
    personality:
      "Karka rising is protective, receptive, and strongly tuned to home and emotional memory. These natives lead with care and intuition, and can be private until trust is established.",
    physical:
      "Traditionally linked with a soft or rounded build, expressive eyes, and a sensitive stomach. The face is often gentle and the emotional state shows readily.",
    health:
      "Readings highlight digestion, fluid balance, and emotional stress; warm routines and emotional steadiness support wellbeing. Traditional care centres on regular meals and a calm home atmosphere.",
    career:
      "Suited to caregiving, education, food, hospitality, real estate, counselling, and family-oriented enterprises. Loyalty and intuition guide professional decisions.",
    relationship:
      "Deeply nurturing and loyal, seeking emotional safety; moodiness or indirect communication is the traditional caution. Clear, gentle expression of needs strengthens the bond.",
  },
  Simha: {
    rashi: "Simha",
    english: "Leo",
    lord: "Surya",
    element: "fire",
    modality: "fixed",
    keywords: ["dignity", "leadership", "generosity"],
    expression: "warm, dignified, and expressive",
    personality:
      "Simha rising carries a warm, dignified, and expressive temperament with a natural desire to be seen and respected. Generosity and courage are strengths when ego is kept in service of others.",
    physical:
      "Often described as upright and imposing, with a bright face, strong posture, and expressive hair. Presence is felt before words are spoken.",
    health:
      "Traditional themes include the heart, spine, and eyes; avoiding overheating and managing pride-stress are emphasised. Rest and joyful movement are beneficial.",
    career:
      "Fits leadership, public-facing work, governance, performance, management, and creative direction. The native thrives when credited for genuine contribution.",
    relationship:
      "Loyal, romantic, and protective, needing appreciation and respect; control or hurt pride is the traditional caution. Warm praise and shared celebration sustain affection.",
  },
  Kanya: {
    rashi: "Kanya",
    english: "Virgo",
    lord: "Budha",
    element: "earth",
    modality: "dual",
    keywords: ["discernment", "service", "precision"],
    expression: "observant, precise, and practical",
    personality:
      "Those born with Kanya rising are traditionally described as observant, precise, and service-minded. They notice detail others miss and prefer order, usefulness, and clear improvement over display.",
    physical:
      "The traditional description is neat, modest, and fine-featured, often of medium build with alert, thoughtful eyes. The bearing is composed and understated.",
    health:
      "Readings associate Kanya rising with digestion, nerves, and stress through overthinking; regular meals, rest, and a measured routine are advised. Calm, uncluttered surroundings help.",
    career:
      "A natural fit for analysis, healthcare, editing, accounting, research, teaching, crafts, and advisory or support roles where accuracy matters. Excellence comes through refinement and reliability.",
    relationship:
      "Caring and practical in affection, showing love through helpfulness; the tradition cautions against over-criticism and worry. Reassurance matters more than analysis in close relationships.",
  },
  Tula: {
    rashi: "Tula",
    english: "Libra",
    lord: "Shukra",
    element: "air",
    modality: "movable",
    keywords: ["balance", "fairness", "relationship"],
    expression: "diplomatic, aesthetic, and measured",
    personality:
      "Tula rising seeks balance, fairness, and harmonious exchange. The temperament is diplomatic and aesthetic, weighing options carefully before committing.",
    physical:
      "Traditionally graceful and symmetrical, with a pleasant face and a relaxed, balanced bearing. The native often carries a sense of refinement.",
    health:
      "Themes include the kidneys, lower back, and skin; moderation and avoiding indecision-related strain are emphasised. Beautiful but simple routines are most sustainable.",
    career:
      "Suited to law, design, diplomacy, finance, partnership enterprises, fashion, and mediation. The native negotiates and harmonises competing interests well.",
    relationship:
      "Relationship-oriented and romantic, craving fairness and beauty; difficulty with conflict or pleasing others too much is the traditional caution. Honest boundaries keep partnership healthy.",
  },
  Vrishchika: {
    rashi: "Vrishchika",
    english: "Scorpio",
    lord: "Mangala",
    element: "water",
    modality: "fixed",
    keywords: ["intensity", "depth", "transformation"],
    expression: "intense, private, and penetrating",
    personality:
      "Vrishchika rising is intense, private, and penetrating, with strong emotional focus and investigative drive. These natives commit deeply and detect what is unspoken.",
    physical:
      "Traditionally described with intense eyes, a compact or sturdy build, and an understated but magnetic presence. Stillness often carries more weight than movement.",
    health:
      "Readings point to reproductive and eliminative systems, and the effects of held stress; release and emotional honesty are traditional priorities. Solitude helps the native reset.",
    career:
      "Fits research, medicine, investigation, psychology, occult studies, finance and insurance, and crisis management. The native excels where depth and discretion are required.",
    relationship:
      "Deeply loyal and passionate, seeking trust above all; jealousy, suspicion, or secrecy is the traditional caution. Transparency heals what silence magnifies.",
  },
  Dhanu: {
    rashi: "Dhanu",
    english: "Sagittarius",
    lord: "Guru",
    element: "fire",
    modality: "dual",
    keywords: ["meaning", "freedom", "optimism"],
    expression: "optimistic, candid, and expansive",
    personality:
      "Dhanu rising is optimistic, philosophical, and freedom-loving, drawn to meaning, travel, and big-picture views. Candour and enthusiasm are natural, though follow-through can vary.",
    physical:
      "Often tall or athletic in build, with an open face, long limbs, and an energetic gait. The native looks forward and moves toward the next horizon.",
    health:
      "Traditional themes include the thighs, liver, and excess; moderation in rich food and lifestyle is advised. Outdoor movement and purposeful study support balance.",
    career:
      "Good for teaching, publishing, travel, law, philosophy, advisory roles, and international or entrepreneurial work. Vision and candid speech open doors.",
    relationship:
      "Generous and playful, valuing shared ideals and space; blunt speech or restlessness is the traditional caution. Shared learning keeps the relationship growing.",
  },
  Makara: {
    rashi: "Makara",
    english: "Capricorn",
    lord: "Shani",
    element: "earth",
    modality: "movable",
    keywords: ["discipline", "ambition", "endurance"],
    expression: "pragmatic, composed, and goal-oriented",
    personality:
      "Makara rising is pragmatic, disciplined, and achievement-oriented, with a strong sense of duty and patience for long-term goals. These natives often appear reserved until their dry humour and loyalty show.",
    physical:
      "Traditionally described with a lean or bony frame, serious or composed features, and a steady bearing. The native ages with distinction.",
    health:
      "Readings highlight knees, joints, and the effects of overwork; warmth, rest, and sustainable routines are emphasised. Structured but gentle exercise suits the constitution.",
    career:
      "Fits administration, engineering, finance, construction, government, strategy, and leadership built through endurance. Authority is earned by reliability over time.",
    relationship:
      "Committed, responsible, and slow to open up; workaholism or emotional reserve is the traditional caution. Playfulness and explicit affection soften duty.",
  },
  Kumbha: {
    rashi: "Kumbha",
    english: "Aquarius",
    lord: "Shani",
    element: "air",
    modality: "fixed",
    keywords: ["independence", "humanity", "innovation"],
    expression: "independent, humanitarian, and unconventional",
    personality:
      "Kumbha rising is independent, humanitarian, and forward-looking, often with an unconventional streak. These natives think in systems and values, while remaining somewhat detached emotionally.",
    physical:
      "Traditionally described with an airy build, expressive gestures, and distinctive or unconventional features. The eyes often seem focused on something beyond the immediate.",
    health:
      "Themes include circulation, ankles, and nervous tension; grounding routines and regular movement are advised. Warmth and rhythm steady the system.",
    career:
      "Suited to technology, research, social work, science, networks, reform movements, and innovative organisations. The native thrives where ideas can improve collective life.",
    relationship:
      "Friendship is the foundation; loyal to ideals but sometimes distant or unpredictable emotionally. Sharing causes and ideas sustains intimacy.",
  },
  Meena: {
    rashi: "Meena",
    english: "Pisces",
    lord: "Guru",
    element: "water",
    modality: "dual",
    keywords: ["compassion", "imagination", "intuition"],
    expression: "compassionate, imaginative, and intuitive",
    personality:
      "Meena rising is compassionate, imaginative, and permeable to the feelings of others. The inner life is rich and intuitive, and boundaries can be softer than they appear.",
    physical:
      "Traditionally described with soft features, expressive or dreamy eyes, and a gentle, fluid bearing. The appearance often carries a quiet, artistic quality.",
    health:
      "Readings emphasise immunity, feet, sleep, and sensitivity to substances or atmosphere; rest and clear routines are traditional supports. Water, music, and quiet help restore balance.",
    career:
      "Fits arts, healing, counselling, spirituality, media, charity, and imaginative or service-oriented work. Intuition guides the native toward meaningful roles.",
    relationship:
      "Romantic, empathetic, and devoted, sometimes idealising partners; clarity and healthy boundaries are the traditional caution. Grounded honesty protects the generous heart.",
  },
};

export function rashiProfile(rashi: Rashi): RashiProfile {
  return RASHI_PROFILES[rashi];
}

export function rashiLord(rashi: Rashi): ClassicalGraha {
  return RASHI_LORDS[rashi];
}
