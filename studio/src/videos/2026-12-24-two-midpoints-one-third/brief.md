# Builder brief: 2026-12-24-two-midpoints-one-third
Question `amc_practice_amc8_mock_test_template:c2-451` (AMC 8, level 4). Answer **15** (index 2, 3rd choice). Variant answer **16**.
NEAR (`2026-10-30-cevian-area-ratio`, `2026-12-22-ad-meets-ef-area`: same topic, other problems). New figure, stock lines only. App-first (`"mp4": "pending"`).

## Prompt (verbatim)
Triangle \(ABC\) has area \(60\). Point \(D\) is the midpoint of \(AB\), point \(F\) is the midpoint of \(BC\), and point \(E\) is on \(AC\) with \(AE : EC = 1 : 2\). What is the area of triangle \(DEF\)?
Choices: 10, 12, 15, 20, 30.

## Figure (screen px, y DOWN; scale or shift as a whole)
A (420, 140), B (160, 760), C (1000, 760) (scalene). D (290, 450), F (580, 760), E (613.3, 346.7) = 1/3 of the way from A to C. DEF light green.
No side has a length label, so there is no ruler; the points sit at their true places because the tick marks say so. Equal ticks: one on AD and DB, two on BF and FC; AC in three equal parts (one part AE, two parts EC).
Corner tints: A amber, B purple, C blue. Variant figure: same A, B, C, D, E; F (440, 760) = 1/3 of the way from B to C.

## Must not be on screen early
- Corners are shown as FRACTIONS (1/6, 1/4, 1/3) until the reveal, because corner B is 15 as well. **15 nowhere (except the choice row) before `sol1c` line 2**; the areas 10, 15, 20 only in traps.
- Before the pause: no line D–C or A–F, no parallel arrows, no corner tints. 16 not before `variant-answer` line 4.

## Scenes
- **intro**: triangle with D, E, F and the green DEF from frame 0; "?" inside it.
- **question**: line 1 "Area 60"; line 2 ticks at D and F; line 3 AC splits into three parts, chip "1 : 2"; line 4 DEF pulses; line 5 choice row, each pops as spoken.
- **asked**: line 0 D, F, then E pulse; line 1 DEF pulses.
- **try1**: `<Countdown seconds={5}>`, figure + question + choices.
- **sol1** (chapter): line 0 three corners tint and slide out a little; line 1 small demo: two triangles, same height, bases 1 and 2 → areas 1 and 2; line 2 line DC, triangle ADC "1/2"; line 3 inside it ADE "1/3 × 1/2 = 1/6".
- **sol1b**: line 0 triangle DBC "1/2"; line 1 BDF "1/2 × 1/2 = 1/4"; line 2 line AF, triangle AFC "1/2"; line 3 CEF "2/3 × 1/2 = 1/3"; line 4 the three products side by side.
- **sol1c**: line 0 "2/12 + 3/12 + 4/12 = 9/12 = 3/4"; line 1 "1/4 × 60"; line 2 green 15 in DEF, chime at END.
- **sol2** (chapter): line 0 parallel arrows on DF and AC; line 1 E slides along AC and back, dashed height from DF stays the same; line 2 E stops at C, triangle DFC; line 3 DBC = 30, then halves at F: 15 | 15; line 4 E slides freely, chip "1 : 2" crossed out; line 5 tip card.
- **traps** (chapter), red cards: 10 = corner A (60 ÷ 6); 20 = corner C (60 ÷ 3); 30 = triangle DBC; 12 = "60 − 48", but "10 + 15 + 20 = 45". Line 4: DEF shaded.
- **variant** (chapter): line 0 "Area 72", D ticks; line 1 "AE : EC = 1 : 2", "BF : FC = 1 : 2", F moves to its new place. **try2**: Countdown 5.
- **variant-answer**: line 0 "1/2 × 1/3 = 1/6 → 12"; line 1 the same → 12; line 2 "2/3 × 2/3 = 4/9 → 32"; line 3 "12 + 12 + 32 = 56", "72 − 56"; line 4 green 16, chime.
- **recap**: line 0 corners fall away; line 1 E slides along AC; line 2 `SignOff` text "Keep sliding!".

## Thumb
Hook "What's Left Inside?" (chip "AMC 8 Practice"). Figure: the triangle with green DEF and "?", ticks and "1 : 2". No 15, no DC or AF line, no parallel arrows.
