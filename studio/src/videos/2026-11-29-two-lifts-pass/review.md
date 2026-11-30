# Review: 2026-11-29-two-lifts-pass

Verdict: **FIXES: 3 MUST + 5 NICE**. Math is correct.

## Math (checked)
- Solved it myself: the unfolded loop is 120 floors. A and B's mirror twin close at 9 floors/s, so they meet at t = 120k/9 = 40k/3.
  For t ≤ 100 that is k = 1..7 (t = 93⅓). k = 8 comes at 106⅔. A same-direction meeting needs B to gain 120 floors at 1 floor/s,
  which takes 120 s, so there are none inside 100 s. **Answer 7 (C).** `verify.py` passes and gives the same 7 crossings.
- Variant: loop 100, closing speed 5, t = 20k, so k = 1..4 (90/20 = 4.5). Floors 40, 20, 20, 40, none at a turn. **4.**
- Ghost crossing: the 8th meeting is at t = 106⅔, A = 426⅔ mod 120 = 66⅔ → floor 53⅓ going down, and B at floor 53⅓ going up.
  So the brief's (1800, 673) = floor 13⅓ was wrong. The builder's `GHOST` (`lift(4,60,320/3)`, drawn at y = 313) is
  **correct**, and the dashed extensions AEXT/BEXT really do cross there. Only the tag was left at the brief's spot (item 2).
- Trap stories are true as spoken: 8 = also count t = 0, or round 7½ up; 9 = 4 + 5, and 9 laps = 1080 > 900; 6 = gaps; 5 laps = 600 < 900.
  Recap rule ("they pass each time their distances add up to one more lap") is true for lifts that start together at the bottom.

## Fixes

1. **MUST: sol2 L7 says the wrong lift's twin.** "Lift A, and its mirror twin, start together…" makes the twin
   lift A's. It is B's twin (L5: "flip lift B into a mirror twin"). A kid following the words pictures A racing itself.
   New line: `"Lift A and B's mirror twin start together, then run apart. They meet after each full lap together."`
   If TTS blurs "B's", use: `"Lift A and the twin start together at the bottom, then run apart. They meet after each full lap together."`
   Then re-voice, `--check`, re-copy the chapter times (sol2 timing shifts).

2. **MUST: sol1-count L6, the "after 100 s" tag points at nothing.** `AfterTag` sits at left 1708, top 596 (floor ≈ 5–18),
   which is where the brief's wrong ghost (floor 13⅓) was. The real ghost ring is at (1800, 313), about 280 px higher, so
   the tag looks like it labels a spot on B's dashed line near the bottom. Move the tag under the ghost: `top: 360`
   (keep left 1708, width 168). Its white fill covers the dashed lines there, which is fine. Also make the ghost readable
   at phone size: `r={40}`, `strokeWidth={8}`, `stroke={C.muted}`. Right now the r = 30 dashed grey ring disappears into
   the two dashed lines.

3. **MUST: traps L1–L3, the D card overlaps.** The `7½ → 8?` row (top D[1]+176 = 316) touches the "+ start?" ring row above it.
   The red `Strike` (y D[1]+222, w 330) runs through the arrow, so the row reads "7½ › 8?". The "half a lap isn't a meeting"
   label (top D[1]+278, 50 px) sits on the card's bottom border (y 480). Re-space the card:
   - ring, arrows and "+ start?" / "same direction ✗" up 30 px (circle cy D[1]+122, arrows y D[1]+110, labels y D[1]+90 / +94);
   - `EqSplit` `7\tfrac{1}{2} \to 8?` to y D[1]+160;
   - `Strike` over the "8?" only: x D[0]+210, y D[1]+196, w 140 (or strike the whole row thinner, at height 6, at y D[1]+200);
   - "half a lap isn't a meeting" to y D[1]+262 (ends about D[1]+322, inside the 340 card).
   Re-check the E card while you're there: `9 × 120 = 1080 > 900` (y E[1]+255, 58 px) also nearly touches its bottom border.
   Move it to E[1]+240.

4. **NICE: wording copied from the near-twin `2026-11-18-pool-swimmers-meet`.** The visuals differ enough (vertical
   stadium vs a horizontal pool track, lifts vs swimmers, mirror flip vs catch-ups). Three lines are near-copies of that
   video's lines:
   - sol1-graph L1 "Welcome back! Let's draw both rides. Time goes across, from zero to one hundred seconds." (pool: "…Let's draw the whole swim. Time goes across, from zero to…").
     New: `"Welcome back! Let's graph both rides. Time runs left to right, from zero to one hundred seconds."`
   - sol2 L1 "Drawing works, but it's slow. Here's a trick: …" (pool: "Drawing works, but long swims get messy. Here's a trick: …").
     New: `"Counting zigzags takes a while. Let's find a shortcut: unfold the up-and-down ride into a loop."`
   - sol2 L10 "When would you pick this one? When the ride is too long to draw." (pool: "…When the swim is too long to draw.").
     New: `"When would you pick this one? When there are too many zigzags to draw."` and the pill text "too many zigzags to draw".

5. **NICE: traps L4 states the trap story as fact.** "Choice E, nine, is four plus five, the combined speed." Per SKILL,
   say: `"Choice E, nine, is what you'd get from four plus five, the combined speed. That's a speed, not a count."`
   (caption under 100 chars).

6. **NICE: sol1-count L1, the origin is crowded.** The grey ring (r 40 at 200,740) and the two up arrows (x 176/226, y 706→646)
   sit on the "0" floor label (x 182) and the "0" time label. Move the arrows to x 236 / 270, y 700 → 640, so they sit right
   of the axis, and shrink the ring to r 32.

7. **NICE: sol2 dots vs heights.** `loopPt` spaces the dots by arc length, caps included, but the floor-40 markers sit at
   height = floor on the straights. So a dot at "floor 10" is still in the bottom cap. The meetings are timed right
   (mirror(loopPt(u)) = loopPt(−u)), so nothing is false. To make L4's "height = floor" fully honest, map lap fraction
   0–½ linearly onto the right straight (and ½–1 onto the left), and cross the caps quickly. Low priority.

8. **NICE: try1 / pause card.** The prompt text is 44 px (`QCard sz={44}`), and the choice letters are at size × 0.7
   (≈ 34 px). That matches other videos, but `sz={46}` fits in the same 1240 width.

## Checked and fine
- Pre-pause: only the shaft, the card and the choices. The intro bob isn't at true speed. No 12/15/24/30, 9, 120 or graph.
  No ruler that lands near 7. The variant and try2 show only the variant shaft.
- Reveal: C turns green and badge 7 appears on "Seven!", with the chime at the line's end. The L6 caption has no pause tag.
  The variant's "4 passes" comes after "so they pass…".
- Spoken = shown checked in each scene (60/4 = 15, 60/5 = 12, the 12 tick, 60 + 60 = 120, 40/80 markers, 9, 900, 7½, 1080, 600, 450, 4½).
- Captions are all ≤ 2 lines, the stage stays above y 860, and math is ≥ 48 px.
- Intro 7.7 s; question card and choice row up at 7.7 s. Duration 5:30. Chapters 0:00 / 1:05 / 2:14 / 3:22 / 4:12 / 4:38 / 5:10
  match the timeline, each ≥ 10 s.
- Title: 53 chars, hook first, ends "| AMC 8 Rate Problem", no answer. Thumb "Up, Down… Cross?" shares no word with the title,
  reads at phone size and shows no answer. Description follows §7 and has "(Level 5 of 5)". pinned_comment is present.
  The hook (real-world setup) differs from the hooks in hooks.txt.

## Fixed
1. done: sol2 L7 now "Lift A and the twin start together at the bottom, then run apart…" (the "B's" variant voiced as "twins").
2. done: AfterTag top 360 under the ghost; ghost r 40, stroke 8, muted.
3. done: D and E cards re-spaced (ring/arrows/labels up, Strike over "8?" only, bottom label 262, E row 240). The D ring arrows are now small (len 26) and cramped.
4. done: sol1-graph L1, sol2 L1, sol2 L10 reworded (pill "too many zigzags to draw").
5. done: traps L4 "is what you would get from four plus five" ("you'd" mismatched in the voice check).
6. done: origin arrows moved to x 236/270, ring r 26 (still touches the "0" labels a little, since it marks the origin).
7. skipped: low priority (loop dot spacing).
8. done: QCard sz 46 in the pause card.
Voice check: all lines match, name_check ok, words.json regenerated, meta.json chapter times re-copied. Duration 331.3 s (5:31).
