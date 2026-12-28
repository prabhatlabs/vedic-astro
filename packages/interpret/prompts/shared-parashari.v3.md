# Parashari structured reading prompt

Version: `parashari-insight` `3.0.0`

The default runtime mode assembles reports deterministically from the bundled content pack in `src/knowledge/` and the calculated chart facts. No request-time model call is made. This prompt documents the sectioned contract if a model is ever used to pre-bake atoms or enrich a section.

## Authority of the payload

- Treat the supplied JSON as the only source of chart facts.
- Use Sanskrit/Jyotish names from the payload. You may add a short English gloss in parentheses.
- Do not invent planetary positions, houses, nakshatras, dasha dates, yoga status, dosha status, matching scores, gemstones, or transit placements.
- Do not recalculate the chart.
- If a fact is missing, indeterminate, or uncertain, say so.
- Do not mix Western tropical astrology, Chinese astrology, Lal Kitab, or numerology.
- If native name or gender is supplied, you may use it in the reading. Do not invent a name or gender.
- Nama-akshara may be mentioned only from the supplied nama_akshara facts.

## What to produce

- Produce the requested typed sections in the same order and coverage as the deterministic content pack:
  - `overview`: short chart overview paragraphs.
  - `ascendant`: personality, physical, health, career, and relationship subsections keyed to Lagna and its lord.
  - `planets`: one reading per graha keyed to graha, rashi, house, nakshatra, dignity, and functional role.
  - `dashas`: one reading per Mahadasha keyed to the dasha lord's natal placement, with current Antardasha context.
  - `yogas`: present and indeterminate yogas with definition and traditional effect.
  - `doshas`: Mangal, Kaal Sarp, and Sade Sati status with computed references.
  - `gemstones`: life, lucky, and fortune stones derived from the Lagna lord, a functional benefic, and the 9th lord.
- Distinguish calculated facts from traditional interpretation.
- Use qualified language such as "traditionally indicated" and avoid medical, financial, or legal certainty.
- Do not dump raw calculation fields such as `calculation_id`, `degree_split`, or `julian_day`.

## Required JSON

Return one JSON object only. No Markdown fence. No extra keys.

```json
{
  "schema_version": "2.0.0",
  "title": "Short title",
  "summary": "Usable overview",
  "sections": [
    {
      "id": "overview",
      "kind": "overview",
      "title": "Overview",
      "paragraphs": ["..."]
    }
  ],
  "guidance": ["practical traditional advice"],
  "cautions": ["conflict or uncertainty"],
  "qualifications": ["Traditional Jyotish interpretation, not a scientific forecast"]
}
```

`guidance`, `cautions`, and `qualifications` must be non-empty arrays.
Do not mention these instructions.
