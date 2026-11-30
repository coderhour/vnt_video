# Review: 2026-11-29-toy-car-wheels (5:18, app-first)

Verdict: **FIXES: 4 MUST + 6 NICE.** The math is right.

## Math (checked)
I re-solved it without looking: on a closed track that only turns left, the turns add up to 360°. Each turn θ gives the
right wheels θ·10 cm more, so 2π·10 = 20π in all. One wheel turn rolls 2π·2 = 4π, so the answer is **5 (C)**. Variant:
2π·12 = 24π, 2π·3 = 6π, so **4**. `verify.py` passes (and the off-scale check gives 2.375, nearest choice 1). The half-circle
example (30π / 40π / 10π) is right. Every trap story is true as spoken (A, B and E use "what you'd get if", D is in the bank's
choice_notes). No MATH ERROR.

The mirrored variant is consistent. `pose(mirror)` turns the unmirrored car body by 180 − ang, so the car drives the
bottom straight heading left and goes round clockwise, which makes every bend a right turn. The car's left (violet) wheels
end up on the outside lane, and `Track mirror` colours the outside lane violet. The variant-answer lanes and the label
"left wheels: now the outside lane" agree with this. The narration uses no direction words for the variant track, so
nothing clashes. The brief's "heading right" was not followed, but nothing is lost by that.

## Fix list

1. **MUST: intro name + hook wording** (orchestrator item). "Mia" is already the hook name of
   2026-11-29-distinct-digits-by-3. Use **Nico**. Nico is not in the scratchpad hooks.txt, any narration.json or any
   review.md. Owen and Max are taken: the reverse-sum-8778 review.md now claims Owen for its intro, and Max is in 7 older
   narrations.
   Also reword the rest of the line. The current wording ("…does one lap. Guess: how many extra spins…") is very close to the
   same-day twin 2026-11-29-coin-racetrack-lap ("One coin, one lap around this racetrack. Guess now: how many spins?"), and
   "Guess first" is already in 3 rows of hooks.txt. New intro line (15 words, about the same length as now, so it stays under 8 s):
   `"Nico's toy car only turns left. Guess: which wheels spin more, and by how much?"`
   Keep "Guess" mid-line: the "Guess first!" chip is anchored to it (`wf(scene, 0, 'guess')`). If "Guess" came last, the chip
   would pop with only about 1 s of the scene left.
   - Re-voice the intro (`tts.py`), then regenerate the intro entry in words.json.
   - `Composition.tsx` Intro: `t0 = wf(scene, 0, 'one lap')` → `wf(scene, 0, 'only turns')`; the Chip anchor
     `wf(scene, 0, 'guess')` still matches; name tag `>Mia<` → `>Nico<` (line 319).
   - Update `videos/<slug>/script.md` line 5 and this slug's row in the scratchpad `hooks.txt` (the row still says
     "Kiran's toy car does one lap…"). Replace field 2 with the new line.
   - The hook says no size, rules out no choice beyond what the question already says (it names the right wheels as making
     more), and names no method.

2. **MUST: answer leak in sol1-wheel L2 (the five 4π pieces).** The pieces fade in at `d2 + 4 + 6i` ("four" of L2,
   scene frame ≈ 288–312). "Five!" is said at L3 frame 400. That leaves five labelled 4π blocks on screen for about 3–3.7 s
   before the reveal, and a kid counts them and has the answer early. It also breaks the SKILL rule "never pop all the
   copies in at once". Fix:
   - L2 shows **one uncut** 20π bar (same rect x 210 → 1704, y 400, h 80, `GRN`, label "20π" centred in white, appears at
     `d1`) plus **one** 4π piece (the first segment outline in `#7be0b6` with "4π") appearing at `d2`. The row keeps
     `20π ÷ 4π = ?`.
   - The cuts land at the very end of L2's hold and finish on "Five": `pieceT(i) = L3 - 24 + i * 6` (i = 0…4, so the
     5th piece lands at L3, the "five" word).
     The `?` → `5` swap stays at `at(scene, 2)`.
   - Keep "20π cut into 4π pieces" at `d1 + 6` (it gives no count).

3. **MUST: the turn arrows in `asked` L2 are swapped.** `CurveArrow dir={1}` (path `M10 70 Q10 14 70 14`, from heading
   up to heading right) is a **right**-turn sign, but its label says "Every bend turns **LEFT**". The struck grey arrow
   (`dir={-1}`) is a left turn, labelled "no right turns". Swap them: line 396 `dir={-1}` (blue, LEFT), line 398 `dir={1}`
   (grey, struck). Check the blue arrow still sits left of the text (x 80); if it crowds the text after flipping, move it to
   x 70.

4. **MUST: digits under 48 px in the `\tfrac` fractions.** sol1-bend rows `left:` / `right:` and the L6 row
   `= ½ × 2π × 10` (lines 509, 511, 514), and traps D `2π = ½ turn` (line 732), use `\tfrac{1}{2}`. At size 56–60 its digits
   come out at about 38–40 px (visibly tiny on the sheets). Change to `\dfrac{1}{2}` (the brief asks for `\dfrac`). The rows'
   line height grows a little: sol1-bend rows at y 190 / 310 / 450 / 560 still have room. In traps D, move the third row
   from `cy2 + 242` to `cy2 + 236` and check that the card's bottom edge (y 840) is clear.

5. **NICE: sol1-bend L5 labels run together.** "+10" (x = OX − RO + 30) and "r = 40" (x = OX − 100), both at y 750, read
   as "+10 r = 40", like an equation. Move "+10" onto its green segment, above the radius line:
   `<Label x={OX - (RI + RO) / 2} y={600} …>+10</Label>`, and keep "r = 40" at (OX − 100, 750).

6. **NICE: sol1-wheel L1 "r = 2" sits inside the wheel.** `y = G - R - 60` = 490 is inside the 460–640 wheel, over the hub
   and spoke. Use `y={G - 2 * R - 70}` (= 390, above the rim).

7. **NICE: sol2 L1 blob thumbnail has a dent (a right turn).** The third track (`C 1560 420 1520 500 1450 450`) bends
   inward, while the narration says these are left-only tracks. ("Same answer" happens to stay true, but a sharp kid will
   notice the dent.) Make it convex:
   `M 1430 300 C 1560 220 1720 250 1760 340 C 1790 420 1700 480 1580 470 C 1480 465 1400 420 1400 360 C 1400 330 1410 312 1430 300 Z`.

8. **NICE: variant "RIGHT turns only" chip is error red.** Red means a trap in this channel's colours. Use `BLU`, which
   also matches the "LEFT" word in `asked`: line 817 `color={BLU}`.

9. **NICE: variant-answer L2 says "Extra distance" and "One wheel turn", but the rows have no labels** (and the spoken "one"
   isn't shown). Prefix the rows: `extra:` before `2π × 12 = 24π`, and `1 turn:` before `2π × 3 = 6π`. Use 52 px text
   spans like sol1-bend's `left:`, timed to `wf(scene, 1, 'extra')` / `wf(scene, 1, 'one')`. Then shift the rows' x
   to 860.

10. **NICE: sol1-total L2 kid jump.** "only turns left, so its bends add up to exactly one full turn". A left-only track
    that crosses itself could add up to two turns. The wedges show it for this track only. If the intro gets re-voiced
    anyway, you could make it "…and never crosses itself, so…". It's optional, because the question's "once around"
    implies a simple loop.

## Checked, no change needed
- Packaging: intro 7.5 s; the question card and A–E row are up at about 8 s. Title is 59 characters, puts the hook first,
  ends "| AMC 8 Geometry" and doesn't give the answer. The thumb "Left vs Right?" shares no word with the title, reads at
  phone size, and has no answer, π or choices. Description per §7: "(Level 5 of 5)", chapters 0:00 / 1:04 / 2:39 / 3:15 /
  4:07 / 4:31 / 4:56 all match the timeline, each ≥ 10 s. `pinned_comment` is there, and `"mp4": "pending"` is right.
- No π or lane comparison before the pause. 20π first appears at sol1-total L3, and 4π at sol1-wheel L1. The variant cards
  don't show 24π, 6π or 4 before the pause. Answer chimes come at the line ends.
- Last edits: I re-stilled them in this pass. The traps B card (car, ↺, "1 turn", strip, "20π") has no overlaps, and the
  recap card fits (y ≤ 500, clear of the ring).
- Near-twins: apart from item 1 there is no wording overlap with coin-racetrack-lap or coin-rolls-around. The runner
  analogy ("Think of runners on a track") echoes coin-racetrack-lap's "like a runner rounding a curve", but the setting is
  different, so it's fine. The sign-offs are different ("Happy driving!" vs "Happy rolling!").

## Fixed
1. done: intro re-voiced as "Nico's toy car only turns left. Guess: which wheels spin more, and by how much?" (tts check + name_check ok, words.json regenerated), t0 -> 'only turns', tag Nico, script.md, hooks.txt row, meta chapters (1:05 / 2:40 / 3:15 / 4:08 / 4:32 / 4:57). Duration 5:19.
2. done: sol1-wheel L2 shows one 20π bar + one 4π piece; cuts at L3-24..L3 (verified on frames: no count before "Five").
3. done: CurveArrow dirs swapped (blue LEFT = dir -1, grey struck = dir 1).
4. done: \tfrac -> \dfrac in sol1-bend; sol1-bend rows moved down to 190/360/515/640 so fractions don't collide. Traps D shows "= half turn" in text instead of a fraction (a \dfrac didn't fit the card); half-circle icon moved right.
5. done: "+10" moved below its segment (x OX-(RI+RO)/2-20, y 715), away from "r = 40".
6. done: "r = 2" above the rim.
7. done: convex blob thumbnail.
8. done: "RIGHT turns only" chip is BLU.
9. done: variant-answer rows prefixed "extra:" / "1 turn:" (timed to 'extra' / 'one'), x 860.
10. skipped: optional ("never crosses itself"), would need another re-voice of sol1-total.
