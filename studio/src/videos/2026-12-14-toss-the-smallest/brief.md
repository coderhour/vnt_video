# Build brief: 2026-12-14-toss-the-smallest

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-203` (difficulty 5). Answer **21.75** (choice C,
index 2). Variant (mean 30, median 32, range 12) answer **32.25** (spoken "thirty-two and a quarter").
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (same topic, different problem): `2026-11-17-mean-median-up-2` and `2026-11-18-mean-90-median-88`.** Keep
visuals different from both: no "budget" bar, no balance/see-saw around the mean. Use the five-slot list described below.

**No figure.** The bank has no SVG. Visuals: a row of five sorted number slots, limit tags above slots, and equation rows.
Nothing is drawn to scale (no number line before the pause), so there is no off-scale concern. If you add a number line
after the pause, only mark numbers spoken on that line.

Bank prompt (verbatim on the question card): "A list of five whole numbers has mean \(20\), median \(21\), and range
\(10\). Its smallest number is removed. What is the greatest possible mean of the four numbers left?"
Choices (in this order, as in the bank): A 21.25, B 21.50, C 21.75, D 22.00, E 22.25.

Hook pattern: **guess first** (assigned trap-first was NOT used: the bank's tempting trap, 22.00, is the choice right next
to the answer 21.75). The hook names no size, no method, rules out no choice. "Soren" is the assigned character name.

## Global rules
- Full question card AND the five-choice row on screen by ~8 s: both appear at question L1 ("Hi, I'm Vantee.") and stay
  through try1. L2–L5 only highlight.
- Never show 21.75, "13" as the smallest, 87, a ✓ on C, or "3n + 62" before sol1-push. Never show 21.75 / ✓ on C before
  sol1-check L6. The lead-in sol1-check L5 shows `100 − 13 = 87` and `87 ÷ 4 = ?` (a "?" only).
- Never show the variant answer 32.25, 129, 21 (variant smallest), 62 or "3n + 88" before variant-answer. The variant and
  try2 cards show only the variant question (no choices).
- Pre-pause scenes (intro, question, asked, try1) show only 20, 21, 10, 5, 4 and the choices. No 100 (the total is part of
  the solution), no 11, 12, 13.
- Shown == said: numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Choices on screen as decimals (21.25 … 22.25) as in the bank; spoken as "and a quarter / a half / three quarters".
  Mean values in equations can be written `87 ÷ 4 = 21.75` (a decimal on screen is fine; the voice says the fraction form).
- The letter **n** (italic, secondary `#7b61ff`) is the smallest number. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end
  before x ≈ 1880. Use `\dfrac` for any fraction, never `\tfrac`. One equation per row; never chain a false equation
  (write `3n + 62 ≥ 100` and `3n ≥ 38` as two rows).
- Answer reveals (sol1-check L6, variant-answer L6): chime at the END of the line; the strong motion beat is here.
- Trap cards use error red `#ef4343`; correct/working lists use success `#21c45d`.

## Shared visual: the five-slot list
Five rounded slots in a row, sorted small → big, ~200 px wide each, 32 px gap, centred, y ≈ 380 (stage) or scaled 0.7 at
y ≈ 170 when equations share the screen. Under the slots, faint labels "1st 2nd 3rd 4th 5th". The 3rd slot always shows
**21** (median, outlined in secondary purple). Slot 1 is "smallest" (green outline), slot 5 "biggest". A bracket from slot 1
to slot 5 labelled "range 10" appears when the range is mentioned. Values fill in as spoken; empty slots show "?".

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the five-slot list, big, all "?" except a "21" in the middle slot, with a small "mean 20" chip above it. On
"tosses out" the first slot shakes and slides off down-left (fades to 30%, a dashed empty outline stays). On "Guess" a
"Guess first!" pill pops; a big "new mean = ?" chip with an up arrow rises above the four remaining slots.
Numbers on screen: 20, 21.

### question, 5 lines
Slot row shrinks to the top (scale 0.7, y ≈ 150, first slot back in place). Prompt card (verbatim bank text) under it, and
the choice row (A–E chips) below the card, both in on L1.
- L2: highlight "five whole numbers", "mean 20". L3: highlight "median 21", "range 10", "smallest number is removed".
- L4: highlight "greatest possible mean of the four numbers left". L5: the choice chips pulse one by one as read.

### asked, 2 lines
Right panel "What we know" rows.
- L1: row "sorted: middle = 21" (the 21 slot glows); then the range bracket "biggest = smallest + 10". Numbers: 21, 10.
- L2: the first slot dims with a "leaves" tag; the other four get a bracket "average as HIGH as possible". Numbers: 4.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row visible, calm.

### sol1-total (chapter "Solution 1: shrink the smallest"), 2 lines
- L1: row `5 × 20 = 100`; a "total 100" pill sits above the whole slot row. Numbers: 5, 20, 100.
- L2: slot 1 lifts out; the "100" pill splits: a small piece goes with slot 1, the rest over the four slots ("what's
  left"). Animate: as slot 1's number shrinks (just a "smaller" arrow, no values), the right piece grows. Numbers: 4.

### sol1-limits, 2 lines
- L1: slot 1 shows *n*; slot 5 shows *n + 10*; range bracket "10". Numbers: 10.
- L2: above slot 2 a cap tag "≤ 21"; above slot 4 a cap tag "≤ n + 10". Numbers: 21, 10.

### sol1-push, 4 lines
- L1: an up-arrow "push!" animates on slots 2, 4 (slot 5 is already fixed at n + 10). Numbers: 100.
- L2: slot 2 fills **21**, slot 4 fills **n + 10** (green). Row `n + 21 + 21 + (n + 10) + (n + 10)` then on the next row
  `= 3n + 62` (two rows, the second built on "three n plus sixty-two"). Numbers: 21, 10, 3, 62.
- L3: rows `3n + 62 ≥ 100`, then `3n ≥ 38`. Numbers: 3, 62, 100, 38.
- L4: row `n ≥ \dfrac{38}{3} = 12\dfrac{2}{3}`; then a green pill "n ≥ 13 (whole number)". Numbers: 38, 3, 12⅔, 13.

### sol1-check, 6 lines
Two list rows built under each other, each in five small slots.
- L1: list `12, 21, 21, 22, 22` → sum `= 98`, red tag "2 short". Numbers: 12, 21, 22, 98, 2.
- L2: list `13, 21, 21, 23, 23` → `= 101`, amber tag "1 to spare". Numbers: 13, 21, 23, 101, 1.
- L3: the 4th slot ticks from 23 down to 22 (a single step, not a tween through decimals): `13, 21, 21, 22, 23` →
  `= 100` green. Numbers: 13, 21, 22, 23, 100.
- L4: ticks: "median 21 ✓", `23 − 13 = 10` "range ✓". Numbers: 21, 23, 13, 10.
- L5: slot 13 slides out; rows `100 − 13 = 87` and `87 ÷ 4 = ?`. Numbers: 87, 4 (100, 13 already up).
- L6: `?` becomes **21.75**; the C chip (21.75) in a mini choice row turns green with ✓. Chime at line end.

### sol2 (chapter "Solution 2: test from the top"), 6 lines
Choice chips stacked vertically on the left, E at the top (22.25) down to A (21.25); each tested chip gets a ✗ / ✓.
- L1: arrow points at the top chip. No new numbers.
- L2: rows `4 × 22.25 = 89`, `100 − 89 = 11` ("smallest"). Numbers: 4, 22.25, 89, 11.
- L3: slot list `11, ?, 21, 21, 21` (biggest = 21 forces slots 3–5 to 21), then the row
  `11 + 21 + 21 + 21 + 21 = 95` with red "too small (need 100)"; E chip ✗. Numbers: 21, 11, 95.
- L4: rows `4 × 22 = 88`, `100 − 88 = 12`, tag "max 98" (from sol1); D chip ✗. Numbers: 22, 88, 12, 98.
- L5: rows `4 × 21.75 = 87`, `100 − 87 = 13`; the green list `13, 21, 21, 22, 23` reappears; C chip ✓. Numbers: 21.75, 87, 13.
- L6: "When to use it" pill: "choices close together + each test is quick". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, voiced card full opacity, others dimmed.
- L1–L2 (D, 22.00): L1 rows `100 − 12 = 88`, `88 ÷ 4 = 22`. L2: the "2 short" list `12, 21, 21, 22, 22 = 98` (red),
  stamp "can't happen". Numbers L1: 22, 12, 88, 4. L2: 98.
- L3–L5 (E, 22.25): L3 card header "E: forgot the total 100". L4: rows `biggest ≥ 21 (median)`, `smallest ≥ 11`,
  `100 − 11 = 89`. L5: `89 ÷ 4 = 22.25`, then a red stamp "with 11: total 100 out of reach".
  Numbers L3: 100. L4: 21, 11, 89. L5: 89, 4, 22.25, 11, 100.
- L6–L7 (A, B: real, not best): neutral grey cards (not red: these lists exist). L6 rows `100 − 14 = 86`,
  `86 ÷ 4 = 21.5`. L7 rows `100 − 15 = 85`, `85 ÷ 4 = 21.25`; then a line "smaller smallest → more left" with arrow.
  Numbers L6: 14, 86, 21.5 (L6 also says "A and B"). L7: 15, 85, 21.25.
(verify.py: lists 14, 20, 21, 21, 24 and 15, 18, 21, 21, 25 exist; smallest 11 caps the total at 95; 12 at 98.)

### variant (chapter "Your turn: a variant"), 2 lines
Variant card with a fresh five-slot row (middle slot **32**), chips "mean 30", "range 12". L2: first slot slides off,
"new mean = ?". Numbers: 30, 32, 12, 4. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Variant: the answer"), 6 lines
- L1: `5 × 30 = 150`; slot 1 *n*, slot 5 *n + 12*. Numbers: 5, 30, 150, 12.
- L2: slots 2 and 4 fill 32 and *n + 12*; rows `n + 32 + 32 + (n + 12) + (n + 12)` / `= 3n + 88`. Numbers: 32, 12, 3, 88.
- L3: rows `3n + 88 ≥ 150`, `3n ≥ 62`, `n ≥ \dfrac{62}{3} = 20\dfrac{2}{3}`. Numbers: 150, 3, 62, 20⅔.
- L4: pill `n ≥ 21`; list `21, 32, 32, 32, 33` `= 150` green. Numbers: 21, 32, 33, 150.
- L5: slot 21 slides out; `150 − 21 = 129`, `129 ÷ 4 = ?`. Numbers: 129, 4.
- L6: `?` → **32.25**, green badge. Chime at line end.

### recap (chapter "Recap"), 3 lines
- L1: card "Mean of what's left BIG ⇔ the removed number SMALL". No numbers.
- L2: card "To test a small number: push every other number to its limit". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Until next time, list builder!" />`.

## TTS notes
- "n" alone: if `--check` hears "and"/"in", reword minimally to "the number n" and list it.
- "twenty-one and a quarter" etc. must keep "and a quarter". "four twenty-ones" (sol2 L3) must not become "forty-one".

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"How High Now?"**. Figure: the five-slot row big (`? ? 21 ? ?`), the first slot
flying out (dashed outline left behind), chips "mean 20" and "range 10". Never 21.75, no choice row.

## Title + thumb options (picked #1)
1. `Mean 20, Median 21, Range 10: Toss One | AMC 8 Statistics` (57) / thumb "How High Now?"
2. `Drop the Smallest: Biggest Mean Left? | AMC 8 Statistics` (56) / "Mean 20 → ?"
3. `Toss One Number, Raise the Mean? | AMC 8 Mean and Median` (55) / "Bye, Smallest!"
4. `Five Numbers, One Leaves: New Mean? | AMC 8 Statistics` (53) / "Climb How High?"
5. `The Smallest Leaves: How High Can It Go? | AMC 8 Mean` (52) / "Mean 20, Median 21"
#1 wins: the problem's own numbers are the hook, and "mean median range" are exactly what a parent searches; #2 is
vaguer. Query test: "AMC 8 mean median range problem", "remove smallest number greatest mean" → mean, median, range,
smallest in title / line 1.

## meta.json — written (videos/2026-12-14-toss-the-smallest/meta.json); the builder adds chapter lines.
