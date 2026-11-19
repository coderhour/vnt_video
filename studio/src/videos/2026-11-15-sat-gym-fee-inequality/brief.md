# Builder brief: 2026-11-15-sat-gym-fee-inequality

Contract: `narration.json` + `verify.py` + `question.json` (bank sat_math_algebra_template:c1-092). Don't change any maths or meaning.
SAT, not AMC: on-screen marker "SAT-style" (never "AMC"); Thumb chip "SAT Math Practice". Never write "SAT" as a noun alone on screen.
Viewers are teens 14–17: same Vantee style, slightly less babyish visuals. Choices are lettered A–D: A 120, B 121, C 134, D 135 (answer A).
Model video for layout/components: `2026-11-13-sat-parabola-line`.

## THE ANSWER LEAK (most important)
The answer 120 = 15 × 8 = 360 − 240. Anything that shows those numbers early gives it away.
- Before sol1 starts (intro, question, asked, try1): NO cost totals, no "30 × 8", "45 × 8", "15 a month" savings, no graph.
  Only the two gym cards (Gym A: "fee $k + $30/month", Gym B: "$45/month, no fee") and a month strip.
- Never draw the cost graph (lines y = 45x, y = k + 30x) with a numbered y-axis or a real k before the reveal (sol1b line 6,
  "one hundred twenty!"). The cost graph only appears in sol3 (after the reveal). If you want a graph in the intro, use axes with NO
  numbers, intercept labelled just "k", and do not put the crossing on a labelled month tick.
- sol1: write "k < 135" (line 4) and "k ≥ 120" (sol1b line 4) as the voice says them; the boxed answer 120 only on sol1b line 6 (chime at END of line).
- Variant: answer 119 = 12 × 10 − 1. No "12 a month", "108", "120" or any graph on screen before variant-sol starts.
- Thumb: the two gym cards ("Gym A: $k + $30/mo" vs "Gym B: $45/mo") and a big hook "Does a tie count?" or "Least fee k?".
  NO 120, no 360, no totals. Chip "SAT Math Practice".

## Figures
Gym cards: two rounded cards side by side (Gym A primary green #0cc281, Gym B violet #7b61ff), each with a small dumbbell/tag icon
(drawn shapes, no brand), price in KaTeX ≥ 56 px. Month strip: 10 small boxes numbered 1–10 under the cards; months 8 and 9
highlightable (8 = "A not cheaper" amber/red outline, 9 = "A cheaper" green outline).
Desmos-style panel (sol3, our own drawing, white card, no Desmos logo/screenshot): maths plane y up, x ∈ [0, 11] months (ticks every 1),
y ∈ [0, 500] dollars (ticks every 100). Lines from the same formulas as verify.py: Gym B y = 45x (violet), Gym A y = k + 30x (green).
Slider bar "k = 120" below the plane. At k = 120 the lines cross at (8, 360): gold dot, label "(8, 360) tie". Readouts at x = 9:
A 390, B 405. At k = 119 the crossing moves to x ≈ 7.93 (visually almost the same!), so show it with readouts at x = 8: "A 359 < B 360".
The slider moves ONLY between 120 and 119 (step, not a smooth tween through other values).

## Scenes (key visuals per line)
- intro: gym cards + month strip from frame 0. L1 cards pop in (A's "fee $k" highlighted). L2 underline/marker on a placeholder
  phrase chip "does not cost less" (red #ef4343) — the "one small phrase".
- question: full prompt card (KaTeX for k, 30, 45, 9, 8) + choices A 120, B 121, C 134, D 135, all visible by ~8 s (start of this scene).
  Keep the gym cards small at the side. Each prompt sentence highlights as it is read (L2–L6). L7–L8 choices highlight in turn.
- asked: L1 month 9 box green "A cheaper", month 8 box red outline "A NOT cheaper"; highlight "does not cost less" in the prompt.
  L2 highlight "least" and "whole number" and show goal chip "least whole k = ?".
- try1: PauseCard, Countdown seconds=5, question still visible.
- sol1: right panel equation rows (KaTeX ≥ 48 px), left the gym cards. L1 rows "A: k + 30n", "B: 45n" (n = months, label it "n = months").
  L2 "30 · 9 = 270", "45 · 9 = 405". L3 "k + 270 < 405" (the "<" highlighted). L4 "−270 both sides" → "k < 135".
- sol1b: L1 "30 · 8 = 240", "45 · 8 = 360", row "k + 240 ? 360". L2 big callout: "does not cost less" = "costs the same or more" = "≥",
  with a small "tie ✓" badge. L3 "k + 240 ≥ 360" (≥ highlighted). L4 "k ≥ 120". L5 number line 115…140: closed dot at 120, open dot
  at 135, segment shaded between; labels "k ≥ 120", "k < 135". L6 Answer chip "k = 120" (choice A) + chime at END of line; closed dot
  pulses. L7 check row "120 + 240 = 360 = 45 · 8" with "tie → A not cheaper ✓".
- sol2: savings ladder. L1 "45 − 30 = 15 saved per month". L2 a bar "fee k" (debt) that the savings must cover; a row of month blocks
  of 15 each. L3 8 blocks fill: "15 · 8 = 120". L4 "not cheaper yet → k ≥ 120". L5 9th block: "15 · 9 = 135", "cheaper → k < 135"
  (L6 row "k < 135"). L6 same number line as sol1b, answer 120 again. L7 two badges "inequalities: always works" / "savings: faster".
- sol3: calculator panel (see Figures). L1 panel appears. L2 type the two equations into the left list ("y = 45x", "y = k + 30x"),
  slider "k" appears. L3 slider at 120, lines drawn, crossing dot at (8, 360) "tie". L4 vertical line at x = 9: readouts A 390, B 405
  ("390 < 405 ✓"). L5 slider steps to 119; readouts at x = 8: "A 359 < B 360 → already cheaper ✗". Small note: "k = 119 too small".
- traps: three cards in a row (red header with the choice letter + value), each showing the slip:
  "B 121": row "k + 240 > 360" with ">" in red, beside the correct "≥" in green; note "tie allowed at 120".
  "C 134": number line 120…134 with the RIGHT end circled in red, "greatest, not least".
  "D 135": row "k + 270 = 405" with "=" in red; L6 "at 135: 405 = 405 tie → A not cheaper ✗".
  L7 rule card: "less than (<)" vs "not less than (≥)".
- variant: prompt card: Plan A "fee $k + $20/month", Plan B "$32/month", 10 months: A costs less; 9 months: A does not cost less;
  "greatest whole k = ?" (highlight "greatest"). No savings or totals on screen. try2 PauseCard seconds=5.
- variant-sol: L1 "32 − 20 = 12 per month". L2 "12 · 9 = 108 → k ≥ 108". L3 "12 · 10 = 120 → k < 120". L4 number line 105…122:
  closed dot 108, open dot 120; Answer chip "k = 119" (chime at END of line). L5 small note "120? tie at 10 months: 120 + 200 = 320 = 32 · 10 ✗".
- recap: 3 rule rows ("sentence → inequality", "does not cost less → ≥ (tie counts)", "fit both, pick least / greatest"), then
  `<SignOff start={at(scene, 3, 0.1)} text="Watch the small words!" />` on the last line.

## Packaging
meta.json exists (title, description, contest "SAT", tags, pinned_comment, short.challenge 5). Replace the literal "CHAPTERS" line in
its description with the tts.py chapter list. Leave no "status". `contest` "SAT" routes the footer to the College Board note.
