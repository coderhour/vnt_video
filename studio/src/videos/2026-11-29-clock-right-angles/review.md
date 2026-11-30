# Review: 2026-11-29-clock-right-angles (independent, Opus)

Verdict: **FIXES: 1 MUST + 8 NICE.** Math clean.

Checked: re-solved blind (22 right angles per 12 h, one every 360/11 min; 3:00 → 9:00 is 6 h = 11 gaps, last one exactly
at 9:00, so 11). `verify.py` passes (answer 11 = B, variant 5). Every trap story is true as spoken: the 3 o'clock hour has
only 3:32.7 after 3:00, the 8 o'clock hour only 8:27.3 (7:54.5 falls in the 7 hour, 9:00 in the 9 hour), and hours 4–7
have two each. In the variant, gain 1980° from 180° behind gives opposites at gains 0, 360, …, 1800, so 5 after 6:00. At
midnight the hands are together. I rendered all 50 line stills from the current source, so the traps L1/L5 nudges that
weren't re-rendered are included, plus the thumb.
Pre-pause: only the 3:00 clock is drawn (intro/question/asked/try1). 9:00 appears only as text. No marker, timeline, 330
or 180. Question card and all 5 chips appear at 7.2 s; intro 6.9 s. No answer leaks: "the answer is" caption has no number,
the B ✓/badge/chime come at the end of the "Eleven!" line, and 5 / 5½ appear only in variant-answer.
Packaging OK: title is 57 chars with the hook first and ends "| AMC 8 Clock Angles". Thumb "Square Corners?" shares no word
with the title, reads at phone size and shows no answer. The description has the hook, the link, "(Level 5 of 5)" and
chapters 0:00/0:56/2:21/3:26/4:28/4:53/5:39, all ≥ 10 s. pinned_comment is present. Duration 6:00. Hook wording is
distinct from the near-twins (second-minute-hands: "Seven hundred twenty laps…"; clock-hands-angle: "You glance at a
clock just after seven…") and from hooks.txt.
Captions: traps L3 and L5 fit in 2 lines. Only sol1-pair L1 wraps to 3.

## Fixes

1. **MUST: sol1-pair L1 caption wraps to 3 lines** (109 chars; the box grows up to y ≈ 780). Split it into two narration
   lines with the same words:
   - L1a: `Now zoom in on one catch-up.`
   - L1b: `A bit before it, the minute hand is a quarter turn behind. That's a right angle!`
   Re-voice the scene. In `SolPair` every line index after the split moves up by one: `w(0,'before')`, `w(0,'quarter')`
   and `w(0,'behind')` become line 1; `L2…L5 = at(scene, 2…5)`; `w(1,…)` becomes `w(2,…)`, `w(2,…)` becomes `w(3,…)`, and so on.
   Keep the clock at 3:16 (catch-up) during L1a and start the rewind on L1b's "before".

2. **NICE: traps L2, the `6 hours × 2 = 12` row barely shows.** `= 12` comes in 8 frames after the line's last word, and the
   C-12 `Win` closes at `L[2]`, so it is on screen for about 0.5 s. Then the brief's L4 strike of `6 × 2 = 12` has nothing
   to strike. Fix: show `= 12` on the same frame as `× 2` (`w(1,'two',1)`). Take this row out of the C-12 `Win` and render
   it with `end={L[4]}`, moving it at `L[2]` to x = 1100, y = 640, to the right of the `1 + 8 + 1 + 1` row (which ends near
   x ≈ 600). Then add `<Strike x={1100} y={680} w={420} start={w(3,'eleven')} />`.

3. **NICE: traps L6, the 22 dots straddle 3 and 9 instead of sitting on them.** `faceDots` puts dot k at `k·360/n` from 12,
   so no dot lands on the 3 or the 9 while the 3→9 half is shaded. The line just before showed 9:00 as a right angle, so
   this picture contradicts it. Fix: for n = 22 start at 90°: `P(90 + (k * 360) / n, 238)`. Dots then sit exactly at the
   3 and the 9, the hour-hand positions of the real right angles, which are 360/22 apart starting at 3:00. Leave the
   24-dot ring as it is.

4. **NICE: traps L3–L4, the tally dots are red** (`background: RED`), but this strip is the correct count (it ends
   `= 11`). Red reads as "wrong". Make the dots `OK` green, and keep the red only on the card border and the chips.

5. **NICE: sol2 L5 has a kid jump: why 180 and not 360?** "Every extra 180° of gain brings another right angle" has no
   reason given. Add one line after L5 (about 4 s; the video is at 6:00):
   `Ninety ahead, then ninety behind on the next lap, then ninety ahead again.`
   On screen, show small alternating tags "ahead" / "behind" (48 px, muted) above the first three gain-bar corner icons,
   timed to those words. This adds no numbers beyond the 90 already shown.

6. **NICE: variant / try2 / variant-answer, the amber "straight line" stripe paints over the 12 and 6 numerals** (they
   turn orange and blurred). In `Clock`, move the `{straight > 0 && …}` block so it renders right after `sectors`, before
   the tick marks and numerals. The numerals then sit on top of the stripe.

7. **NICE: sol2 L4, "90° behind" has a chip but no mark on the clock.** Add the same violet quarter arc as in `asked`:
   `arcs` entry `{a0: 0, a1: 90, color: VIO, rr: 118, w: 7}`, shown from `w(3,'ninety')` to `w(3,'ahead')`. After that,
   the amber `+180°` arc takes over.

8. **NICE: broken KaTeX operator spacing in split rows.** A part that ends or starts with a bare operator renders it as
   an ordinary symbol: "12− 1", "360− 30", "6× 330", "1 +8 +1 +1". Give each operator an empty operand:
   - `T\`12 - {}\``, `T\`360 - {}\``, `T\`6 \times {}\``, `T\`2 \times {}\``, `T\`11 \times 2 = {}\``;
   - for the plus parts in traps L4: `T\`{}+ 8\``, `T\`{}+ 1\``.
   Apply this in sol1-count, sol2, traps and variant-answer.

9. **NICE: sol1-count L1 caption breaks inside the sum** ("…each. 6 / × 2 = 12, …"). In the `captions` entry, use
   non-breaking spaces inside the expression: `6 × 2 = 12`. The same applies to any caption whose
   wrap splits an expression.

(Low, optional: in variant-answer L6, "So after six…" is spoken while the big clock still shows 12:00 midnight. You could
switch it back to 6:00 with `straight` at L6, so the five opposite clocks read as "after 6:00".)

## Fixed
1. done: sol1-pair L1 split (L1a / L1b, "catch-up" reworded to "those moments" because TTS said "ketchup"); SolPair indices shifted.
2. done: `6 hours x 2 = 12` moves to (1100,640) at L[2], ends at L[4], struck at "eleven".
3. done: 22 dots start at 90 deg (sit on 3 and 9).
4. done: tally dots green.
5. done: added line "Ninety ahead, then ninety behind..." with staggered ahead/behind/ahead tags (stacked in 3 rows, as 51 px corner spacing made one row overlap).
6. done: straight stripe drawn under the numerals.
7. done: violet quarter arc on sol2 L4.
8. done: `{}` operator operands in sol1-count, sol2, traps, variant-answer.
9. done: non-breaking spaces in the sol1-count L1 caption.
Optional variant-answer L6 clock: skipped.
Also reworded 3 lines for TTS/check (sol1-pair L1, sol1-count L2 "first right angle, at three", sol2 L4 "degrees", variant-answer L1 "At six o'clock"). Duration 6:07.5, chapters in meta.json updated.
Voice check: last run left 1 flaky mismatch on an unchanged line (traps L1, "three o'clock" heard as "3:00"), different line each run.
