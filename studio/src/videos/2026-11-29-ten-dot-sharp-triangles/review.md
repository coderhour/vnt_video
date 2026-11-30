# Review: 2026-11-29-ten-dot-sharp-triangles (independent, SKILL §8)

Verdict: **FIXES 2 MUST + 7 NICE**. The math is correct.

Math, re-solved blind: total C(10,3) = 120. Right: 5 diameters × 8 = 40 (no triangle has two diameter sides). Obtuse: one gap
≥ 6, so the triangle fits in 5 neighbouring points: 10 starts × C(4,2) = 60 (the start is unique). Acute = 20 (B). Gaps:
(2,4,4) ×10 + (3,3,4) ×10 = 20. Variant (12 points): 220 − 6·10 − 12·C(5,2) = 220 − 60 − 120 = 40. A gap check confirms it:
(2,5,5) 12 + (3,4,5) and (3,5,4) 24 + (4,4,4) 4 = 40. `verify.py`: ok. The (2,4,4) angles 36/72/72 are right.
Packaging checks out: the hook is distinct from hooks.txt and doesn't leak; the intro is 5.9 s; the prompt card and choice chips
are up by about 7 s; the title is 58 chars with the hook first, ends "| AMC 8 Counting" and has no answer; the thumb "Every Corner
Sharp?" shares no word with the title, reads at phone size and shows no answer; the description has its chapters (all ≥ 10 s,
times match timeline.json) and "(Level 5 of 5)"; pinned_comment is present; the length is 6:08. There's no answer leak: the B ✓
lands on sol1-answer L2, and the variant's 40 only appears on variant-answer L6. All captions fit in 2 lines.
The ×n counters that tick 1–7 unspoken during build-ups are the skill's own slide-and-count device (§5), so they are fine as they are.

## Fixes

1. **MUST: traps L4 states a made-up trap story as fact** (the bank has no note for choice A).
   Replace "Ten comes from finding only the pattern three, three, four, and missing two, four, four." with
   `"And ten? That's what you would get if you found only three, three, four, and missed two, four, four."`
   Caption: `And 10? That's what you would get if you found only 3, 3, 4, and missed 2, 4, 4.` (about 80 chars, 2 lines). In
   Composition.tsx, move the word cue for the "(2, 4, 4) missed" tag from `w(3, 'missing')` to `w(3, 'missed')`, and the 10 trap
   card's start to "ten". Re-voice and run `--check`.
2. **MUST: the recap L2 card states a false rule.** `Composition.tsx` ~line 758 has the label "all corners in half the circle →
   obtuse". Corners in a closed half circle can make a RIGHT triangle (diameter ends), and the voice correctly says "less than
   half". Change the label text to `all corners in less than half → obtuse` (same Label, w 740, it wraps to 2 lines like now).
3. NICE: **traps L5 "Two, four, four looks flat"** doesn't match the screen. The P0–P2–P6 triangle is a tall isosceles, not
   flat. Make it `"Two, four, four has one short side, but its angles are thirty-six, seventy-two and seventy-two. All sharp!"`
   and update the `captions` override to match (`2, 4, 4 has one short side, but its angles are 36°, 72° and 72°. All sharp!`).
   Re-voice along with item 1.
4. NICE: **variant-answer L3 skips the "where from" for six neighbours.** Change it to `"Obtuse means one gap of seven or more,
   so all three corners fit among six neighboring points. That gives twelve starts."`. If the caption would wrap to 3 lines,
   split it after "points." into its own line. The 10-point video explains this step, and the 12-point one should too.
5. NICE: **sol1-angle L1 is ambiguous.** "the stretch of circle between the other two corners" could mean either of two arcs. Make
   it `"Key fact: each corner looks across an arc, the far stretch of circle between the other two corners."` (the screen
   already draws the far arc).
6. NICE: **near-twin wording** (2026-11-18-octagon-acute-triangle). Three lines echo it closely:
   - sol2 L2–L3 "Three gaps of four would make twelve… Take two away: …" vs the twin's "Three gaps of four make twelve, two too
     many. Take two off one gap…". Reword L3 to `"So we must shave off two steps: two, four, four, or three, three, four. No other
     patterns work."`
   - recap L1 opens "For a triangle with its corners on a circle," just like the twin's recap L1. Make it `"Remember: on a
     circle, a diameter side means a right angle."`
   - sol1-total L2 "Pick corners one at a time: ten choices, then nine, then eight" vs the twin's "Pick corners one by one:
     eight choices, then seven, then six". Make it `"Ten ways to pick a first corner, nine for the second, eight for the
     third. That's seven hundred twenty."`
7. NICE: **sol1-obtuse L3 panel order.** "10 − 6 = 4" and "the other two gaps ≤ 4" land at y 210/305, ABOVE L2's "gap + gap + gap
   = 10 steps" (y 400), so the conclusion reads before its premise. Move the L3 rows below it: `10 − 6 = 4` at y 490,
   "the other two gaps ≤ 4" at y 580, "all 3 corners fit in 5 neighboring points" at y 670 (still above 860).
8. NICE: **sol1-obtuse L5:** the 6th pair chip pops at `pS + 140`, after "six ways" is already shown (`= 6`). Space the chips
   at `pS + 30 + i * 16` so all six are in before the "= 6" piece.
9. NICE: **sol2 L1:** the "< 5" Label (x = RX + 520) floats outside the "acute: every gap" pill with a visible gap. Move it to
   x = RX + 470 so it reads as one phrase, or give the Tag a fixed `w={560}` and set the Label inside it. Also, try1's pause
   card dropped the 10-dot circle that the brief asked to keep visible. Optionally keep the circle at left during the countdown.

## Fixed

1. done: traps L4 reworded ("And ten? ... missed"), caption, cue moved to `missed`; card cue `pattern` -> `only` (word gone).
2. done: recap label now "all corners in less than half -> obtuse".
3. done: traps L5 reworded + caption override.
4. done: variant-answer L3 now explains the gap of seven or more (caption fits 2 lines).
5. done: sol1-angle L1 "the far stretch of circle".
6. done: sol2 L3, recap L1 and sol1-total L2 reworded.
7. done: sol1-obtuse L3 rows moved below the gap sum (y 490/580/670).
8. done: pair chips spaced pS + 30 + i * 16.
9. done: "< 5" label moved to RX + 470; try1 circle skipped (optional).
words.json regenerated, chapter times in meta.json updated; duration 6:13 (11186 frames); no mp4 rendered.
