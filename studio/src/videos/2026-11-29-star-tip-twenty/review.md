# Review: 2026-11-29-star-tip-twenty (independent, SKILL §8)

Verdict: **FIXES: 3 MUST + 5 NICE.** The math is correct.

## Checks that passed
- **Math:** I solved it blind: tip = 180(n − 2k)/n = 20 gives 4n = 9k. The smallest n is 9 with k = 4, and gcd(9, 4) = 1, so it is one path.
  Variant: 7n = 15k, so n = 15 with k = 7, and gcd = 1. `verify.py` passes.
  Every trap story is true as spoken:
  - {18/8} has 20° tips and gcd 2, so it is 2 stars.
  - {36/16} has 20° tips and gcd 4, so it is 4 nine-point stars.
  - On 12 points, the only one-path star is {12/5}, with 30° tips.
  - On 20 points, the tip is 180 − 18k. No k gives 20°, and the closest is k = 9 with 18° (the next is k = 8 with 36°).
  The sol2 claims hold too: the total turn = k laps, and 5 × 144 = 720 = 2 laps.
  Path 0, 4, 8, 3, 7, 2, 6, 1, 5, 0 is right.
- **No leaks:** before sol1-count L3 the only figures are the true 20° tip and the {5/2} example. The pentagram has no angle label before
  sol2 L4. The ✓ on chip A appears at L8 only. The variant cards show only 12°, and 15/24°/step 7 first appear in variant-answer.
  Off-scale: the tip figure is the true 20° (it is a circle), so it can't mislead.
- **Packaging:**
  - Intro voice is 221 frames = 7.4 s (≤ 8 s). The card fades in at f205 and the choices at f212 (~7 s).
  - The hook doesn't leak, and its wording is distinct in `hooks.txt` and from both near-twins (both are "sum of tips" hooks).
  - Title is 53 chars, hook first, and ends "| AMC 8 Geometry". The thumb hook "Needle-Sharp. How Many?" shares no key word with the title, reads at phone size, and shows no 9.
  - The description has the line-2 link and "(Level 5 of 5)".
  - Chapters 0:00 / 1:08 / 2:43 / 3:39 / 4:37 / 4:58 / 5:34 match the timeline, and each is ≥ 10 s (the shortest, Recap, is 19.9 s).
  - `pinned_comment` is present. Duration is 5:54.
- **Captions:** all fit on ≤ 2 lines. Numbers are ≥ 48 px. The stage stays above y ≈ 860.

## Fix list

1. **MUST — traps L3 (polygon rule), `Composition.tsx` Traps, the `<Strike x={990} y={418} w={400} …/>`.**
   The red strike runs right through the "polygon rule" chip. You can't read the chip, and the strike says "the polygon rule is
   false". In fact the rule is fine but misapplied. The row `18 = 360 ÷ 20` above it is true arithmetic, so don't strike that either.
   Fix: delete that `<Strike>` and add, in its place,
   `<Label x={1000} y={480} start={w(2, 'divided')} size={52} color={RED}>a polygon rule, not a star rule</Label>`.

2. **MUST — sol1-count L8, `<ChoiceRow x={980} y={680} … size={48} />`.**
   The row's right edge (chip E 36) lands at x ≈ 1905, past the x ≈ 1880 limit and almost touching the frame edge.
   Fix: `x={900}`. The row is ~925 px wide, so it ends near 1825. It stays clear of the Big "9" (its card spans x 1180–1700 and ends above y ≈ 640).

3. **MUST — asked L1/L2, the {5/2} example star (`const SC = [330, 700, 140]`).**
   The top point sits at y ≈ 560, overlapping the bottom of the "B 12" choice chip (the row is at y = 470, ~85 px tall).
   Fix: `const SC: [number, number, number] = [330, 720, 125];`. The top lands at 595 and the bottom at 845, still above 860.

4. **NICE — sol2 L5, "No count below nine does."**
   This is stated, not shown. The kid sees 1–8 greyed out with no reason (the brief says not to list the products).
   Fix: reword the line to
   "So the number of points times one hundred sixty must make whole turns. One sixty is four ninths of a turn, so it takes nine."
   Then add the row `160^\circ = \dfrac{4}{9}\ \text{turn}` at (1000, 330), timed to "four ninths", and keep the 1–8 / 9 dot strip.
   Caption: "…160 is 4/9 of a turn, so it takes 9." It should stay ≤ 2 lines (≈ 100 chars). If it doesn't, put the second sentence on its own line.

5. **NICE — traps L3 wording.**
   "the polygon rule" is never defined for an 11-year-old.
   Fix (re-voice): "Eighteen is also what you'd get by dividing three hundred sixty by twenty, as if the tip were the turn."
   This ties back to sol2, where the turn is 160°, not 20°.
   With this wording, the item-1 label becomes `uses the tip as the turn` (red, same slot) and the "polygon rule" chip is dropped.

6. **NICE — traps L5 ({36/16}, "4 separate stars").**
   The "20°" wedge label is buried in the four-colour mesh and can barely be read.
   Fix: give the 36-star `<Wedge>` `end={w(4, 'four separate')}`, so the marker leaves when the four stars draw.

7. **NICE — traps L7 ("20 is what you'd get if you read the angle as the number of points").**
   The left half is empty for ~4 s.
   Fix: fade in the 20 bare points (no chords) on the left at `w(6, 'twenty')`, by moving the L8 `<Star n={20}>` dots to start there.
   L8 then adds only the chords and the 18° wedge. "20" is spoken at that moment, so the count is not shown before it is said.

8. **NICE — sol1-count L4.**
   "step size k = 4" finishes appearing at the last word (frame 226 of 248) and the window closes at L5. The kid gets ~1 s on
   the key result before "jump 4 each time" replaces it.
   Fix: change that `<Win from={L4} to={L5}>` to `to={L6}`, and move the L5 chip `jump 4 each time` to `y={560}`, so the two don't overlap.

## Fixed
1. done (strike and chip removed; red label "uses the tip as the turn" at y=480, keyed to "dividing")
2. done (ChoiceRow x=900)
3. done (SC = [330, 720, 125])
4. done (sol2 L5 re-voiced: "One hundred sixty is four ninths of a turn, so it takes nine."; row 160° = 4/9 turn keyed to "four ninths", dot strip moved to y=520)
5. done (traps L3 re-voiced, caption override updated)
6. done (36-star wedge ends at "four separate")
7. done (20 bare points fade in at "twenty", L8 adds only chords + wedge)
8. done (L4 window extended to L6, "jump 4 each time" chip moved to y=560)
Voice: tts --check leaves only benign whisper noise on unchanged lines (degree/degrees, "Keep shining!"). words.json regenerated; description chapters updated.
