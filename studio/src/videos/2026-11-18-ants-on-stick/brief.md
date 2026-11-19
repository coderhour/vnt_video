# Build brief: 2026-11-18-ants-on-stick

Question `amc_practice_amc8_arithmetic_template:c2-156`. Answer **7** (choice B, correct_index 1). Variant answer **4**.
`narration.json` (50 lines, `caption_digits: true`) and `verify.py` are the contract: do not change maths or meaning; list any reworded line.
Hook pattern: surprise. Line numbers are 0-indexed within each scene (L0 = first line).
Choices (letters fixed): A 6, B 7, C 8, D 9, E 15. The bank has no SVG figure; draw it from the spec below.
If any caption wraps to 3 lines (the longest are replay L8, ghosts L6, traps L1), add a shorter digit caption in `"captions"` (see `2026-11-18-coin-rolls-around`).

## Figure: the stick
- Horizontal stick, 0 to 100 cm, about 16 px/cm: x = 160 + 16·cm (0 → 160, 100 → 1760), at y ≈ 420. Brown/wood bar ~18 px tall, rounded ends.
- Tick marks + labels (≥ 48 px) only at the six start marks 10, 25, 40, 60, 75, 90 (plus small "0" and "100" at the ends).
- Ants: a simple ant glyph (or a round body ~44 px) sitting on top of the stick, each with a direction arrow (→ / ←).
  Color = the ant's identity (6 distinct but calm colors) and a small label under it with its START mark ("10", "25", …) so the
  narration's "the ant from seventy-five" is findable. Right-walkers at start: 10, 40, 60. Left-walkers: 25, 75, 90.
- Real ants never pass each other: they keep their left-to-right order the whole time.

## Motion model (deterministic, no tweening between events by hand)
Easiest exact model: the **ghost positions**. Ghost g starting at p with direction d is at x = p + d·t (t in seconds of "stick time").
At stick time t, the real ants on the stick are the ghosts with 0 < x < 100, **sorted by x**; if k ghosts have left through the
left end (x ≤ 0), the j-th one from the left is real ant number k + j (real ants indexed 0..5 by start mark 10, 25, 40, 60, 75, 90).
A real ant's direction = the direction of the ghost it currently "wears". This reproduces the bounces exactly (verify.py checks
ghost count == bounce simulation on 3000 random cases).

Event table (from `python3 verify.py`):

| bump | stick time | place (cm) | ants (by start mark) | after the bump |
|---|---|---|---|---|
| 1 | 7.5 s | 17.5 | 10 and 25 | 10 walks left, 25 walks right |
| 2 | 7.5 s | 67.5 | 60 and 75 | 60 left, 75 right |
| 3 | 15 s | 75 | 75 and 90 | 75 left, 90 right |
| 4 | 17.5 s | 57.5 | 40 and 60 | 40 left, 60 right |
| 5 | 25 s | 65 | 60 and 75 | 60 left, 75 right |
| 6 | 32.5 s | 42.5 | 25 and 40 | 25 left, 40 right |
| 7 | 40 s | 50 | 40 and 60 | 40 left, 60 right |

Falls: ant 10 at t = 25 (left end), ant 90 at t = 40 (right end, same moment as bump 7), ant 75 at t = 60, ant 25 at t = 75, ants 40 and 60 at t = 90.
State right after bump 7: 25 at 35 ←, 40 at 50 ←, 60 at 50 →, 75 at 80 →.
- **No on-screen clock and no "time = …" readout** (times are not narrated). No digit "bumps so far" counter either (it would sit on 6 = choice A).
  Use a row of 7 empty circles top-right that fill one per bump, each with its ordinal inside; a small spark + ordinal at the bump place.
  The sum "7" appears only at replay L9.

## Global rules
- Never show 7 as a total before replay L9. Never show the partial sums 1+3+4 = 8 or 2+3+1 = 6 before `traps`.
- Never show 4 as the variant answer (or any variant count) before `variant-answer`. (The tally "4" for ant 60 in `tally` is fine.)
- Stage above y ≈ 860; maths ≥ 48 px. Traps: red `#ef4343` border + ✗; correct-answer chip success `#21c45d`, chime at line END.

## intro (1 line): figure on screen from frame 0
- L0: the stick with all six ants and arrows (t = 0). During the line, play stick time 0 → 10 s (bumps 1 and 2 as plain sparks,
  no ordinals, no counter), then freeze. Soft ring around the ants from 40 and 60, big text "these two bump TWICE" (true: bumps 4 and 7).
  No counts, no 7.

## question (6 lines), poster fallback ~1 s into L4 (full prompt + figure + choices)
- L0: prompt card (plain bank prompt text) + stick reset to t = 0, "100 cm" span label.
- L1: tick labels 10, 25, 40, 60, 75, 90 pop in left to right.
- L2: arrows → on 10, 40, 60 (as said), then ← on 25, 75, 90.
- L3: "1 cm/s" chip; Mark "each turns around at once".
- L4: Mark "falls off … an end" and the question; Choices row A–E: 6, 7, 8, 9, 15.
- L5: name line; keep everything up.

## asked (2 lines)
- L0: chips "same speed: 1 cm/s" and "bump → both turn around".
- L1: goal chip "total bumps = ?"; small note "2 bumps at once = 2".

## try1 (pause, hold 5): PauseCard (`seconds={5}`), prompt + stick + choices visible.

## replay: Solution 1: follow the ants (10 lines)
Animate with the motion model; stick time advances only on these lines:
- L0: stick at t = 0, the 7-circle bump row appears (empty).
- L1: diagram: two ants facing, a midpoint marker "halfway" (generic, e.g. on ants 10 and 25: bracket with the midpoint).
- L2: bracket 10 ↔ 25 labelled "15"; run t 0 → 7.5; spark at 17.5 with label "17.5"; circle 1 fills.
- L3: bracket 60 ↔ 75 labelled "15" (same moment, already happened in L2's run: show its spark at 67.5 now, no position label); circle 2 fills.
- From L4 on: no place labels on sparks, only the spark and its ordinal (places are not narrated).
- L4: arrows flip on both pairs; run t 7.5 → 15; ant from 75 → meets ant from 90 at 75; circle 3.
- L5: run 15 → 17.5; ant from 60 (←) meets ant from 40 at 57.5; circle 4.
- L6: run 17.5 → 25; 60 & 75 meet again at 65, tag "again!"; circle 5. (Ant 10 falls off the left end at t = 25.)
- L7: run 25 → 32.5 (25 & 40, circle 6), then 32.5 → 40 (40 & 60 again, tag "again!", circle 7). Ant 90 falls off at t = 40.
- L8: freeze at t = 40: fallen ants 10 and 90 shown greyed off the stick; arrows: 25 ←, 40 ←, 60 →, 75 →.
- L9: run 40 → 90 fast (everyone walks off, no sparks); then "7 bumps" + answer chip "B 7" (success, chime at line end).

## tally (2 lines)
- L0: the six ants back at their start marks (static); under each, its bump count: 10 → 1, 25 → 2, 40 → 3, 60 → 4, 75 → 3, 90 → 1 (pop in left to right).
- L1: row `1 + 2 + 3 + 4 + 3 + 1 = 14`, then `14 \div 2 = 7` with a check mark.

## ghosts: Solution 2: ghost ants (11 lines)
- L0: title card "shortcut".
- L1: zoom: two ants meet and turn around (real bounce), e.g. a generic pair colored A (from the left, →) and B (from the right, ←).
- L2: replay the same moment with translucent ghosts walking straight through each other.
- L3: side-by-side: "bounce" vs "pass through": the same two dots after the meeting, labels swapped (A ↔ B). Caption chip "only the names swap".
- L4: rule chip: "1 bump = 1 ghost crossing".
- L5: two ghosts both → at the same speed: the gap stays the same (ghost-drawn, no meeting).
- L6: a → ghost and a ← ghost to its right: arrows toward each other, they cross.
- L7: back to the stick (t = 0, ghosts translucent); draw arcs/lines from the 10 ghost to 25, 75 and 90; label "3".
- L8: lines from 40 to 75, 90 and from 60 to 75, 90; labels "2" and "2".
- L9: row `3 + 2 + 2 = 7` (chime at end); optional: play the ghost run 0 → 90 with a spark at each of the 7 crossings.
- L10: card "same speed + bounce straight back → count ghost crossings".

## traps (7 lines): one red card per wrong choice
- L0: card A 6: bumps 1 and 2 (the two sparks at the same moment) merge into one spark tagged "counted as one"; "6" with ✗. No other numbers.
- L1: card C 8: tallies of 10, 40, 60 (the right-starters): `1 + 3 + 4 = 8` ✗.
- L2: list the bumps: 40 & 60 (×2) highlighted "counted twice each", 75 & 90 struck "missed". (8 = 7 + 2 − 1; don't say this, just show the marks.)
- L3: card D 9: all 9 lines from each → ghost (10, 40, 60) to every ← ghost (25, 75, 90); `3 \times 3 = 9` ✗.
- L4: the two lines 40–25 and 60–25 turn red and get struck; arrows show 25 ← and 40/60 → "walk apart".
- L5: card E 15: `5 + 4 + 3 + 2 + 1 = 15` ✗ (every pair of the 6 ants): draw all 15 pair-lines, then strike red the same-direction pairs
  and the two "walk apart" pairs (25–40, 25–60), leaving the 7 crossings standing. No digit for the struck count.
- L6: habit card: "messy bounces → swap in ghosts".

## variant: Your turn: new directions (2 lines)
- L0: fresh stick, same marks; arrows → on 25, 60, 75 (as said).
- L1: arrows ← on 10, 40, 90; question "How many meetings?" No numbers beyond the marks.

## try2 (pause, hold 5): PauseCard (`seconds={5}`), the variant stick visible.

## variant-answer (4 lines)
- L0: lines from the 25 ghost to 40 and 90; label "2".
- L1: lines 60 → 90 and 75 → 90; labels "1" and "1".
- L2: the ant at 10 walks left off the stick (short run), tag "meets no one".
- L3: row `2 + 1 + 1 = 4`, success chip "4 bumps" (chime at end).

## recap (3 lines)
- L0: rule card: "same-speed bounces = passing through".
- L1: "same number of meetings → count ghost crossings".
- L2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
Chip "AMC 8 Practice"; hook (96 px): **"How Many Bumps?"** with "Bumps" in primary color; the stick with all six ants and their arrows,
big, plus one spark between the ants from 10 and 25. Never the answer (no 7), no captions, no choices.

## meta.json text
- **title** (59 chars): `Two Ants Bump TWICE? Count Every Bump! | AMC 8 Logic Puzzle`
- **description**:
  ```
  Six ants walk on a stick, and every time two meet, both turn around. How many meetings in all?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on ants bouncing on a stick (rates and logic), solved with a slow-motion replay and a clever swap trick. (Level 5 of 5)
  Follow six ants bump by bump, then learn a shortcut that makes the bouncing disappear.
  See every trap answer explained, then try a variant on your own.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `Six ants stand on a 100 cm stick at 10, 25, 40, 60, 75 and 90 cm. The ants at 10, 40 and 60 walk right, the others walk left, all at 1 cm per second. When two ants meet, both turn around. How many times in all do two ants meet? (A) 6 (B) 7 (C) 8 (D) 9 (E) 15. Comment your answer before you watch the solution!`
