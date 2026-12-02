# Review: 2026-12-01-factor-record-setters

Verdict: **FIXES 2 MUST + 7 NICE**. Math is right: I re-solved it without the bank's working, and the records up to 60 are
1, 2, 4, 6, 12, 24, 36, 48 and 60, so the answer is 9 (B). Up to 180, 120 and 180 are added, so the variant answer is 11.
verify.py passes. Every trap story is true as spoken (A drops 1: 8; D is d(60) = 12; C counts every new score: 10, the
extra one is 16; E counts ties too: 15). No leaks: before the pause the screen shows only 1, 60 and the choices; B gets
its ✓ and the chime only at the end of sol1-count L2; 11 appears only on variant-answer L5. Packaging: the question card
and choices are up at 6.5 s; the intro is 6.5 s; the title is 60 characters; the description has "(Level 5 of 5)" and
chapters that each last at least 10 s; pinned_comment is present; the video runs 5:25. The thumb shows no answer and reads
at phone size.

## Fixes

1. **MUST: variant-answer L2–L3, the variant's logic has a gap.** The lines name some ties, but they never say that
   NOTHING else in 61–119 beats 12, or that nothing in 121–179 beats 16. The 11 depends on both claims. The chart also
   suggests that 72/84/90/96 are the only 12s below 120, but 108 = 2²·3³ also has 12 factors. A kid who checks 108 gets
   confused. Reword:
   - L2 → "Up to one hundred nineteen, nobody beats twelve. Seventy-two, eighty-four, ninety, ninety-six and one hundred
     eight only tie."
     Caption: "Up to 119, nobody beats 12. 72, 84, 90, 96 and 108 only tie." Add an amber bar 108 at height 12 and a tag
     "108" (`lvl: 1`, like 84/96). Change the title label to "up to 119: only ties" (it shows the spoken 119). Add a
     `range(61,120)` 108 entry to `bars`/`tags`.
   - L3 → "One hundred twenty has sixteen factors: a record. Nothing up to one hundred seventy-nine beats it, and one
     hundred sixty-eight ties."
     Caption: "120 has 16 factors: a record. Nothing up to 179 beats it, and 168 ties." Drop the 144 bar, its "15" tag
     and its axis label (no longer spoken), or keep 144 by adding "One hundred forty-four has fifteen." as a separate
     line. Show "up to 179" as a small grey tag over the 121–179 stretch at "seventy-nine".
   - verify.py: add `assert d(108) == 12`. The range checks are already there.
   - Re-run `tts.py --check` and recopy the chapter times (variant-answer and recap move).

2. **MUST: traps L1, the "only 8" chip flashes for under a second.** `Chip ... start={L(0,'the number one',0,20)} end={L1}`
   puts it at frame 117 of the scene and removes it at 137 (the line ends at 127). It is still popping in when it
   vanishes and can't be read. Start it at `L(0, 'eight')` (the "8" is spoken at the start of the line). Keep `end={L1}`,
   or keep it to `L1 + 20` before the "1 counts!" swap.

3. **NICE: hook pattern clash in this batch.** "Jada counts factors from one to sixty. How often does she set a new
   record?" has the same frame as buses-leave-in-pairs ("Ren counts buses at one stop. How often do exactly two leave
   together?"). New intro: "Jada scores every number from one to sixty by its factors. How many times does she break her
   record?" (14 words; check that it stays ≤ 8 s). Update hooks.txt.

4. **NICE: sign-off close to exterior-half-lines** ("Keep chasing angles!"). Recap L2 → "Next time you count factors, keep
   score. Happy record hunting!", with `SignOff text="Happy record hunting!"`.

5. **NICE: sol1-climb L5, 48 jumps to 10 with no reason given** (every other record either has pair chips or is a small
   number). Reword: "Forty and forty-two only reach eight. Forty-eight has five pairs, so ten factors: record!" Show the
   chips `1 × 48`, `2 × 24`, `3 × 16`, `4 × 12`, `6 × 8` in the same slot as the 36 chips. Likewise, variant-answer L3/L4
   could say "eight pairs" for 120 and "nine pairs" for 180. Optional: it adds length.

6. **NICE: the axis labels crowd each other.** "16 18 20", "40 42" and "54 56" (sol1-climb) and "1 2 4 6" (sol1-count)
   sit about 60 px apart, so the digits almost touch. Drop every second label of a crowded pair one row lower (y + 52),
   for example 18, 42, 56 and 2 and 6.

7. **NICE: variant-answer L3, the "15" tag over bar 144 sits right on the dashed high-score line (16)**, so it reads like a
   struck-out "15". Raise it one level (`lvl: 1`) or place it beside the bar. Not needed if fix 1 drops 144.

8. **NICE: traps L4–L5, the C card is cramped.** The red "+1" / "16" chip touches the 12 and 24 chips, and the red strike
   on 16 runs into the 12 chip. Widen that slot (`slot()` → add 20 px on each side of index 5). The "← 12 came first"
   label floats at x ≈ 1470, far from its row. Move it to x ≈ 680, y ≈ 640, right after "12 → 6 factors".

9. **NICE: the thumb's axis says "1 … 60" but draws only the bars for 1–24**, so the tall last bar (24) sits above "60".
   Either draw all 60 bars (narrower) or label the end "…" with no number.

## Fixed
1. done: variant-answer L2/L3 reworded (up to 119 nobody beats 12, 108 added as amber bar + tag; 120 record, nothing up to 179 beats it, 168 ties); 144 bar/tag/axis dropped; "up to 179" grey tag; title label "up to 119: only ties"; verify.py asserts d(108) == 12 (passes); chapters re-copied.
2. done: "only 8" chip now starts after the 8 chips (leave out + 24 frames) and ends L1 + 20.
3. done: new intro line; hooks.txt row updated.
4. done: recap sign-off "Happy record hunting!" (line and SignOff).
5. done for sol1-climb (48 has five pairs, chips 1x48 ... 6x8); variant "eight pairs/nine pairs" skipped (optional, adds length).
6. partly done: 40/42 and 54/56 and 16/20/23 spread with dx; the lower-row idea skipped (it collides with the two-line caption and the logo).
7. done: 144 tag removed with fix 1.
8. done: C card slot widened by 20 px each side of the 16 chip; "12 came first" moved to x 680.
9. done: thumb axis end label is "..." with no number.
