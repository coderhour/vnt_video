# Build brief: 2026-12-14-round-roots-even

AMC 8-style explainer (app-first), question `amc_practice_amc8_arithmetic_template:c1-688` (difficulty 5). Answer **50**
(choice C, index 2). Variant (1 to 50, rounded root ODD) answer **26**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-18-sqrt-closer-above`** (same halfway-square idea, different question). Keep visuals different: that
video used a growing-square picture and blocks between neighbouring squares. This one uses a **hundred chart** coloured by
rounded value and a **number line with halfway ticks**. No growing-square / strip picture here.

Bank prompt (verbatim on the question card): "For how many whole numbers \(n\) from 1 to 100 does \(\sqrt{n}\), rounded to
the nearest whole number, give an even number?"
Choices (in this order): A 40, B 45, C 50, D 55, E 60. Lettered chips are fine (no letter collision; `n` is the only variable).

Hook pattern: **direct challenge** ("Rowan rounds a hundred square roots. Can you count how many come out even?"). Rowan is
only in the hook (the bank prompt names no one); the hook card may show a small "Rowan's challenge" pill. No size claim, no
method named.

## Global rules
- **Full question card AND the 5-choice row on screen by ~8 s** (question L2 at the latest for the card, L4 for the chips,
  which must be up by ~8 s: if L4 starts later, bring the chip row in with the card on L1 and just highlight each chip as it's said).
- Never show 50, a ✓ on chip C, or any total of the even groups before sol1-add L7. The partial sum "4 + 8 + 12 + 16 + 10"
  appears on sol1-add L5 WITHOUT its result; "= 50" lands on L7.
- **Pre-pause chart must not leak**: in intro / question / asked / try1 the hundred chart is plain (all cells neutral grey).
  No colouring of groups, no parity colours, no half-filled chart (half the chart coloured = 50 = the answer). Only cells
  10 and 20 may be outlined in asked L1/L2.
- Never show 26, "8 numbers" for seven's group, or "43" before variant-answer. variant/try2 show only the variant question.
- Show == say: numbers on screen per line are the ones listed below; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Mixed numbers as `2\dfrac{1}{4}` (never
  `\tfrac`). One equation per row; never chain (`(2½)² = 6¼` and `6 = 2 × 3` are two rows).
- Halfway points are shown as `2\dfrac{1}{2}` (spoken "two and a half"), squares as `\left(2\dfrac{1}{2}\right)^2 = 6\dfrac{1}{4}`.
- Colours: even groups primary green `#0cc281` fill (light tint) with dark numbers; odd groups secondary violet `#7b61ff`
  (light tint). Numbers past 100 (ten's group overflow, 101–110) drawn as dashed ghost cells in error red `#ef4343`.
  Correct total success `#21c45d`; trap cards error `#ef4343`.
- Answer reveals (sol1-add L7, variant-answer L4): soft chime at the END of the line. Countdown ticks on pause cards.

## Shared visual A: the hundred chart
10 × 10 grid of cells 1–100, row-major (1–10 top row). Cell 64 px, gap 6 px → ~700 px square. Default position: left
half, top-left (120, 140). Cell numbers 30 px is too small for "maths ≥ 48 px" → the chart is a *picture*, numbers on it
at 28–30 px are OK as texture, but any number the voice says must ALSO appear big (≥ 48 px) in the right panel.
Groups (rounded value k: cells k²−k+1 … k²+k): 1: 1–2, 2: 3–6, 3: 7–12, 4: 13–20, 5: 21–30, 6: 31–42, 7: 43–56,
8: 57–72, 9: 73–90, 10: 91–100 (+ ghost 101–110 in an 11th row, dashed red, only in sol1-add L4 and traps L3).

## Shared visual B: number line with halfway ticks
Horizontal line x 1000→1840 at y ≈ 300, whole numbers 1…5 as big ticks (1 at x=1040, step 190), halfway ticks
(1½, 2½, 3½, 4½) as short violet dashed ticks. A small "√" marker dot slides on it. Used in sol1-halfway and asked.
Square-root positions must be honest: √10 ≈ 3.16 (just right of 3), √20 ≈ 4.47 (just left of 4½). Not to be used for
any measurement — no off-scale concern (nothing measured; no lengths in this problem).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the plain hundred chart (all neutral), centered-left, with a big `√n → round → even?` chip on the right and a
small pill "Rowan's challenge". On "Can you count" the chip "even?" pulses. Numbers: 100.

### question, 4 lines
L1 ("Hi, I'm Vantee."): chart shrinks to the left; the full prompt card appears on the right, choice chips row under it
(see global rule: by ~8 s). L2: highlight "from 1 to 100" and "√n". L3: highlight "rounded to the nearest whole number"
and "even". L4: chips A–E highlight one by one as said: 40, 45, 50, 55, 60.

### asked, 2 lines
Number line B on the right, chart stays left (plain).
- L1: outline cell 10; the √ dot lands just right of 3 on the number line; row `√10 → 3` with "odd" tag (violet text,
  no cell fill). Numbers: 10, 3.
- L2: outline cell 20; dot sits between 4 and 5 with a "?" above it. Row `√20 → 4 or 5 ?`. Do NOT show the answer for 20
  here (it is answered in sol1-halfway L6). Numbers: 20, 4, 5.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices visible, chart plain.

### sol1-halfway (chapter "Solution 1: square the halfway points"), 7 lines
Number line top-right, equation rows below it (right panel x 1000–1880), chart left.
- L1: halfway tick 2½ glows on the number line. Numbers: 2½.
- L2: row `(2½)² = 6¼`. A dashed "cut" line appears on the chart after cell 6. Numbers: 2½, 6¼.
- L3: row `(1½)² = 2¼`; cut after cell 2; cells 3,4,5,6 fill green with a "2" badge on the group. Numbers: 1½, 2¼, 3, 4, 5, 6, 2.
- L4: badge "4 numbers" on the green group, "first even group" pill. Numbers: 4.
- L5: row `(3½)² = 12¼`; cells 7–12 fill violet, badge "3", "6 numbers". Numbers: 3½, 12¼, 7, 12, 3, 6.
- L6: row `(4½)² = 20¼`; cells 13–20 fill green, badge "4", "8 numbers". Cell 20 now answered (rounds to 4). Numbers: 4½, 20¼, 13, 20, 4, 8.
- L7: a small table "rounds to → how many": 2 → 4, 3 → 6, 4 → 8, with "×2" arrows. Numbers: 4, 2, 6, 3, 8, 4.

### sol1-add, 7 lines
Chart left, a running sum on the right.
- L1: chart fills the rest at once group by group (quick stagger): 5 violet 21–30, 6 green 31–42, 7 violet 43–56, 8 green
  57–72. Right panel lists only the EVEN groups: `2: 4`, `4: 8`, `6: 12`, `8: 16`. Numbers: 4, 8, 12, 16, 2, 4, 6, 8.
- L2: row `(8½)² = 72¼`; cut after cell 72. Numbers: 8½, 72¼, 72. (9's group 73–90 fills violet silently here.)
- L3: row `(9½)² = 90¼`; cut after 90; cell 91 glows. Numbers: 9½, 90¼, 10, 91.
- L4: ten's group 91–110 drawn: 91–100 green in the chart, 101–110 as dashed red ghost cells in an extra row below, a
  "20 numbers" brace over all of it, then a red ✕ over the ghost row. Numbers: 20, 100.
- L5: right panel: `4 + 8 + 12 + 16 + 10` (no result yet). Numbers as said.
- L6: "= ?" pulsing at the end of the sum row. No number.
- L7: `= 50` in success green, chip C gets ✓, confetti light. Chime at line end. Numbers: 50.

### sol2-neighbors (chapter "Solution 2: multiply neighbors"), 5 lines
Fresh layout: no chart; two columns of rows centered.
- L1: title pill "Where does each group end?".
- L2: rows `(2½)² = 6¼` and `6 = 2 × 3` (two rows; highlight 2 and 3 as neighbours). Numbers: 2½, 6¼, 6, 2, 3.
- L3: rows `(3½)² = 12¼` and `12 = 3 × 4`. Numbers: 3½, 12¼, 12, 3, 4.
- L4: rule card: "halfway square = a number × the next one + ¼" (words + small `k(k+1) + \dfrac14` is fine).
- L5: a "¼" tag with "no ties" — a cell never lands exactly on the cut. No new number besides ¼.

### sol2-gaps, 6 lines
A horizontal strip of group-end markers (number line 0→100, compressed, x 120→1800 at y ≈ 300) with ticks at 2, 6, 12,
20, 30, 42, 56, 72, 90 and 100 at the right end.
- L1: ticks pop in left to right as said: 2, 6, 12, 20, 30, 42, 56, 72, 90. Even groups' spans (2–6, 12–20, 30–42,
  56–72, 90–100) get green bars, odd spans violet bars (faint).
- L2: rows `6 − 2 = 4`, `20 − 12 = 8` under their bars. Numbers: 6, 2, 4, 20, 12, 8 (+ the "for two/four" labels 2, 4).
- L3: rows `42 − 30 = 12`, `72 − 56 = 16`. Numbers: 42, 30, 12, 72, 56, 16, 6, 8.
- L4: row `100 − 90 = 10`, then total `50` (green, already revealed). Numbers: 100, 90, 10, 50.
- L5: small "When to pick it" card: "long lists → multiply neighbours". No new numbers.
- L6: violet spans light up with `2, 6, 10, 14, 18`, row `2 + 6 + 10 + 14 + 18 = 50`, then `50 + 50 = 100` as a separate row
  ("all 100 counted"). Numbers: 2, 6, 10, 14, 18, 50, 100.

### traps (chapter "Common traps"), 6 lines
Trap cards (error red border) on the right, the coloured chart (final state) small on the left.
- L1–L2: card "A · 40": ten's group 91–100 dims out on the chart (L1), then flashes back green with "10 is even!" (L2).
  Numbers: 40, 10 / 91, 100.
- L3: card "E · 60": ghost row 101–110 reappears (dashed red) inside the "20 numbers" brace; "half past 100" label.
  Numbers: 60, 20, 100.
- L4: card "B · 45": label "round DOWN". Numbers: 45.
- L5: number line: √8 dot just left of 3 (≈ 2.83), arrows "nearest: 3 ✓" and "down: 2 ✗". Numbers: 8, 3, 2.
- L6: card "D · 55": label "round UP". Numbers: 55.
(Don't show the round-down/round-up group tables; the voice gives no counts.)

### variant (chapter "Your turn: round to odd"), 1 line
Card: "From 1 to 50: for how many n does √n, rounded to the nearest whole number, give an ODD number?" + a plain 5-row
hundred chart (cells 1–50, neutral). Numbers: 1, 50.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card visible, chart plain.

### variant-answer, 4 lines
- L1: cells 1–2, 7–12, 21–30 fill violet with badges 1, 3, 5 and counts 2, 6, 10. Numbers: 1, 2, 3, 6, 5, 10.
- L2: row `6 × 7 = 42`, cut after 42, cells 43–50 fill violet, badge 7, "8 numbers"; cells 51–56 ghost dashed red.
  Numbers: 7, 6, 42, 43, 50, 8.
- L3: row `2 + 6 + 10 + 8` (no result). L4: `= 26` green, chime at line end. Numbers: 26.

### recap (chapter "Recap"), 3 lines
- L1: key-idea card: "Square the halfway points → where each rounding group ends" with `(2½)² = 6¼` mini row.
- L2: "Count only the part that fits your list" with the ten's-group picture (green 91–100 + red ghost).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Round a few roots in your head tonight. Happy rounding!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Nearer 4 or 5?"**. Figure: the hundred chart (plain grey) with three cells pulled
out big: `√20`, `√42`, `√91` each with "→ ?" (no answers, no colouring, no 50, no choices).

## Title + thumb pairs (picked #1)
1. "√1 to √100, Rounded: How Many Even? | AMC 8 Square Roots" (56) + "Nearer 4 or 5?" ← picked
2. "Round 100 Square Roots: How Many Even? | AMC 8 Square Roots" (59) + "Odd or Even?"
3. "Can You Round 100 Roots in Your Head? | AMC 8 Square Roots" (58) + "Count the Evens"
4. "Rounding √n to the Nearest: Count the Evens | AMC 8 Roots" (57) + "Up or Down?"
5. "√n Rounded Is Even: How Many n Up to 100? | AMC 8 Square Roots" (62, too long) + "Rowan's Challenge"
#1 beats #3: it shows the exact range and the "rounded / even" search words in the first 40 chars; #3's hook is vaguer and
"Count the Evens" in the thumb would repeat the title's promise. #2 repeats "Square Roots" twice.
