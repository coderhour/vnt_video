# Review: 2026-12-14-ten-factors-times-six

Verdict: **FIXES 4 MUST + 5 NICE**. Math correct.

## Checked, OK
- Math: re-solved blind. 10 = 10 or 5 × 2; p⁹ can't hold both 2 and 3; p⁴q with 2² | n forces 2⁴ × 3 = 48 (3⁴ × 2 has
  one 2). 6n = 2⁵ × 3² = 288, 6 × 3 = **18** (A). Variant: 3⁴ × 2 = 162, 4n = 2³ × 3⁴, 4 × 5 = **20**. 80 = 2⁴ × 5
  (10 factors, no 3), 480 = 2⁵·3·5 has 24. `verify.py`: all checks pass.
- No answer leak: no 48 / 2⁴ / grid before the pause; 18 and ✓ A only at sol1-count L5 (chime at line end); 162 and 20
  only in variant-answer. No figure, so no off-scale issue.
- Packaging: question + choices on screen at 6.6 s; intro 6.6 s; title 54 chars, hook first, ends "| AMC 8 Number
  Theory", no answer; description has hook line, skill-check link, "(Level 5 of 5)", chapters 0:00/0:55/2:41/3:18/4:04/4:54
  match timeline.json (each ≥ 10 s); pinned_comment present; meta.json valid; duration 5:15.
- Every line's end still read (sheets 00–12), plus frames 3150, 4080 and the thumb. No text under 48 px in the video,
  nothing below y ≈ 860, captions ≤ 2 lines.

## Fixes

1. **MUST: Thumb, pills at 44 px.** `Thumb` → `pill` style: `fontSize: 44` → `fontSize: 48`, `padding: '6px 24px'`.
   ("multiple of 12 ✓" at 48 px is about 410 px; with the 170 px tile + 24 gap it still fits the 660 px column.)

2. **MUST: Thumb hook duplicates a batch sibling.** "Just ONE Fits?" repeats "Lior Says Just One"
   (`2026-12-14-lcm-six-times-gcf`, same batch, same "only one" claim). Replace `lines={['Just ONE', …'Fits?']}` with
   `lines={["Jolie's", <span key="u" style={{ color: VIO }}>Big Claim</span>]}` (3 words, no key word shared with the
   title, no answer). Update the hooks.txt row to match.

3. **MUST: sol1-recipe copies the near-twins' wording.** L3 "Three times two is six divisors/factors. The rule: add one to
   each power, then multiply." is verbatim `2026-12-14-triple-six-to-nine` sol1-recipe L3; L1–L2 (twelve = two squared
   times three, "zero, one or two twos", a 3 × 2 grid of 12) are `2026-11-29-square-to-cube-divisors` sol1-rule L1–L2.
   Keep the 12 grid (it is this problem's own number), reword so it reads by columns/rows (this video's grid device):
   - L1: "Welcome back! First, break up our clue number: twelve is two squared times three."
   - L2: "Each factor of twelve picks a column, one, two or four, and a row, one or three."
   - L3: "Three columns, two rows: six factors. So add one to each power, then multiply."
   Visual changes in `Recipe`: col anchors `sq(scene, 1, 'one two four', 'column')`; rowAt `[wf(scene,1,'a row'),
   wf(scene,1,'one or three')]`; Label "0, 1 or 2 twos" → "1, 2 or 4"; Chip "3 options" → "3 columns" (start at
   `cols[2]`); Label "in or out" → "1 or 3"; Chip "2 options" → "2 rows" (start `wf(scene,1,'or three',1)`); EqSplit
   `3 \times 2 =` at `wf(scene,2,'three columns')`, `6` at `wf(scene,2,'six')`; rule chip at `wf(scene,2,'add one')`.
   Re-TTS these 3 lines only (`--check`: "two squared" whole).

4. **MUST: traps L8 shows a number never said, and 24 has no "where from".** "6 × 80 = 480" is on screen but 480 is
   never spoken, and the 24 is asserted, not counted (kid test). New L8: "Six times eighty is two to the fifth, times
   three, times five. Six times two times two: twenty-four factors." Visual: row at (1000, 500) →
   `6 \times 80 =` (at 'six times') `2^{5}` green (at 'fifth') `\times 3` violet (at 'times three') `\times 5` grey
   (at 'times five'), size 64 (ends ≈ x 1700); chip at (1000, 610) "6 × 2 × 2 = 24 factors" red, start at 'six times
   two'. Drop "480" everywhere.

5. **NICE: traps L3/L4, B and D are arithmetic, not a mistake story.** "what you'd get by multiplying ten by two" says
   how, not why a kid would. L3: "Choice B, twenty, comes from thinking times two doubles the factors: ten times two."
   L4: "Choice D, thirty, comes from thinking times three triples them: ten times three." Cards unchanged; keep anchors
   'ten times two' / 'ten times three' (update `b`, `d` phrases from "ten by …").

6. **NICE: spoken hook pattern.** "Jolie claims just ONE … True?" is the same "X claims/says only one … right?" shape as
   Lior (lcm-six-times-gcf), Pablo and Wynn. Optional: "Jolie swears only ONE multiple of twelve has ten factors. True?"
   (11 words, ≤ 8 s). Intro bubble text unchanged.

7. **NICE: sol1-shapes L4, q¹ arrives on the last word.** "first" is at +155 of 162 frames; `q^1` and "1 + 1 = 2" are on
   screen only ~1.3 s before the cut. Set sol1-shapes `hold` 0.6 → 1.2 in narration.json (timeline only, no re-voice).

8. **NICE: sol2 layout.** L1: the red strike sits on the top third of "288": `Strike y={310}` → `y={335}`. L7: the
   "multiply a known number by small primes" pill (y 728) touches the bottoms of the "10 × 6" / "10 → 18" chips
   (≈ 720): move it to `y={760}` (bottom ≈ 840).

9. **NICE: variant-answer L1, "the three needs the bigger power" has no why.** Reword: "Eighteen is two times three
   squared. Two threes won't fit in a first power, so the three gets the fourth." and the chip → "3² won't fit in 3¹".
   Then L2 starts "And the two gets the first. That's one hundred sixty-two." (row `3⁴ × 2¹` anchors move with it).

Note: square-to-cube-divisors also used a divisor grid (DGrid, 12 grid and a grown 7 × 4), so the grid is not unique
to this video; layout and the column/row-growth story differ, fine. Space all three twins apart when publishing.

## Fixed
1. done: Thumb pills 48 px, padding 6px 24px (checked on thumb still).
2. done: Thumb hook "Jolie's / Big Claim"; corrected row appended to hooks.txt.
3. done: sol1-recipe L1-L3 reworded, column/row visuals (1 2 4 columns, 1 or 3 rows, 3 columns / 2 rows chips).
4. done: traps L8 split into two lines (6 x 80 = 2^5 x 3 x 5, then 6 x 2 x 2 = 24 factors); 480 dropped; clue line is now index 9.
5. done: traps L3/L4 reworded as mistake stories, anchors updated.
6. done: intro hook "Jolie swears only ONE ... True?".
7. done: sol1-shapes hold 1.2.
8. done: sol2 Strike y 335, pill y 760.
9. done: variant-answer L1/L2 reworded, chip "3² won't fit in 3¹".
Voice check all lines match, words.json regenerated, chapters re-copied to meta.json (new duration 320.5 s).
