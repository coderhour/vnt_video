# Build brief: 2026-12-24-height-cuts-long-side
Question `amc_practice_amc8_geometry_template:c1-440`. Answer **14** (index 1). Variant answer **7**. NEAR (new script; no parent scenes to reuse).
Prompt (verbatim): "In right triangle \(ABC\) shown, \(CH\) is perpendicular to \(AB\). What is \(HB - AH\)?" Choices: 10, 14, 18, 24, 32.
The 30 and 40 and the right angle at C are only in the bank's figure: they must be on our figure from frame 0.

## Global rules
- `narration.json` and `verify.py` are the contract. Line numbers are 1-based within a scene. Numbers on screen = numbers spoken in that line.
- Full prompt card + five choice chips on screen by ~8 s. Value chips WITHOUT letters (A, B, C are points here, and the voice names choices by value).
- Pixels: 1920×1080 frame, y down; stage above y ≈ 860; figure on the left (x < 800), equation rows on the right (x 860–1880), one equality per row, KaTeX ≥ 56 px, `\dfrac` only.
- Colours: triangle / rectangle `#333333`, known or matching pieces `#0cc281`, unknown piece `#7b61ff`, traps `#ef4343`, correct `#21c45d`.
- Reveal lines: chime at the END of the line, the one strong motion beat. Pause cards: `<Countdown seconds={5}>`, question still visible.
- Chip "AMC 8-style · Level 4". Tag "not drawn to scale" on every pre-pause figure and on the variant card.
- Never before sol1: 50, CH = 24, AH = 18, HB = 32. Never 14 as the answer before sol1-finish L3 (it is only a choice chip). Never 9 or 7 in the variant before variant-answer.

## Figures
All figures: A = (110, 690), B = (760, 690); C is always on the half circle over AB (the right angle at C is true), H under it. The figure morphs along that circle.
**P (intro → try1), OFF scale**: H at x = 390, C = (390, 368). Every labelled leg used as a ruler puts HB − AH nearest 10. Labels "30", "40", square marks at C and H.
**S (sol1 → traps, recap), TRUE, 13 px per unit**: H at x = 344, C = (344, 378).
**V-P (variant, try2), OFF scale**: same shape as S. "12" on AC, bracket "16", "?" under HB.
**V-S (variant-answer), TRUE, 40.625 px per unit**: H at x = 475.6, C = (475.6, 367.5).

## Scenes
- intro: P draws; CH drops from C to H; AH and HB glow in two colours. No numbers spoken; chip "HB − AH = ?".
- question: L2 pulse the square at C; L3 pulse 30, then 40; L4 pulse CH and the square at H; L5 HB then AH glow, chips pulse 10, 14, 18, 24, 32.
- asked: L1 brackets under AH and HB, row "longer − shorter"; L2 tag "not drawn to scale" pulses.
- sol1-long: L2 rows `30² = 900`, `40² = 1600`; L3 `900 + 1600 = 2500`, `2500 = 50²`, `AB = 50` with a bracket under AB.
- sol1-match: L1 tint ACH, square at H; L2 angle A arc shared, both triangles pulled apart side by side, turned the same way (A at the left, right angle marked); L3 "same shape = similar";
  L4 big one: 30 over 50, row `\dfrac{30}{50} = \dfrac{3}{5}`; L5 small one: AH and 30 glow; L6 `AH = \dfrac{3}{5} × 30`, `AH = 18`, label 18 on AH.
- sol1-finish: L1 `HB = 50 − 18`, `HB = 32`; L2 `32 − 18` with no result; L3 `14` green, chip 14 ✓.
- sol2: figure S without 18 / 32 / 14. L1 CH glows; L2 left triangle tint, `CH² = 30² − AH²`; L3 right tint, `CH² = 40² − HB²`; L4 `HB² − AH² = 1600 − 900`;
  L5 `HB² − AH² = 700`, `(HB + AH)(HB − AH) = 700`; L6 bracket AB, `HB + AH = 50`; L7 `50 × (HB − AH) = 700`, `HB − AH = 14`; L8 "when to use it" pill.
- traps: L1 chips 18 and 32 red, pieces glow; L2 `32 − 18`; L3 chip 24, CH red, `18² + 24² = 30²`; L4 only CH pulses; L5 chip 10, `40 − 30 = 10`; L6 legs red, pieces along AB green.
- variant / try2: V-P + card "Right angle at C, CH ⟂ AB, AC = 12, AB = 16. HB = ?". No choices.
- variant-answer: L1 the two shapes side by side; L2 `\dfrac{12}{16} = \dfrac{3}{4}`, `AH = \dfrac{3}{4} × 12`, `AH = 9`; L3 `16 − 9`, no result; L4 `HB = 7`; L5 BC fades to dashed grey.
- recap: L1 three nested copies light up; L2 matching legs glow; L3 `<SignOff text="See you soon!" />`.

## As built (differs from the plan above)
- Five choices are a column (x 890) in question, asked, try1, sol1-finish and traps; facts and rows start at x 1100. Question card is a full-width strip on top.
- AH is violet and HB green all the way through. asked: "shorter" / "longer" under the pieces instead of brackets.
- sol1-long L1 adds `AC² + BC² = AB²`. sol1-match: the small copy slides out, once it has passed, the big one fades in beside it, both turned with A at the left; L5 adds `AH/30 = 3/5`.
- sol2: rows change at "And a square…": `HB² − AH² = 700` moves to the top. L4 adds `40² − HB² = 30² − AH²`.
- traps: each chip keeps a short note beside it; the pieces glow violet and green in L6.
- sol1-match shows `∠H = 90°`, `∠A is in both` before the copies; sol2 L1 a "CH is in both triangles" pill.
- Fixed offsets where words.json bunches words: sol1-finish L2 +64 ("thirty-two"), traps L1 +52 / +142, L3 +74.
- recap: three copies side by side (C H B, A H C, A C B) and `AH/AC = AC/AB`; SignOff starts at "See you soon!".

## Traps
18 = AH · 32 = HB · 24 = height CH · 10 = 40 − 30 (legs).

## Thumb
Hook "Longer by How Much?" (last word red). Figure P with 30 and 40, HB and AH in two colours, no 50 and no answer.
