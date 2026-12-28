# Build brief: 2026-12-28-lcm-72-gcd-1-triples

Question `amc_practice_amc10_counting_template:c5-052` (AMC 10, level 4). Answer **C = 216** (index 2). Variant (lcm 72, gcd 2) answer **144**.
Parent (TWIN): `2026-12-24-lcm-360-gcd-1-triples` (360 = 2³·3²·5). Same scene ids, score tower and Venn; copy its Composition and change what is listed below.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many ordered triples \((a, b, c)\) of positive integers satisfy \(\gcd(a, b, c) = 1\) and \(\operatorname{lcm}(a, b, c) = 72\)?"
Choices: A \(110\), B \(162\), C \(216\), D \(288\), E \(703\).

## What differs from the parent (no leftovers!)
- **No prime 5 anywhere**: no orange tower, no fives row, no "× 5^▢" blank, no third factor, no third table row. Two badges, not three.
- The LCM is 72, the example is (8, 9, 18), not (40, 9, 18). The hook is 200, not 1000.
- The question says gcd first, then lcm. The answer is C, not B. All five choices and trap cards are new (B and D have new stories).
- sol1-rest has 3 lines. sol2 explains the threes over three lines (L7-L9). The variant keeps 72 and changes the gcd to 2: its twos tower uses levels 1-3, WITH a middle.

## Visual language
- **Score tower**: columns **a**, **b**, **c** (centers x = 560, 960, 1360). Twos: levels 0, 1, 2, 3 at y = 720, 610, 500, 390 (110 px apart), level numbers at x = 330.
  Threes: levels 0, 1, 2 at y = 720, 610, 500. One round chip per number, on integer levels only: hop level to level, never rest between.
- Twos green `#0cc281`, threes purple `#7b61ff`. Top line tag "TOP (LCM)", bottom line tag "BOTTOM (GCD)", tags at x >= 1500.
- A pattern is a tuple in the order (a, b, c), e.g. (3, 0, 1). A shape (order ignored) is written {3, 1, 0}, never with round brackets.

## Not on screen too early
- 216 only in the choice row before sol1-answer L3 (L2 shows `18 x 12 = ?`); no tint on C before then. "More than 200" is not confirmed before that line.
- `2³ × 3²` not before sol1-split L0. 18 and 12 as way counts not before sol1-twos L6 and sol1-rest L2 (the 18 in (8, 9, 18) is fine).
- Other choice values only in the choice row and in traps. The 1-to-3 tower not before variant-answer L0; 144 not before variant-answer L4 (L3 shows `12 x 12 = ?`).

## Scenes
- **intro**: L0 three blank cards a, b, c ("?") with tags `lcm = 72` and `gcd = 1`, from frame 0. L1 pills "MORE than 200" / "FEWER than 200" pulse.
- **question**: full card from L0. L1 marks "ordered triples". L2 marks `gcd = 1`, then `lcm = 72`. L3 the five choices.
- **asked**: L0 cards 8, 9, 18, `lcm(8, 9, 18) = 72` tick. L1 bracket on 9 and 18 "both ÷ 9: fine", red bar through "÷ 9" at 8; `gcd(8, 9, 18) = 1` tick. L2 `(8, 9, 18) ≠ (9, 8, 18)`, "both count".
- **try1**: pause, card and choices visible.
- **sol1-split**: L0 `72 = 2³ × 3²`, powers in prime colours. L1 `a = 2^▢ × 3^▢` (same for b, c). L2 the threes fade; green tower, levels 0-3, chips at (3, 0, 1); note "score = how many 2s".
  L3 top line lights "LCM keeps the biggest → someone scores 3", ring chip a. L4 bottom line lights "GCD keeps the smallest → someone scores 0", ring chip b.
- **sol1-twos**: tower left (x <= 900), list right (x >= 1000), one row per shape with a count column.
  L0 chips at 3 and 0 fixed, third chip "?". L1 it lands on 1, row {3, 1, 0}. L2 orders one by one (3,1,0) (3,0,1) (1,3,0) (0,3,1) (1,0,3) (0,1,3); `3 × 2 = 6`.
  L3 it hops to 2, row {3, 2, 0} → 6. L4 it lands on 3, row {3, 3, 0}: (3,3,0) (3,0,3) (0,3,3) → 3. L5 it lands on 0, row {3, 0, 0}: (3,0,0) (0,3,0) (0,0,3) → 3. L6 `6 + 6 + 3 + 3 = 18`, badge "2s: 18 ways".
- **sol1-rest**: purple tower, levels 0-2. L0 top 2 and bottom 0 light. L1 rows {2, 1, 0} → 6, {2, 2, 0} → 3, {2, 0, 0} → 3. L2 `6 + 3 + 3 = 12`, badge "3s: 12 ways".
- **sol1-answer**: L0 badges 18 and 12 with × between. L1 a 2-row table, columns a, b, c: twos (3, 0, 1), threes (0, 2, 2); read down a = 2³ = 8, b = 3² = 9, c = 2 × 3² = 18.
  L2 `18 × 12 = ?`. L3 `216`, C green, pill "more than 200" with a tick.
- **sol2** (two equal circles in a box, areas not to scale): L0 "All patterns − bad patterns". L1 box `4 × 4 × 4 = 64`, "scores 0, 1, 2, 3". L2 left circle "no 3: only 0, 1, 2", `3³ = 27`.
  L3 right circle "no 0: only 1, 2, 3", `3³ = 27`. L4 lens flashes "thrown out twice!". L5 lens "only 1, 2", `2³ = 8`, "+ 8". L6 row `64 − 27 − 27 + 8 = 18` green tick; the Venn moves to the left half.
  L7 the Venn relabels for the threes (purple): box `3 × 3 × 3 = 27`, "scores 0, 1, 2". L8 left circle "no 2: only 0, 1", `2³ = 8`; right circle "no 0: only 1, 2", `2³ = 8`; lens (1, 1, 1), "+ 1".
  L9 row `27 − 8 − 8 + 1 = 12` purple tick; then on "same answer" `18 × 12 = 216`. L10 tip card "Pick this when there are more numbers."
- **traps** (one red card per wrong choice):
  L0 E 703 "forgets gcd = 1"; L1 adds `64 − 27 = 37`, `27 − 8 = 19`, `37 × 19 = 703`.
  L2 A 110: `64 − 27 − 27 = 10`, `27 − 8 − 8 = 11`, `10 × 11 = 110`; missing "+ 8" and "+ 1" in red.
  L3 B 162: rows {2, 1, 0} → 6, {2, 2, 0} → 3, {2, 0, 0} → 3 struck out in red. L4 `6 + 3 = 9`, `18 × 9 = 162`.
  L5 D 288: slots "3: 3 spots", "0: 2 spots", "last: 4 scores". L6 `3 × 2 × 4 = 24`, `24 × 12 = 288`; (3, 3, 0) drawn twice, the "placed" 3 ringed on a, then on b, tag "same pattern, counted twice".
- **variant**: L0 mark `gcd ≠ 1`. L1 card "How many ordered triples (a, b, c) of positive integers have lcm = 72 and gcd = 2?" No factorization yet. **try2**: pause, card visible.
- **variant-answer**: L0 `72 = 2³ × 3²` and `2 = 2¹ × 3⁰`, green tower, top line at 3, bottom line jumps to 1, level 0 greyed with a red cross. L1 rows {3, 2, 1} → 6, {3, 3, 1} → 3, {3, 1, 1} → 3, `6 + 3 + 3 = 12`, badge "2s: 12 ways".
  L2 small purple tower 0-2, badge "3s: 12 ways". L3 `12 × 12 = ?`. L4 `144`.
- **recap**: L0 tower with "TOP = LCM", "BOTTOM = GCD". L1 one chip hits the top, one the bottom; "count each prime, then multiply". L2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Traps in one line each
A 110: no add-back (10 × 11) · B 162: one copy case of the threes missed (18 × 9) · D 288: twos patterns with a repeat counted twice (24 × 12) · E 703: gcd ignored (37 × 19).
Never say "pairwise coprime" or suggest that every pair must share no factor.

## Thumb
Chip "AMC 10 Practice", hook **"Over 200?"** ("200" in secondary purple). Figure: three blank cards a, b, c, big `lcm = 72` above and `gcd = 1` below. Never 216, no choice row.

## As built
Composition.tsx copied from the twin and edited. Deviations: B 162 card strikes only the missed {2,0,0} row; Sol2 threes Venn is relabelled (no list); variant tower shown MAIN (L0) then SIDE (L1).
After review: hook line is "Over two hundred, or fewer?" (intro under 8 s), choices from the intro on, results keyed to the spoken word, trap B boxes the missed row instead of striking it.
