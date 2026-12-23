# Review: 2026-12-21-hypotenuse-sixty-five

The math is right. I re-solved it without looking: the legs are (16, 63), (25, 60), (33, 56) and (39, 52), so the answer is **4 (D)**. The variant with hypotenuse 125 gives (35, 120), (44, 117) and (75, 100), so its answer is **3**. `verify.py` passes. Every trap story is true as spoken and worded as "what you'd get if…".
Packaging is fine:
- Intro 6.1 s; the question card and choices are up by about 6.3 s.
- Length 5:31 (9921 frames). Every chapter is at least 10 s; recap is 11.7 s.
- Title is 57 characters and ends "| AMC 8 Geometry". The thumb "Name Just One?" shares no word with the title, reads at phone size and shows no answer.
- The description includes "(Level 5 of 5)"; pinned_comment is present; meta.json is valid.
- The hook is distinct in hooks.txt.
- The figure before the pause is off-scale (1.9 : 1).
- There is no circle, grid or 64-row list, so it does not copy the near-twins.

Verdict: **FIXES 6 MUST + 6 NICE**

## MUST

1. **Composition.tsx L55-63, `chk()`: a runtime throw.** `chk` throws `"… on screen < 1.8 s"` while rendering, and it reads a module-global `SF` that `sc()` sets as a side effect. This breaks the app player as soon as timings shift (re-voiced APP_LINES, a different timeline). It also races when two scenes render together during a transition. Fix:
   - Delete `SF`, `chk` and the `sc()` wrapper. Use `intro: Intro, …` directly in `SCENES`.
   - Delete every `chk(...)` call: EqSplit L75, Chip L92, Label L108, Badge L130, MiniCard L581.
   - The `carry` props can stay (they become unused) or be removed.
   - If a guard is wanted, move it to a build-time check script, never to render.

   **Also** `wd()` at L47 throws when a phrase is missing. Replace the throw with
   `console.warn(\`phrase "${phrase}" not in line ${i} of ${s.id}\`); return s.lines[i].from + off;`
   so a changed words.json can never crash the player.
2. **sol1-new L4 (index 3): "k = 5" shows about 4.5 s before "five" is said, and the rows appear in reverse (k = 5, 4, 3, 2 before k = 1).** `t(3, 'five')` matches the "five" inside "sixty-five" (frame 85); the spoken "five" is at frame 220. Fix L437: use `t(3, 'five', 1)` for the last value. Then the lerp runs 205 → 220 in the right order, one row every ~4 frames. Simplest version:
   `const kOn = [0,1,2,3,4].map(i => Math.round(lerp(t(3,'one'), t(3,'five',1), i/4)));`
3. **sol1-new L5 (index 4): 40 shows at "forty-nine" (frame 166), not at "forty" (189).** Fix L438: `t(4, 'forty', 1)`.
4. **variant-answer L1 (index 0): numbers show before they are said.** In this line, "twenty-five" splits into the tokens "twenty" and "five". So `'five'` and `'twenty five'` (nth 0) match the start of "one hundred twenty-five".
   - The column chip **25** is up at frame 0 but is said at frame 220. Fix L706: `['25', t(0, 'twenty five', 1)]`.
   - Chip **5**: `t(0, 'five', 3)` → `t(0, 'five', 4)`, so it appears when "one, five" is said.
   - L698, `125 = 5 × 5 × 5`: each 5 is one word early. Use `t(0,'five',1)`, `t(0,'five',2)`, `t(0,'five',3)`.
5. **variant-answer L3 (index 2): the card "35, 120, 125" appears at "hypotenuse twenty-five" (scene frame ~569).** That is ~4 s before 35 (680) and 120 (743) are said. `t(2, 'twenty', 0, 6)` matches "twenty-five". Fix L709: `start: t(2, 'twenty', 2, 6)`, which is the "twenty" in "one hundred twenty".
6. **sol1-legs: the band cards "#3: …" and "#4: 33, 56, 65" show "#4", which nobody says, ~10 s before the "Four triangles!" reveal.** This breaks the brief's own rule (never show 4 before sol1-answer L2) and shown == said. Fix L254 by dropping the numbering on all four cards (only "First/Second triangle" are said):
   `CARDS_MAIN = ['39, 52, 65', '25, 60, 65', '16, 63, 65', '33, 56, 65']`.
   This also makes the cards narrower, which helps the crowded band at x 1495–1830.

## NICE

7. **sol1-share L3 (index 2): "5" in `65 = 5 × 13` shows at frame 0 ("sixty-five"), and the 5 column chip appears before "one, five".** Fix L332: `t(2,'five',1)`. Fix L337: `['5', t(2,'five',2)]`.
8. **sol1-legs L1: the "and" words appear early.** Row 1's "and" appears at "Eight **and** one", before "→ 63", leaving a gap. Row 2's "and" appears at "sixty-three and", before "m = 7". Fix L465: `t(0,'and',1)`. Fix L466: `t(0,'and',3)`.
9. **Kid test: the search bounds have no "where from".** Nothing says why "one, two and three" (hypotenuse 5), why "one to nine" (13), why "k from one to five", or why b starts at 46. Smallest fix, one new line in sol1-thirteen before "Try short legs…":
   "The short leg is the smaller one, so its square is under half the hypotenuse squared." (15 words)
   Optionally add a 48 px tag next to the chips: `short leg² < 25 ÷ 2`. sol1-five and sol1-new then reuse the same reason, and sol2's "at least half" echoes it.
10. **variant-answer L1: 125 is never ruled out as a shared factor.** The 65 case had its own line. Append to L1's caption only if it stays ≤ 2 lines. Otherwise accept it: "same as before, 125 is too big" is implied.
11. **variant-answer: the triangle with legs 35 and 120 is up only ~0.6 s after "one hundred twenty" (743 → 760, phase switch at line 4 start).** Switch phases later: `phase = f < S(2) ? 1 : f < t(3,'eleven') ? 2 : 3`. Do the same for phase 1: `f < t(2,'twenty five')`.
12. **Code/wording hygiene.**
    - L698 passes `end={S(1)}` twice (a TS duplicate-attribute error). Remove one.
    - Recap: the label says "Shrink", but the small → big arrow shows growing. Make it big → small, or relabel the arrow "× back up".
    - The near-twin `2026-12-01-hundred-hypotenuses` uses the same wording "classic recipe … two times m times k". The formula line is unavoidable. For "A classic recipe builds every one of them", consider "One famous recipe builds every one of them."

## Fixed
1. done: removed SF/chk/sc() and all chk calls; wd() now warns and returns instead of throwing (no "throw" left in Composition).
2. done: kOn lerps one -> t(3,'five',1).
3. done: 40 keyed to t(4,'forty',1).
4. done: variant-answer chips/125 factors re-keyed (25 -> 'twenty five' #1, 5 -> #4, each 5 in 125 = 5 x 5 x 5 -> #1..#3).
5. done: card "35, 120, 125" start t(2,'twenty',2,6).
6. done: band cards no longer numbered.
7. done: share L3 5 and 5-chip re-keyed.
8. done: "and" cues re-keyed (and #1, #3).
9. skipped: new narration line would shift every line index in sol1-thirteen and need re-voice; not cheap.
10. skipped: caption would exceed 2 lines.
11. done: variant-answer phase switches at t(2,'twenty five') / t(3,'eleven').
12. done: duplicate end prop removed; recap arrow now big -> small; "A classic recipe" -> "One famous recipe" (re-voiced, check passed, name_check ok, words.json rebuilt).
