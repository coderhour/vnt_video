# Builder brief: 2026-12-25-square-blocks-divide-root

Question `amc_practice_amc10_number_theory_template:c1-970` (AMC 10, level 4)

Prompt: What is \(\sum_{n=1}^{100} \lfloor \frac{n}{\lfloor \sqrt{n} \rfloor} \rfloor\)? Here \(\lfloor t \rfloor\) is the greatest integer less than or equal to \(t\).

Choices A 678, B 684, C 688, D 690, E 698. **Answer C, 688.** Variant: same sum, n = 1 to 50 → **250**.
Core trick: cut 1..100 at the perfect squares; block k (days k² to k² + 2k) has the terms k (k times), k + 1 (k times), k + 2 (once).
`verify.py` asserts every number. 60 lines. Hook: real-world setup (assigned): day n = n cookies, box size ⌊√n⌋, term = full boxes.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.
APP-FIRST: meta.json has `"mp4": "pending"`; do NOT render video.mp4. Replace the `CHAPTERS` line in meta.json with the lines from tts.py.
Line numbers are 0-based within a scene. `captions` in narration.json overrides lines whose digit captions read badly;
if you reword such a line, update its key too.

Nearest siblings: `2026-12-25-number-pyramid-edges` (counts k divisible by ⌊√k⌋, drawn as a pyramid) and `2026-12-01-floor-roots-flip-grid`
(sum of ⌊√(5j)⌋, dot grid). Different questions; keep the look different too: cookies, boxes and stacks here, no pyramid.

## Packaging
Title: "100 Terms, Two Floors: Add It Up | AMC 10 Floor Function" (56). Thumb hook: **"Think It's 678?"** (red).
Pairs considered (title hook / thumb hook):
1. "100 Terms, Two Floors: Add It Up" / "Think It's 678?" (chosen)
2. "Don't Forget Day 100: A Floor Sum" / "Think It's 678?"
3. "100 Days of Cookies: How Many Full Boxes?" / "Leftovers Don't Count"
4. "A Floor Inside a Floor: Add 100 Terms" / "Round Down Twice"
5. "Cut the List at the Squares: A Floor Sum" / "100 Terms?!"
1 beats 2 because 2 gives the trap's fix away; 3 hides the maths a parent searches for; 5 gives the method away.

## Global rules
- 688 is never highlighted before `sol1-total` L6 (it may only appear as one of five equal, unmarked choices). 678 as a running total
  first at `sol1-total` L4. No 26 before `sol1-inside` L4. No 250 / 236 before `variant-solve` L4 / L3.
- No cut lines or block colours before `sol1-cut` L3; no square outlines on stacks before `sol2-stack` L1.
- Colours all video: value k green #0cc281, value k + 1 purple #7b61ff, value k + 2 (one per block) amber; red #ef4343 for traps only.
- A box = rounded rectangle holding exactly ⌊√n⌋ cookies. A full box is solid; leftover cookies sit loose beside it with a grey "left over" tag, never in a half-full box.
- Maths ≥ 48 px, `\left\lfloor … \right\rfloor` clearly drawn, `\dfrac` for fractions. Stage above y = 860.
- "Size k" on screen is always written "box size k", so it is not read as the number of days.

## Scenes
**intro** L0: from frame 0 a calendar strip, "Day 1" with 1 cookie on the left and "Day 100" with a 10 by 10 tray of cookies on the right
(exactly 100), "…" between. Small expression ⌊n / ⌊√n⌋⌋ in the corner. L1: an empty box with "full boxes = ?". Do not group the tray into boxes.

**question** L0: full question card (sum in KaTeX, floor definition, five choices) from the scene's first frame. Highlight the inner
floor on "floor of root n", the outer one on "the floor again". L1: sweep over Σ, n = 1 to 100. L2: definition row. L3: name line, nothing new.

**asked** L0: "Day n: n cookies". L1: "box size ⌊√n⌋", and beside it the match "⌊n/⌊√n⌋⌋ = full boxes".
L2: day 11: √11 ≈ 3.32 → box size 3 (3² = 9 ≤ 11 < 16 = 4² as a small check). L3: 11 loose cookies slide into 3 boxes of 3, 2 stay loose;
row ⌊11/3⌋ = 3. L4: goal pill "full boxes, day 1 + day 2 + … + day 100".

**try1**: pause, `<Countdown seconds={5}>`, question card with the choices visible.

**sol1-cut**: a row of day tiles 1 to 16 (100 px pitch, x from 160 to 1660), a box-size row under it.
L1: tiles 1, 2, 3 get "1"; tile 4 gets "2" with √4 = 2. L2: tiles 5 to 8 get "2"; tile 9 gets "3" with √9 = 3.
L3: tiles 10 to 15 get "3", 16 gets "4"; vertical cuts just BEFORE 4, 9 and 16, and square tiles 1, 4, 9, 16 labelled 1², 2², 3², 4².

**sol1-inside**: seven columns for days 9 to 15; each has its cookies in boxes of 3, then its count under it.
| day | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
|---|---|---|---|---|---|---|---|
| full boxes | 3 | 3 | 3 | 4 | 4 | 4 | 5 |
| left over | 0 | 1 | 2 | 0 | 1 | 2 | 0 |
L0: day 9. L1: days 10, 11 with the loose cookies. L2: day 12 (the third loose cookie closes a box), then 13, 14. L3: day 15; then a ghost
"16 = 4²" beyond a cut line. L4: 3×3 = 9 (green), 3×4 = 12 (purple), 5 (amber), 9 + 12 + 5 = 26.

**sol1-pattern**: general block on a line, starting from the size-3 picture. L0: "box size k". L1: k² cookies ÷ k = k boxes.
L2: bracket "k days → k", next bracket "k days → k + 1", with "+k cookies = +1 box". L3: one amber tile "k² + 2k → k + 2" with (k² + 2k) ÷ k = k + 2.
L4: k² + 2k + 1 = (k + 1)², cut line, "new block". Keep a corner row with k = 3: 9, 9 + 6 = 15, 16.

**sol1-total**: table, columns "box size", "k × k", "k × (k + 1)", "k + 2", "block total".
| k | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| k×k | 1 | 4 | 9 | 16 | 25 | 36 | 49 | 64 | 81 |
| k(k+1) | 2 | 6 | 12 | 20 | 30 | 42 | 56 | 72 | 90 |
| k+2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
| total | 6 | 14 | 26 | 42 | 62 | 86 | 114 | 146 | 182 |
Lay it out sideways (as above, 9 columns) so it fits. L0: k = 1. L1: k = 2 (2 + 2 + 3 + 3 + 4 on a side row). L2: k = 3, 4. L3: totals 62 to 182
one per number. L4: bracket "days 1 to 99", sum 678. L5: a separate tile "day 100: box size 10, 100 ÷ 10 = 10". L6: 678 + 10 = 688, choice C green,
chime at the END of the line.

**sol2-stack**: days 9 to 15 as stacks of square cells (one cell = one full box), all on one flat base, no gaps, cell 90 px.
Heights 3, 3, 3, 4, 4, 4, 5 (630 px wide, 450 px tall). L0: stacks grow. L1: green outline on columns 1 to 3, a 3 × 3 square, "3² = 9".
L2: purple outline on columns 4 to 7, rows 1 to 4, a 4 × 4 square, "4² = 16"; the one cell on top of column 7 turns amber, "+1".
L3: 9 + 16 + 1 = 26. Cells must be true squares, or "square" looks false.

**sol2-all**: L0: a k × k square with side labels. L1: beside it a (k + 1) × (k + 1) square plus one amber cell on top of its last column;
row "block k = k² + (k + 1)² + 1". L2: 1² + 2² + … + 9² = 285 with the working (9 · 10 · 19)/6 and the formula n(n + 1)(2n + 1)/6 in a side note.
L3: 2² + 3² + … + 10² = 285 − 1 + 100. L4: = 384; "nine extra boxes: 9". L5: 285 + 384 + 9 = 678, then 678 + 10 = 688 (chime at the end).
L6: "When to pick it" card "many blocks → sum-of-squares formula".

**traps**: one red card per choice, each with its sum.
- L0 A 678: days 1 to 99 only; an empty dashed slot "day 100: + 10". L1 E 698: 678 + 10 + 10, the second 10 in red.
- L2 D 690: 678 + 12. L3: strip of blocks: the last tile of block 9 is "day 99 → 11 = 9 + 2"; day 100 is the FIRST tile of block 10 → 10; strike 12, write 10.
- L4 B 684: 688 − 4. L5: day 8: 8 cookies in 4 boxes of 2; tiles 4 5 6 7 8 with 8 inside the cut, next cut before 9.
B and D are "what you'd get if" stories (the bank only explains A and E): don't label them as common mistakes.

**variant**: card with the same sum, top limit 50 highlighted, "full boxes in all?". **try2**: pause, `<Countdown seconds={5}>`, the variant visible.

**variant-solve** L0: strip of blocks 1 to 6 (each ends at 3, 8, 15, 24, 35, 48), cut before 49 = 7². L1: 1² + … + 6² = 1 + 4 + 9 + 16 + 25 + 36 = 91.
L2: 2² + … + 7² = 91 − 1 + 49 = 139. L3: 91 + 139 + 6 = 236. L4: day 49: 49 ÷ 7 = 7; day 50: 7 boxes, 1 left over; 7 + 7 = 14; 236 + 14 = 250, chime at the end.

**recap** L0: ⌊√n⌋ and a strip cut at 1, 4, 9, 16, 25. L1: three ticks "pattern in one block", "add the blocks", "check the end". L2: SignOff.

## Thumb
Chip "AMC 10 Practice". Hook "Think It's 678?" at 96 px, 678 in red. Figure, big: Σ ⌊n/⌊√n⌋⌋ (limits n = 1 and 100) in KaTeX, with day 11's picture under it:
3 full boxes of 3 cookies and 2 loose cookies, no numbers on them. No 688, no stacks with square outlines, no choice row.
