# Review: 2026-11-29-no-block-twice (5:13, app-first)

Verdict: **FIXES 3 MUST + 7 NICE**. The math is right.

Math: I solved it blind (10 routes out; the way home walked backwards is another R/U route; disjoint ordered pairs = 20).
`verify.py` passes (20 / 12). The per-route counts 3,3,2,2 | 3,3,2,1,1,0 match the on-screen order. Sol2: case 1 is
3×3−1 = 8 (URRUR+RURRU share (1,1)–(2,1)), case 2 is URRRU with RUURR/RRUUR = 2, so 10 pairs ×2 = 20. Variant: URURR and RUURR use
the closed block (1,1)–(1,2), so 2×3−1 = 5, plus 1, gives 6 pairs ×2 = 12. Every trap's arithmetic is true as spoken.
No answer leaks: no route or count before the pause; the sum row is hidden until L8; "6 × 2 =" waits for L6; the variant
cards show no choices. Off-scale: nothing is measured. Packaging: the card and choices are up at 6.5 s; the title is
56 chars, leads with the hook and ends "| AMC 8 Grid Paths"; the thumb shares no word with the title and reads at phone
size; the chapters match the timeline and are all ≥ 10 s; "(Level 5 of 5)", pinned_comment and 5:13 are all fine.

## Fixes

1. **MUST: sol1-list L5–L6, eight counts with no "where from".** Only RRRUU (3) and RURUR (0) are worked out on screen.
   The other eight counts (3,3,2,2 / 3,2,1,1) are just said while the big grid sits **empty** (frames ~3175–3680).
   Fix (visual only, narration unchanged): use the idle big grid. When bubble i fills (the `bubbleAt[i]` frames), draw route
   i in green (`step={0}`, `off={6}`) with its ways home as purple ghosts (`o={0.45}`, `off={-6}`), held until the next
   bubble. Partners come from verify.py: UURRR→RURRU,RRURU,RRRUU; URURR→same; URRUR→RRURU,RRRUU; URRRU→RUURR,RRUUR;
   RRURU→UURRR,URURR,URRUR; RURRU→UURRR,URURR; RRUUR→URRRU; RUURR→URRRU. Also ring each partner's mini in purple for that
   window. A kid who pauses can then check every count.

2. **MUST: sol2 L6, the "8 work" has no reason.** "One pair shares this middle block, so eight pairs work" shows the one
   clash but never says why the other 8 are clean. Replace L6 with:
   "Between their corner blocks, up-first routes stay in the top half, and right-first routes in the bottom half. They can only meet on the middle street, and just one pair shares a block there. So eight pairs work."
   (I checked this: apart from the corner blocks at A and B, which are already split, every case-1 up-first route uses only
   top-half up blocks plus the top or middle street, and every right-first route only bottom-half up blocks plus the bottom
   or middle street. The only middle-street overlap is URRUR/RURRU on (1,1)–(2,1).) Visual: on "top half" tint the upper
   half (y 1–2) violet (a 0.15 rect); on "bottom half" tint the lower half green; on "middle street" pulse y = 1 amber. Then
   keep the current clash pair, red pulse and table ✕ on "one pair". Words move, so re-time with `wf`.

3. **MUST: sol1-list, highlight rings stay up after their line (misleading at L4).** `hi = i < 3 && f >= homeAt[i]` and
   the `i === 4` ring never end. During L4 ("blocks every way home. Zero!") the three minis are still ringed purple as "ways
   home", right beside "0 ways home". The rings then stay through L5–L8. Fix in `List`: `const hi = i < 3 && f >= homeAt[i] && f < L(3)`.
   Give the RRRUU ring `f < L(3)` as well, and during L4 ring mini 9 (RURUR) green instead.

4. **NICE: sol1-list L3, the first two ways home are never drawn at full strength.** `o={k === 2 ? 1 : 0.35}` draws UURRR and
   URURR faint from their first frame (checked at frames 2852 and 2870), so the kid only ever sees one clear way home. Fix:
   draw each at 1 while it is the newest and fade it to 0.35 when the next starts. For example
   `o={f < (homeAt[k + 1] ?? INF) ? 1 : 0.35}`, applied as a group opacity (Route's `o` is a constant).

5. **NICE: captions disagree with the "caption digits" style and with the chips.** Add `"captions"` overrides in
   narration.json (tts.py supports them):
   - sol1-list L6: "…give 3, 3, 2, 1, 1 and 0." (it currently reads "1, one and zero"; the bubble shows 0)
   - sol1-list L4: "…blocks every way home. 0!"
   - sol2 L4: "Case 1: the up-first route ends by going right. Then the right-first route ends by going up." (L7 shows "Case 2"; the chip says "Case 1")
   - variant-answer L1: "Corner trick, case 1: one up-first route uses the closed block, so 2 are left."
   - variant-answer L4: "Case 2: one of the 2 good partners uses the closed block. 1 pair is left." (chip "1 pair")
   - variant-answer L5: "5 plus 1 is 6 pairs, 2 round trips each. That makes…"

6. **NICE: sol2 L5, "Each has three choices" with no reason.** Reword L5:
   "Each one has one more up to place among its three middle moves: three choices. Three times three is nine pairs."
   (True for both: U _ _ _ R and R _ _ _ U each need one more U among the middle three.) Visual: on "three middle moves" show
   three dashed slots under the "Case 1" chip, with a U dropping into each slot in turn as the three minis appear.

7. **NICE: sol2 L8, case 2's two good partners are never shown on the big grid.** Only the clashing zigzag gets drawn. After
   "So two routes work", briefly draw RUURR and then RRUUR (green, `off={6}`) against URRRU, so the kid sees them only touch the
   middle street at a corner. Add a small green ✓ on each mini (Mini `tick` prop).

8. **NICE: traps L6 (40), the story is thin.** "doubled the ten pairs twice" never says why anyone would double twice.
   Replace with:
   "Forty is what you'd get if you doubled twice: once for which route goes out, and again for which one starts up. That's the same choice, so double once."
   Visual: change the `already counted` chip to `same choice`.

9. **NICE: the hook overlaps same-day hooks.** "far corner" is in the 2026-11-29-ant-box-far-corner hook ("…trip to the far
   corner…"). The shape "round trip … never reuse … How many …?" mirrors the near-twin round-trip-roads hook ("…round trip
   can't reuse a single road. How many journeys…"). Suggested new intro line (no size claim, method or name):
   "Out on one path, home on another, and not one block walked twice. How many ways?"
   Re-time the intro triggers: `far corner` → `one path`, `and back` → `home on`, `never repeating` / `repeating` → `not one block` / `twice`.
   Update hooks.txt. Also publish this video at least a few days apart from round-trip-roads.

10. **NICE: try2, the prompt text sits tight above the "closed" label.** In `Pause2`, the second line of "Same grid, same rules,
    one block closed. How many round trips?" ends about 26 px above the `closed` label at (480, 368). Move that Label to `y={225}`,
    or shorten it to `w={1700}` so it fits on one line.

## Checked and fine
- The near-twin round-trip-roads uses different visuals (town map, loops) and different wording. This video avoids
  "loop", "journey" and "There and Back", and its sign-off and recap differ.
- Mid-line frames I rendered: intro (glow → ✕ "twice"), the asked L2 demo strokes (corner meet, then shared block ✕),
  the sol1-flip L3 way home drawn B→A with left/down arrows that flip on "goes right" (sideways for about 7 frames mid-flip,
  which is acceptable), the sol1-list L4 zigzag try that ends on the crossed top block, the sol2 L6 clash-pair slide-in,
  and the traps L5 shared first block. All are in sync with the voice.
- No text under 48 px on stage, nothing below y ≈ 860, no 3-line captions, no clipped text.
- Thumb: "Home a New Way?" plus the grid with RRRUU (green) and UURRR (purple, left/down arrows). No numbers, no answer.

## Fixed
1. done: sol1-list L5-L6 now draws each route green with its ways home as purple ghosts (partners from verify.py), purple ring on the partner minis, held until the next count is spoken.
2. done: sol2 L6 replaced by two lines (top half / bottom half, then middle street and "just one pair"); violet/green half tints, amber middle-street pulse, clash pair and table X now on "one pair". Scene lines after it renumbered.
3. done: rings end with their line (`f < L(3)`); RRRUU ring ends at L(3); RURUR ringed green during L4.
4. done: first two ways home drawn at full strength while newest, fade to 0.35 when the next starts.
5. done: caption overrides for sol1-list L4/L6, sol2 L4/L7, variant-answer L1/L4/L5.
6. done: sol2 L5 reworded; three dashed slots under the Case 1 chip, a U drops into each as the three minis appear.
7. done: RUURR then RRUUR drawn green against URRRU after "so two", with ticks on both minis.
8. done: traps L6 reworded and split into two lines ("doubling twice..." / "That's the same choice, so double once."); chip now "same choice".
9. done: intro line is "Out on one path, home on another, and not one block walked twice. How many ways?"; cues retimed; scratchpad hooks.txt updated.
10. done: Pause2 prompt widened to w=1700 (one line).
Duration 5:35 (was 5:13); chapters re-copied to meta.json; voice check and name_check pass; words.json re-run; stills have no FAILED.
