# Review: 2026-12-14-hidden-sum-digit (Opus, independent)

Math: re-solved blind (brute force over 100–999 = 126; by place 54 + 45 + 45 − 18; by sets 96 + 12 + 18). verify.py passes.
Variant (digits 0–5) = 20 + 15 + 15 − 5 − 5 = 40, correct. "Counted twice only when one digit is 0 and the other two match"
and "never 3 times" are true. All four trap stories (E 144, D 144 − 9, B 96 + 12 + 9, A 144 − 36) are true as spoken.
No answer leaks: 126 first on sol1-doubles L7, "= ?" on L6 and sol2 L9, 40 only on variant-answer L4, variant/try2 cards have no choices.
Packaging OK: intro 6.4 s, question card + choices on at ~7 s, title 56 chars, thumb "How Rare Is This?" shares no
key word with the title and reads at phone size, chapters all ≥ 10 s (recap 11.2 s), "(Level 5 of 5)", pinned_comment
present, 5:10 total.

## Fixes

1. **MUST: sol1-middle L4–L5, Composition.tsx line 376.** The middle column's `9 + 8 + ⋯ + 1 = 45` row has
   `end={mirror}`, so when the copy flips into the LAST column the middle column goes empty. On L5 the voice and the
   row say `54 + 45 + 45 = 144`, but the board shows only one 45 (FIRST shows 54, MIDDLE shows nothing, LAST shows
   45). Fix: delete `end={mirror}` from the `<Toks x={r1} y={665} …>` row, so the middle keeps its 45 and the moving
   copy lands in LAST.

2. **MUST: asked L1, Composition.tsx line 315.** All three tiles 5, 2, 3 turn purple (`hotAt={t5 + 14}` applies to
   every tile). That breaks the video's own rule "purple = the sum digit" right where the kid learns it. Fix:
   `hotAt={i === 0 ? t5 + 14 : INF}`.

3. **NICE: KaTeX operator spacing in split `Toks` rows.** `54 +45 +45 = 144` (sol1-middle L5), `96 +12 +18 = ?`
   (sol2 L9), `50 −5 −5 = ?` (variant-answer L3) and `144 −18` (sol1-doubles L6) show a unary-style "+45" / "−5"
   because each token begins with the operator. Fix: start every operator token with an empty group,
   e.g. ``T`{}+ 45` ``, ``T`{}- 5` ``, so KaTeX spaces it as a binary operator.

4. **NICE: sol2 L3 on, the "pairs" label** sits under `16` and between the two rows, so from L4 on it reads
   "16 × 6 = 96 pairs" (96 are numbers, not pairs). Fix: give that label `end={at(scene, 3)}` (it fades as the
   `16 × 6 = 96` row comes in).

5. **NICE: variant-answer L1–L2 column rows.** `2 + 3 + ⋯ + 6 = 20` fills the FIRST box wall to wall, and
   `5+4+3+2+1 = 15` is squashed with no operator spacing, touching both borders of the MIDDLE box. Fix: put each sum
   on two rows inside its box (`2 + 3 + ⋯ + 6` at y = box top + 20, `= 20` under it; `5 + 4 + 3 + 2 + 1` /
   `= 15` the same way), size 56, and grow `bodyH` so both rows fit (the stage below y ≈ 440 is empty).

6. **NICE: sol1-middle L2, kid jump.** "the last digit runs from zero to eight" never says why it stops at 8.
   Screen-only fix: under the `1 → last 0 to 8` row add a small grey label `middle ≤ 9` (48 px, right-aligned in the
   middle box at x ≈ c1 + 330, same y = 322), shown from `wf(scene, 1, 'eight')`.

7. **NICE: sol1-doubles L4, rule without its reason.** "That happens only when one digit is zero and the other two
   match" is true but unexplained. Screen-only fix for L4 only (end at `at(scene, 4)`): under the orange card add a
   KaTeX row at x = 60, y ≈ 700, size 56: `a = b + c \text{ and } b = a + c \Rightarrow c = 0,\ a = b` (ends well
   before x 1880; nothing else sits there on L4).

8. **NICE: near-twin echo (2026-12-01-halfway-digit-numbers).** Different rule, method and visuals (good), but the
   hook shape ("Ezra's house number 432 hides a halfway digit. How common is that?" vs "Bus 253: 5 is 2 plus 3. Is
   that rare?"), the sign-off ("Check the house numbers on your street for a halfway digit" vs "check its number for
   a hidden sum") and asked L2's first sentence ("Three-digit means the first digit can't be zero.", identical) all
   mirror it. If you re-voice anything else, reword recap L2 to e.g. "Spot a sum digit on a license plate today.
   Catch you on the next ride!" and asked L2 to "A number can't start with zero, but zero is fine in the other two places."

## Fixed
1. done: removed `end={mirror}` from the middle 45 row (both 45s stay on board).
2. done: only the first asked tile turns purple.
3. done: `{}` before operator tokens (54 +45 +45, 96 +12 +18, 50 −5 −5, 144 −18, variant column rows); left the 9 + 8 + ⋯ + 1 rows unchanged (the extra space made them overflow the boxes).
4. done: "pairs" label ends at sol2 L4.
5. done: variant column sums on two rows, bodyH 270, rows below moved down 45 px.
6. done: grey "middle ≤ 9" label (48 px) beside "9 ways", from "eight" (y 382, not 322: it collided with "last 0 to 8").
7. done: a = b + c … ⇒ c = 0, a = b row under the orange card on L4.
8. skipped: no voice change made (conditional on re-voicing); narration untouched.
