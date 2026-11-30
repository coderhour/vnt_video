# Review: 2026-11-29-cover-middle-squares (independent, SKILL §8)

Verdict: **FIXES 2 MUST + 8 NICE**. Maths correct (blind re-solve: row intervals 10, 2 miss {2,3}, 8 × 8 = 64;
100 − (20 + 20 − 4) = 64; variant 15 − 2 = 13, 13² = 169 = 225 − (30 + 30 − 4)). `verify.py` OK. Every trap story
(36 / 60 / 84 / 16) checks out as spoken (84: 36 misses = 12 single cells + 24 bigger, true).

Packaging OK: intro 5.6 s; question card on screen from 5.6 s and the five chips by ~7 s (they appear with line 1,
not on line 4, which is what the 8 s rule needs); title 60 chars, hook first, ends "| AMC 8 Counting", no answer;
thumb "Touch the Center?" shares no word with the title, reads at phone size, no answer; description has the
question line, skill-check link, "(Level 5 of 5)", chapters 0:00 / 0:55 / 2:17 / 3:17 / 4:03 / 4:26 / 5:12 all match
timeline.json and are all ≥ 10 s (shortest: "Your turn" 22.8 s); pinned_comment present; 5:33. Hook wording differs from
every hook in hooks.txt (closest is medians-hidden-triangles "Count every triangle you can find", acceptable).
No answer leak: 64 first shows at sol1-count L3 (EqQ flip on "sixty-four", D chip ✓, chime at line end); 169 first at
variant-answer L4; try1/try2 show only grid + question (+ choices for try1). Counting grid, so no off-scale issue.
Builder's concern: the asked scene has no question card, but try1 shows the full prompt + all five chips + countdown
(sheet 2), so the pause is fine.

## Fixes

1. **MUST — traps L7 + its card label ("touch" is not "contain").** "Only four of those little squares even touch the
   middle." is false as heard: the 8 edge cells next to the shaded block (e.g. row 1, column 2) touch it along a side.
   The problem is about *containing* a middle square. Re-voice:
   `"Only four of those little squares are middle squares themselves."` (caption same, number 4 unchanged), and in
   `Traps` change the card text `only 4 touch the middle` → `only 4 are middle squares`.

2. **MUST — intro hook, same word.** "Every rectangle touching the shaded middle counts." A kid reads "touching" as
   "sharing an edge" (row 1 alone touches the shaded block), which is a different, larger count. Re-voice:
   `"Every rectangle that covers a shaded square counts. How many can you find?"` (no size claim, no method, no
   choice ruled out; still ~5–6 s). Words `counts` / `how many` are kept, so `wf()` cues in `Intro` still resolve.
   (NICE follow-on: thumb hook "Touch the Center?" → "Hit the Center?" for consistency; must not use "Cover", which is
   in the title.)

3. **NICE — sol1-split L3 "Its middle row and its middle column…" is ambiguous.** For the example (rows 1–2) "its
   middle row" sounds like the middle of the rectangle's own rows. Re-voice:
   `"Why? A middle row it covers and a middle column it covers cross at a middle square, right inside it."`
   (`wf(scene, 2, 'cross')`, `'middle column'`, `'middle square'` all still present.) Also the ✓ in cell (2,3)
   (`CellCheck`, green `#21c45d` on the 75 % teal fill) is invisible in the still: draw it white
   (`fill="#fff"`) or give the cell `fo={0.35}`.

4. **NICE — near-twin wording (rectangles-dodge-corners).** asked L1 is almost word for word the twin's asked L1
   ("Here, a rectangle has its sides on the grid lines, from one little square up to the whole grid."). Re-voice ours:
   `"Any box drawn along the grid lines counts: one little square, a long strip, even the whole grid."`
   and change the `Asked` cues: `a1 = wf(scene, 0, 'one little')`, `a2 = wf(scene, 0, 'long strip')`,
   `a3 = wf(scene, 0, 'whole')`, label start `wf(scene, 0, 'grid lines')`. Layouts/colours are already distinct
   (teal middle 2×2, purple/amber bands, mini strips) — no visual overlap found.

5. **NICE — trap cards: KaTeX rows touch the red card border.** In cards 60 and 84, `100 - 20 - 20`,
   `100 - 40 = 60`, `100 - 16 = 84` (56 px) fill the full 440 px card width and kiss the 6 px border (sheets 8–9).
   Split the long rows instead of shrinking: card 84 → `CEq y=120 tex="100 - 16"` and `CEq y=190 tex="= 84"` (move
   MiniGrid to `top={270}`, "12 squares miss" to y=450, "+ 24 bigger…" to y=520); card 60 (keep 56 px, KaTeX ≥ 56)
   → widen the cards: `CW = 450`, `cx = (k) => 45 + k * 458` (last card ends 1869).

6. **NICE — trap 84, the "4 that hit" is left implicit.** L5 says 12 of the 16 miss, but never that the other 4
   should not have been taken away (a card-only note would show an unsaid 4), so re-voice L5:
   `"Only twelve of those little squares miss. The middle four count! And twenty-four bigger ones miss too."`
   and add `CL y={445} start={wf(scene, 4, 'middle four')} color={GRN}>the middle 4 count!</CL>` (shift the "+ 24"
   line to y=520). Keep the caption ≤ 2 lines (it is ~85 chars).

7. **NICE — wrapped single words.**
   - sol1-split and recap: `rectangle = row block × column block` wraps "block" alone onto line 2. Split: `Label w`
     → remove `w` (nowrap) and use `size={52}` in `Split` (ends ≈ x 1840), or put "= row block × column block" on its own
     line deliberately.
   - sol2 L8: "the misses are easier to spot than the hits" leaves "hits" alone. Two labels: y=650
     `the misses are easier to spot` and y=715 `than the hits`.

8. **NICE — variant-answer L5: 56 is on screen only ~0.7 s** ("fifty-six" at line frame 253 of 274, then the `Win` swaps
   at L6). Keep the L5 block until `L6 + 20` (`<Win from={L5} to={L6 + 20}>`) and start the L6 block at `L6 + 12`, or
   simply leave the `30 + 30 − 4 = 56` row up during L6 at y=420 under `225 − 56 = 169 ✓`.

9. **NICE — kid "where from" for 30 in the variant check.** "thirty plus thirty" is unexplained (it is 2 edge rows × 15
   column blocks). Labels say "30 = edge rows"; change to `30 = 2 edge rows × 15` / `30 = 2 edge columns × 15` only if
   the line is re-voiced to say it: `"The misses: two times fifteen, twice, minus four. Thirty plus thirty minus four is fifty-six."`
   (Otherwise leave it: Solution 2 showed the same step with 2 × 10.)

10. **NICE — leftover helper code in Composition.tsx.** Remove: unused `Eq` component (L70–80), `rel` identity in
    `Traps` (L629, use the frames directly), `void CH;` and the unused `CH` constant (L587/L661), the `bracket` wrapper in
    `Split` (call `<Br …>` directly), the stale comment at L452, the mis-indented `CL` at L645; move `lineEndTight` above
    `Split`. No behaviour change.

Stills: `/tmp/claude-1000/-home-brad-code-vnt-video/0bca150f-c9e0-4002-847d-c3cb9cbdcbe8/scratchpad/stills/2026-11-29-cover-middle-squares/lines/sheet-1..12.jpg`, thumb in `…/thumb/thumb.jpg`.

## Fixed

1. done: traps L7 re-voiced ("are middle squares themselves"), card text "only 4 are middle squares".
2. done: intro re-voiced "Cover one shaded square, and a rectangle counts. How many can you find?" ("Every rectangle that covers a shaded square" was heard as "the" and re-rolled); hooks.txt line updated. Thumb hook "Touch the Center?" left as is (hooks.txt thumb field and poster.jpg would need a matching change).
3. done: sol1-split L3 re-voiced; the check mark is white.
4. done: asked L1 re-voiced ("Any box drawn along the grid lines counts: ...") with new cues (one little / long strip / whole / grid lines); near-twin reworded.
5. done: cards widened (CW 450, cx 45 + k * 458); the 56 px rows in cards 60 and 84 are 50 px (KaTeX) so they clear the border.
6. done: trap 84 L5 re-voiced, "middle 4 count!" card line added (green), "+ 24 bigger ones miss" moved down.
7. done: "rectangle = row block x column block" no longer wraps (size 52, no width); sol2 L8 label split into two lines.
8. done: the 30 + 30 - 4 = 56 row stays on screen through L6 under 225 - 56 = 169.
9. done: variant L5 re-voiced ("two times fifteen, twice, minus four"), labels "30 = 2 edge rows x 15" / "30 = 2 edge columns x 15" keyed to those words.
10. done: unused Eq, rel, CH, bracket wrapper, stale comment and mis-indent removed; lineEndTight moved above Split.
Also: sol1-rows L5 re-voiced ("leaves eight row blocks that reach the middle", "rows" was heard as "Rose"). voice check all lines match, name_check ok, words.json re-run, verify.py OK, chapters re-copied into meta.json, duration 5:39, intro 6.1 s.
