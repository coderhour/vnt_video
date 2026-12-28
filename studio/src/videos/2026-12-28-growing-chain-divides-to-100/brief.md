# Build brief: 2026-12-28-growing-chain-divides-to-100

Question `amc_practice_amc10_mixed_template:c4-057` (AMC 10, level 4). Answer **C = 11** (index 2). Variant (total 63) answer **6**.
Parent: `2026-12-24-each-divides-the-next-100` (copy its scenes, colours and layout). `narration.json` and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4",
both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each answer line. The bank has no figure.

Prompt (verbatim): "How many ordered triples \((a, b, c)\) of positive integers with \(a < b < c\) satisfy \(a + b + c = 100\), where \(a\) divides \(b\) and \(b\) divides \(c\)?"
Choices: A \(9\), B \(10\), C \(11\), D \(13\), E \(16\).

## What differs from the parent (watch for leftovers)
- Here **a < b < c is strict**. The parent allows equal neighbours, so (20, 40, 40), (25, 25, 50) and every b = a triple are WRONG here.
- Table counts: a = 1, 2, 4, 5, 10, 20, 25, 50, 100 → **4, 1, 5, 0, 1, 0, 0, 0, 0** (parent: 5, 2, 7, 1, 2, 2, 1, 0, 0).
- Every start has up to three struck middles: b = a ("same as a"), b = half of what's left ("c = b"), b = all of what's left ("c = 0").
- Solution 2 needs rows >= 2 blocks long and at least 3 rows. No "factors minus one", no 28.
- Choices, all trap cards, the variant (63, not 45) and the sign-off are new.

## Visual language (as the parent)
- Voice says first / middle / last; three cards "a first", "b middle", "c last" connect them. a green `#0cc281`, b purple `#7b61ff`, c amber `#f5a524`, good `#21c45d`, bad `#ef4343`.
- Total bar: x 260→1660, 14 px = 1 unit, height 90, y 560. (4, 8, 88) = 56 / 112 / 1232 px. Narrow pieces get their number above with a leader line. Change triples by a cut or crossfade, never a tween.
- Running table (solution 1): x 1240→1800, rows a = 1, 2, 4, 5, 10, 20, 25, 50, 100, pitch 72 px from y = 170. Counts blank until their line. Work area x 120→1160.
- Struck values are red with a short tag (`= a`, `c = b`, `c = 0`). `a | b` uses `\\mid`.

## Scenes
- **intro**: frame 0: cards [3] [?] [?], `a + b + c = 100`, "each divides the next", `a < b < c`. L0 red pill "no answers". L1 the 3 flips to 4, green pill "the most answers". No counts.
- **question**: full card with the verbatim prompt from L0. L1 marks "positive integers", `a < b < c`, `a + b + c = 100`. L2 marks "a divides b", "b divides c", "How many". L3 choices light as read, none favoured.
- **asked**: L0 "b is a multiple of a", "c is a multiple of b". L1 total bar (4, 8, 88), `8 = 2 × 4`, `88 = 11 × 8`, `4 + 8 + 88 = 100` ✓. L2 `a < b < c`, with `a = b` and `b = c` in red, struck (letters only, no example triple).
- **try1**: pause, card and choices visible.
- **sol1-start**: bar (4, 8, 88). L0 b splits into 2 tiles of 4 (56 px), then c into 11 tiles of 8 (112 px). L1 the whole bar = 25 tiles of 4; `a | 100`. L2 `33 × 3 = 99`, red "1 left over", 3 crossed out. L3 the table's start column fills: 1, 2, 4, 5, 10, 20, 25, 50, 100.
- **sol1-one**: L0 bar 1 | 99 (14 / 1386 px), `b + c = 99`. L1 the 99 cuts into equal b-tiles (b = 33: three tiles of 462 px, first purple, two amber); `b | 99`. L2 list 1, 3, 9, 11, 33, 99. L3 strike 1 (`= a`) and 99 (`c = 0`); table 1 → **4**.
- **sol1-two**: L0 `b + c = 98`, two empty job chips. L1 `b | 98`, `2 | b`. L2 factor list 1, 2, 7, 14, 49, 98: 1, 7, 49 grey ("odd"), strike 2 (`= a`) and 98 (`c = 0`), 14 green; table 2 → **1**.
- **sol1-four**: L0 `b + c = 96`, chips `b | 96`, `4 | b`; ends 4 (`= a`) and 96 (`c = 0`) appear struck, with a gap between. L1 8, 12, 16, 24, 32, 48 fill the gap as spoken. L2 48 struck: `96 − 48 = 48`, `c = b`; table 4 → **5**, row glows, pill "biggest group" (pays off the hook).
- **sol1-rest**: one compact row per line.
  - L0 `100 − 5 = 95`: 5 (`= a`), 95 (`c = 0`) struck → **0**.
  - L1 `100 − 10 = 90`: 10, 90 struck, 30 green, `90 − 30 = 60` → **1**.
  - L2 `100 − 20 = 80`: 20, 80 struck, 40 struck `80 − 40 = 40`, `c = b` → **0**.
  - L3 `a = 25`: `b ≥ 50`, `c ≤ 25` ✗; `a = 50`: `b ≥ 100` ✗; `a = 100`: nothing left ✗ → **0, 0, 0**.
- **sol1-answer**: L0 `4 + 1 + 5 + 1 =` with an empty slot. L1 `11` reveal, choice C green.
- **sol2-blocks** (a = 4):
  - L0 "1 block = 4". L1 25 unit squares in a line (44 px pitch, x 410→1510), first green, 24 grey, `25 − 1 = 24`.
  - L2 the 24 rearrange into rows of 2 (purple top row, 11 amber rows, cell 44 px, y 210→738); green block apart on the left; side note "(4, 8, 88)".
  - L3 crossfade to rows of 12: 2 rows, cell 70 px (840 × 140), purple over amber, red tag `b = c = 48`.
  - L4 gallery of all 8 rectangles: cell 18 px, 60 px gaps, bottoms at y = 770, x from 210, row lengths 1, 2, 3, 4, 6, 8, 12, 24 with 24, 12, 8, 6, 4, 3, 2, 1 rows. Labels (row length, 48 px, y = 822) at x = 219, 306, 411, 534, 684, 870, 1110, 1494. Turn red: 12 and 24 on "three rows" ("too few rows"), 1 on "two or more blocks" ("b = a").
  - L5 rows of 2, 3, 4, 6, 8 light green as spoken, then "5 ✓" matching solution 1.
- **sol2-all**: 8 columns a = 1, 2, 4, 5, 10, 20, 25, 50 (pitch 170, first at x = 480), row labels x ≤ 380.
  - L0 row "start a"; small grey "100: no blocks left". L1 row "blocks left" 99, 49, 24, 19, 9, 4, 3, 1, note `100 ÷ a − 1`.
  - L2 rule chip "rows ≥ 2 long, at least 3 rows"; worked list `3 × 33, 9 × 11, 11 × 9, 33 × 3` labelled "row length × rows"; count 4.
  - L3 49: `7 × 7` → 1; 24 → 5; 9: `3 × 3` → 1; then 19, 4, 3, 1 → 0 (small note under 4: "2 × 2 has only 2 rows").
  - L4 `4 + 1 + 5 + 1 = 11` ✓. L5 tip card "Pick this when the total is big."
- **traps** (one red card per wrong choice):
  - L0 E 16: `b | (100 − a)` ticked, `a | b` missing; `11 + 5 = 16`. L1 (5, 19, 76): `19 | 76` ✓, `5 | 19` ✗. Small list of the 5 extras: (2, 7, 91), (4, 6, 90), (5, 19, 76), (10, 15, 75), (10, 18, 72).
  - L2 D 13: (20, 40, 40) and (4, 48, 48), `11 + 2 = 13`, "b < c" in red.
  - L3 B 10: `11 − 1 = 10`, (10, 30, 60) in a dashed red outline.
  - L4 A 9: `4 + 5 = 9` (a = 1 and a = 4), the other two 1s greyed.
- **variant**: the full question card with 63 in place of 100 and `a < b < c` kept; mark 63, then "How many". **try2**: pause, card visible.
- **variant-answer**: table that fills in; header chip `a | 63`: 1, 3, 7, 9, 21, 63.
  - L0 62: 1, 2, 31, 62 → only 2 stays (`62 − 31 = 31`, `c = b`) → 1. L1 60: 3, 6, 12, 15, 30, 60 → 6, 12, 15 stay → 3.
  - L2 56: 7, 14, 28, 56 → 14 → 1; 54: 9, 18, 27, 54 → 18 → 1. L3 42: 21, 42 → 0; 63: 0 left → 0.
  - L4 `1 + 3 + 1 + 1 =` with an empty slot. L5 `6` reveal.
- **recap**: L0 chain a → b → c, `a | total`. L1 `a | b`, `b | (total − a)`, `a < b < half of what's left`. L2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Not on screen too early
- 11 as the answer: not before sol1-answer L1 (11 as a factor of 99, or in `88 = 11 × 8`, is fine). Do not tint or enlarge C before then.
- Count 4 not before sol1-one L3; count 5 not before sol1-four L2; no counts in the intro.
- (20, 40, 40) and (4, 48, 48) not before the solutions reject them, always red. (10, 30, 60) not before sol1-rest L1.
- The gallery's five green rectangles not before sol2-blocks L5. The starts for 63 and the 6 as a total not before variant-answer (6 total: L5).

## Traps in one line each
A 9: only starts 1 and 4 · B 10: misses (10, 30, 60) · D 13: allows b = c · E 16: starts are factors of 100, but forgets a | b.

## Title + Thumb
Title "Three Growing Numbers Add to 100 | AMC 10 Number Theory".
Chip "AMC 10 Practice", hook **"Can You Chain It?"** at 96 px ("It?" red `#ef4343`). Figure: cards [4] → [?] → [?] in green / purple / amber outlines, "+" between them, "= 100" after the last, small tag "each divides the next".
Never 11, no choices, no second example.

## As built (deviations from the plan above)
- Bars in solution 1 use 7 px per unit (x 150) so the running table (x 1210-1830) fits; sol1-rest rows are eq | struck/green items | tags | "-> n", with the extra equation under the eq.
- sol2-blocks L3 rows of 12 (2 rows, cell 70); gallery labels at y 740; sol2-all has a "rectangles" count row, rule chip, worked list and the 7x7 / 3x3 / "2 x 2: only 2 rows" notes.
- Traps use fading panels; variant-answer b column lists only the middles that stay, plus a "31 = half: c = b" note.
- Reveals are keyed to words.json via `wf` / `sq` in parts.tsx (throw when a phrase is missing).
- Review: the question card (bank wording, no `a | b`) fades in at the end of the intro; sol1-answer keeps the running table and puts the "C" badge at x 500; sol1-rest rows are tighter (nothing below y 790).
