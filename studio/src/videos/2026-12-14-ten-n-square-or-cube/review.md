# Review: 2026-12-14-ten-n-square-or-cube (Opus, independent)

Verdict: **FIXES 2 MUST + 8 NICE**. Math is correct: re-solved blind (n = 10k², k ≤ 10 → 10; n = 100m³, m = 1, 2 → 2;
overlap needs 2⁵·5⁵ = 100 000 → none; 12, choice C). Variant: n = 2k², k ≤ 12 → 12; n = 4m³ → 4, 32, 108, 256; 32 on both
lists → 15. `verify.py` passes. Every trap story is true as spoken (D is worded "what you'd get if"). No answer leak: 12 first
appears on sol1-overlap L3, 15 on variant-answer L6, the choice row is neutral before the reveal. Intro 6.97 s; question card +
choices on screen at 7.0 s; duration 5:09; chapters all ≥ 13 s and match the description; title 60 chars; meta.json valid.
(The line-end stills that look like "y +", "k ≤", "m = 1 or" are taken just before the last word; words.json shows each
token lands on its word. Not a bug.)

1. **MUST: variant-answer L4, squares chip row.** At L4 the `⋯` chip is swapped for the amber `32` (`glow ? <Chip 32> : <Num ⋯>`
   at x = 360), so the row reads `2, 8, 32, 288`: four chips right next to "12 values", and 32 looks like the third value
   (it is the fourth: 2, 8, 18, 32). Fix: keep the ellipsis on both sides. Chips at x = 100 `2`, 200 `8`, 300 `⋯` (from
   `w(0,'up to')`), 410 `32` (amber, start `w(3,'on both')`), 540 `⋯` (start `w(3,'on both')`), 650 `288`. Keep y = 330.
   Check that `288` still ends before the violet box at x = 980.
2. **MUST: thumb hook "Which Wins?" repeats another video in this batch.** `2026-12-14-trapezoid-square-corner`'s title is
   "Trapezoid Cut in 3 Triangles: Which Wins?" (hooks.txt). Fix: `lines={['Heavier', <span style={{color: RED}}>Side?</span>]}`.
   It fits the scale picture and shares no word with the title.
3. NICE: **Thumb: the beam tilts toward squares.** `rotate(-6deg)` with the green pan at top 370 and the violet pan at 300
   shows the squares side as heavier, which answers the hook's own "more squares or more cubes?" guess. Fix: `rotate(0deg)`,
   both pans at top 330.
4. NICE: **sol2 L4 and L6 jump from counts to the formula (kid test).** "x is odd → n is ten times a square" and "x is 2, 5,
   8 → n is one hundred times a cube" have no on-screen "where from". Fix (screen only, no new line): under the green box add
   a 52 px muted row at (TBX, 800) `odd = 1 + even → one 2 and one 5 left over` (start `w(3,'so n')+20`). Under the violet
   box add a row at (960, 730) `2, 5, 8 = 2 + (multiple of 3) → 2² · 5² = 100` (start `w(5,'so n')+20`). Both must stay above y 860.
5. NICE: **Near-twin wording.** sol2 L1 "Here's a second way: count prime factors." is word for word the same as
   `2026-12-01-square-cube-double-duty` sol2 L1. sol2 L5 "So x is two, five, eight, and so on." matches
   `2026-10-30-square-and-cube` (twos L3). Fix sol2 L1 → "Another way: count the twos and fives. Ten is two times five."
   (re-TTS that line). The visuals are distinct from both twins: no ladder or scale there.
6. NICE: **Character name.** "Arlo" sits next to "Marlo" (`2026-12-14-multiply-factors-72`, also Number Theory, same
   batch). Fix intro: "Tavi multiplies a number by ten. Guess first: more squares, or more cubes?" (12 words). Change the
   tag in `Intro` (`tag="Tavi"`) and in hooks.txt.
7. NICE: **KaTeX comma spacing.** sol2 L5 `x = 2 , 5 , 8 , …` and sol2 L9 `x = 2 , 5 , 8 , …` render with a gap before each
   comma (the comma is its own part). Fix: attach each comma to the number before it: parts `2,` / `5,` / `8,` / `\dots`.
   In sol2 L9, also ring the `5` in green as the brief asks (a 6 px `OK` circle around that part, from `w(8,'is five')`).
8. NICE: **traps L3 box.** `10^3 20^3 30^3` run together with no separators. Fix: parts `10^3,` / `20^3,` / `30^3` with
   `gap` 40 (or put a `\;` after each).
9. NICE: **variant-answer L5–L6 row.** `12+ 4 −1 = 15` has uneven spacing (the parts are `12 +`, `4`, `- 1`). Fix: parts
   `12`, `+\,4`, `-\,1`, `=\,15`.
10. NICE: **Captions mix words and digits.** sol2 L8 caption "m is one or 2", variant-answer L2 "for k from one to 12". Fix:
    if the timeline supports a caption override, set "m is 1 or 2" / "k from 1 to 12". Otherwise leave it.
   Minor, optional: sol1-cubes starts the dashed limit line at `at(scene,1)+130`, mid-L2, without its label (a stray dash
   shows at the end of L2). Start it at `w(2,'way past')`, together with its "limit 10 000" label.

## Fixed
1. done: variant-answer squares row keeps ellipses on both sides (2, 8, ⋯, 32, ⋯, 288).
2. done: thumb hook now "Heavier Side?".
3. done: thumb beam level (rotate 0), both pans at top 330.
4. done: sol2 L4/L6 "where from" rows (shortened to fit: "odd = 1 + even: one 2, one 5 left over", "2, 5, 8 = 2 + 3k: 2² · 5² = 100"; size 48).
5. done: sol2 L1 -> "Another way: count the twos and fives. Ten is two times five." (re-voiced).
6. done: Arlo -> Otto (orchestrator choice, not Tavi) in narration, tag, script, brief; hooks.txt corrected row appended; intro re-voiced.
7. done: commas attached to numbers in sol2 L5/L9; 5 ringed (green text color) in L9.
8. done: traps L3 `10^3,` `20^3,` `30^3`, gap 40 (new EqSplit gap prop).
9. done: variant-answer row parts `12`, `+\,4`, `-\,1`, `=\,15`, gap 30.
10. skipped: no caption-override support in timeline.
Minor: done: sol1-cubes dashed limit line now starts with its label.
Duration 5:10 (310.07 s); chapters re-copied into meta.json description.
