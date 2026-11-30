# Review: 2026-11-29-two-ferries-river (independent, SKILL §8)

Verdict: **FIXES 4 MUST + 6 NICE**. No math error.

Checked: re-solved blind (A from N, B from S; meetings at 12, 36, 60, 84, 108, 132, 156 min; 60 = both at the South dock,
the only dock meeting and the only same-direction meeting; 6 on the water, choice D). `python3 studio/src/videos/<slug>/verify.py`
from the repo root prints `OK: answer 6 (choice D), variant 3`. Running it from its own folder fails, because the `pick_question.py`
path is relative. That's harmless, but it's worth knowing. Variant (6 / 12 min, 40 min): passes at 4, 12, 20, 28, 36, with 12 and 36 both at North, so 3. Right.
Every trap story checks out as spoken: 170 // 30 = 5, 170 / 40 = 4 r 10, and the passes while A heads south are 12, 84, 132 = 3.
Stills were rendered from the CURRENT source (one per line + thumb), so the builder's unrendered scene-1 / sol2-number-line
tweaks are covered. Packaging: card + choices are fully on screen at 7.4 s and the intro is 7.1 s. The 7 chapters each
run ≥ 10 s, and their times match the timeline. The title is 59 chars, starts with the hook and ends "| AMC 8 Rate Problem".
The thumb "Wave Mid-River?" shares no word with the title and reads at phone size without showing the answer. The
description has "(Level 5 of 5)" and the pinned_comment is present. Total 5:59. No pre-pause leak: the river has no
ruler, there's no graph, and the choice chips carry no letters.

## MUST

1. **sol2 L9: 3-line caption (123 chars), and it doesn't say why there is only ONE catch.** The caption covers the
   "river widths, together" label (y ≈ 760). A kid also has no "where from" for why no later catch-up counts. Split the line
   into two narration lines (re-voice both):
   - L9a: "Could A catch B from behind? It gains one river width an hour, from one width back."
   - L9b: "So the first catch is at minute sixty, the south dock again. The next needs two more widths: minute one eighty, too late."
   On screen, keep the 4 rows and add a 5th row at y = 530, `next catch: minute 180 > 170` (Label, size 52, GREY), timed to `w(9,'one eighty')`.
   Retime the `first catch` row to the new L9b `'minute sixty'`. If you need room, move the rows up 20 px. The number line at LY stays clear.
2. **traps L5: 3-line caption (109 chars).** It grows up over the "passes every 24 min" row. New line (89 chars):
   "Three is what you'd get if you only counted passes while ferry A heads south: half of them."
   The `½` badge and the grey-green dots stay, retimed to "half of them".
3. **sol2 L11: near-copy of `2026-11-18-pool-swimmers-meet`.** "When would you pick this way? When the swim is too long to
   draw." becomes "…When the trip is too long to draw." here. That's one word different on the same channel, the template smell
   YouTube's inauthentic-content policy targets. New line: "Six again! Pick this way when the clock runs long, like a whole day of ferry trips."
   Update the "When to use it" pill text to `when the clock runs long`. Keep the chime at the end of "Six again!" (`wf(10,'again')`).
4. **sol1-graph L1 + L4: wording mirrors `2026-11-29-two-lifts-pass` (same batch).** Lifts has "Let's graph both rides. Time
   runs left to right…", "Its zigzag is steeper." and "The lifts share a floor exactly where the two zigzags cross."
   Ferry has "Let's draw both trips: time runs left to right…", "Its zigzag is flatter." and "…exactly where the two zigzags meet."
   Reword:
   - L1: "Welcome back! Let's make a picture of the whole afternoon. Minutes go across; the river goes down, north on top."
   - L3 tail: "…and it's back south at sixty. B is slower, so its line climbs more gently."
     Change the chip `B: flatter zigzag` to `B: gentler slope`.
   - L4: "Wherever the green line and the purple line touch, the two boats are at the same spot."

## NICE

5. **sol1-count L4 says the answer before the reveal pause.** "…The other 6 are out on the water." is followed by
   "So the ferries pass each other on the water…" / "6 times!". That makes the pause reveal empty. Change L4's ending to
   "…so it doesn't count. The rest are all out on the water." The green dots still show the count.
6. **variant-answer: no catch-from-behind check, but the recap tells kids to check for one.** Add one short clause to L4 (or a new
   line before L5): "A catches B from behind at those same two moments, so nothing new." (A gains one width every twelve
   minutes and starts one back, so catches come at 12 and 36, i.e. the dock meetings. verify.py's `meetings(6,12,40)` confirms
   that only 12 and 36 are same-direction.) Add a matching row `catch from behind: also 12, 36` (size 48, VIO) at y = 560, above
   the number line.
7. **traps L4: the strike on the "4" card misses the row.** It sits at y ≈ 450 (full scale) through the "170" numerator. The
   "= 4, 10 left over" text is at y ≈ 494. In `Traps`, change `<Strike x={X1 + 150} y={Y2 + 70} …>` to `y={Y2 + 114}`.
8. **meta.json description line 4 gives away the twist:** "…and spots the one that happens at a dock." That tells you
   exactly one meeting is excluded (7 → 6). Change it to "Vantee draws both ferries' trips, counts every meeting, and checks
   each one for a dock."
9. **sol1-graph L2: the `A: every 20 min` chip (x = 1050, y = GN + 40) sits on A's zigzag**, near the peak at t ≈ 100–120.
   Move it into the empty band above the graph: `y={GN - 75}`, next to the "time (min) →" label at x = 1050. Do the same
   for the B chip.
10. **Thumb: the "?" bubble overlaps the top of ferry B's hull and the "30 min" chip.** Move the "?" 40 px up/left, or drop
    B 30 px lower, so the three don't touch.

After fixes 1–4 (and 5–6 if taken): re-run `tts.py` for the changed lines, run the voice check, then `verify.py` from the repo root.
Re-check the sol2 L9a/L9b and traps L5 stills for 2-line captions.

## Fixed
1. done: sol2 L9 split into L9a/L9b (reworded L9b to "First catch: minute sixty, the south dock again. The next, minute one hundred eighty, is too late." so the caption is 2 lines); 5th row "next catch: minute 180 > 170" added, timed to "eighty".
2. done: traps L5 reworded; half badge timed to "half".
3. done: sol2 last line "Pick this way when the clock runs long, like a whole day of ferry trips."; pill "when the clock runs long".
4. done: sol1-graph L1, L3, L4 reworded; chip "B: gentler slope".
5. done: sol1-count L4 ends "The rest are all out on the water." (no leak).
6. done: variant-answer new line "A catches B from behind..." + row "catch from behind: also 12, 36".
7. done: traps strike moved to Y2 + 114.
8. done: meta.json description line + chapter times updated (total 371.0 s = 6:11).
9. done: graph chips moved to GN - 75.
10. done: thumb "?" moved/shrunk, clear of A, B and both chips.
Note: tts --check shows ASR-only mismatches on unchanged lines ("widths" misheard, "dock"->"doc"); audio unchanged.
