# Packaging: ep 6 "Walking Downhill Blindfolded" (math-ai, designed before the script)

Familiar thing: a real-looking hiker with a soft scarf blindfold on a grassy hillside that slopes down into a valley,
`studio/public/2026-12-08-ai-downhill/hiker.jpg` (AI-generated with `tools/gen_image.py`, twilight sky so it sits in the
dark panel; declare AI imagery on posting). The AI view: the episode's own error valley, glowing: dots at w = 0, 1, 2, 3
(errors 45, 20, 5, 0 from `verify.py`), the smooth curve 5(w − 3)² through them, a glowing ball and amber step arrows.
Never on a thumbnail: the challenge's answer (6), so no "6" anywhere on a thumbnail.

## 5 title + thumb-hook pairs (title ≤ 60, hook first, search words at the end, hook shares no key word with the title)

| # | title | chars | thumb hook | why a 12-year-old clicks |
|---|---|---|---|---|
| 1 | How Does AI Get Better? It Walks Downhill \| Math Behind AI | 58 | Can't SEE the Bottom? | a question they've wondered + an odd answer ("walks downhill?") and a blindfolded person on the image |
| 2 | The Blindfolded Trick That Trains AI \| Math Behind AI | 53 | Feel the SLOPE | "trick" + "blindfolded" is a mystery; but "trains" is a word parents search, not kids |
| 3 | AI Can't See the Answer. So It Feels for It \| Math Behind AI | 60 | Which Way Is DOWN? | paradox, but long, and "feels" edges toward "AI feels" (truth gate): rejected |
| 4 | How AI Learns by Walking Downhill (Math for Kids) | 49 | Can't SEE the Bottom? | clear and searchable; "How AI learns" was ep 5's title search, so it competes with our own video |
| 5 | Gradient Descent Explained for Kids \| Math Behind AI | 52 | Which Way Is DOWN? | best keyword match for students who already know the term; reads as homework |

Picked 3 for variants: **1** (a kid question + a strange answer; "get better" is how kids say "learn"), **2** (backup:
the blindfold mystery), **5** (search-only fallback). Final: **title 1**.

Query test (searches a kid or parent types): "how does AI get better", "how does AI learn", "gradient descent for kids",
"math behind AI for kids". Title 1 has "How Does AI Get Better", "Math Behind AI"; description line 1 adds "AI",
line 3 adds "gradient descent", "how AI learns"; tags add "gradient descent", "how does AI learn".

## Thumbnail variants (`Thumb`, prop `v`; AIThumbFrame, dark series look)
- **b** `thumb-b.jpg` (default): ONE image, the ep 1 / ep 5 winner pattern. `hiker.jpg` fills the left ~60 %: the hiker
  (blindfold clearly visible, arms slightly out, one foot reaching forward) on a slope that runs down to the right. At a
  glowing vertical scan line the photo becomes the dark grid, and the hillside's line continues as the glowing green
  valley curve going down to its bottom and up again. A glowing ball sits on the curve just right of the scan line, with
  2 amber step arrows hopping down toward the bottom (the bottom itself unmarked: no number, no "3"). Hook "Can't SEE the
  Bottom?" ("SEE" amber), `chip={false}`.
- **a** `thumb-a.jpg`: split: the hiker photo left → arrow → right, the glowing chart: the 4 dots at heights 45, 20, 5, 0
  with those numbers beside them (≥ 64 px), arrows hopping dot to dot. Hook "Feel the SLOPE" ("SLOPE" green).
- **c** `thumb-c.jpg`: chart only: the two-dip valley (limit scene: 16, 9, 7, 10, 4, 1, 5), the ball stuck in the small
  dip with a red "?" and a faint arrow to the deeper dip. Hook "STUCK in a Dip?" ("STUCK" amber). Test & Compare
  challenger only (no photo: the ep 1 lesson says the familiar thing usually wins).

Exact gen_image prompts (builder runs them; check the blindfold is clearly a soft fabric blindfold over the eyes, the
person is calm and smiling, the slope gentle and grassy: kid-safe, no cliffs):
- `hiker.jpg` (1:1): `python3 tools/gen_image.py studio/public/2026-12-08-ai-downhill/hiker.jpg 1:1 "Photorealistic photo of a friendly adult hiker wearing a soft red scarf tied as a blindfold over the eyes, smiling calmly, arms held slightly out for balance, one foot carefully reaching forward, standing on a gentle grassy hillside that slopes down to the right into a wide green valley. Outdoor clothing, small backpack. Twilight: deep navy sky fading to near black at the top and right side, the hiker softly lit from the left, sharp focus on the hiker. The hiker in the left half of the frame, the slope and empty dark sky on the right. No text, no logos, no other people, no cliffs, no rocks, no animals."`
- `hiker-wide.jpg` (16:9, hook + summary scenes): `python3 tools/gen_image.py studio/public/2026-12-08-ai-downhill/hiker-wide.jpg 16:9 "<the same prompt>, the hiker in the left third of the frame, the grassy slope running down to the right, empty dark sky over the right half" studio/public/2026-12-08-ai-downhill/hiker.jpg`
  (pass `hiker.jpg` as the reference image so it is the same person and hill).
If the blindfold looks like a gag, a bandage or covers the nose, or the slope looks steep or rocky, re-run.

Feed test and blind check: the builder renders the three variants, then makes the 320×180 / 168×94 sheets next to 2–3
existing posters and runs the blind check (SKILL.md steps 4–5). Expectation to match: "someone blindfolded on a hill,
and a graph like a valley where a ball steps down to the bottom: how AI finds the best answer without seeing it".

## Pick: title 1 + thumb b
Why: b repeats what won eps 1 and 5 (one big familiar thing turning into its AI view in one image, the person is the
biggest object at phone size); the blindfold is instantly readable and strange; the hook "Can't SEE the Bottom?" is
answered by the episode (the AI only learns the error where it stands, and steps by the slope) and shares no key word
with the title (title: How, Does, AI, Get, Better, Walks, Downhill, Math, Behind). Test & Compare: b / a / c.

## The episode must deliver (first 15 s)
Frame 0: this hiker photo (`hiker-wide.jpg`), the blindfold visible. L0 asks how you'd find the bottom blindfolded; L1
"feel which way the ground slopes down": the hiker's foot area pulses and a small arrow points downhill; on L2 "that's
the trick most AIs use" a scan line turns the right side into the glowing valley curve from thumb b, and the ball takes
two hops down. Done by ~0:10.
