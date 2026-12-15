# Review: 2026-12-14-sevens-in-factorial (Opus, independent)

Math: re-solved blind. The third 7 arrives at 21 and the fourth at 28, so n = 21…27, which is **7** values (B). Variant: the fourth 5 arrives at 20 and 25 adds two, so n = 20…24, which is **5**.
`verify.py` passes. Every trap story is true as spoken (C 8 = include 28; A 6 = stop at 26 / 27 − 21 without + 1; D/E = smallest/biggest n).
No answer leaks: nothing before try1 shows tiles, the 21–27 band or a 7-count, the ✓ on B comes with "Seven!", the variant pause card has no band or choices, and "5" first appears on variant-answer L5.
Packaging is OK: intro 7.7 s; card + choices up by about 8.3 s; title 52 chars; "Lucy" and the hook are unique in hooks.txt; the thumb has no answer and reads at phone size; the chapters are all ≥ 10 s; the description has "(Level 5 of 5)"; pinned_comment is present; the length is 5:08.

## Fixes

1. **MUST — sol1-count L1–L4, choice row overlaps the jar.** `<ChoiceRow x={590} y={650} size={56} …>` runs to x ≈ 1500. The jar's left edge is x ≈ 1470, so "E 27" sits about 25 px on top of the slot outlines (visible on the reveal frame "B 7 ✓").
   Fix: `<ChoiceRow x={570} y={650} size={52} greenAt={L3} />`. That makes the row about 845 px wide, so it ends at about x 1415. Do not go below 52.
2. **MUST — sol2 L1–L4, the on-screen rule is false as written.** The row says `sevens in n! = ⌊n/7⌋ + ⌊n/49⌋`, and that equality fails for n ≥ 343, where you also need ⌊n/343⌋ (rules must be exactly true).
   Fix, screen only: append a part `+ \cdots` after the `⌊n/49⌋` part in the first EqSplit, on the same cue `g(2, 'add')`. The voice "add n over forty-nine, rounded down, too" can stay. If you re-voice anyway, use "…too, and so on for bigger powers."
3. **NICE — sol1-hold L5.** The jar still shows "sevens: 4" with the red coin while the line says "Three different multiples of 7 did the job". The brief also asked for lines linking the coins back to tiles 7/14/21, and those lines are missing.
   Fix: draw thin green lines from each loose coin (7, 14, 21) to its ringed tile. Optionally dim the red slot-4 coin to 0.4 during this line.
4. **NICE — try1 pause card.** The question wraps to 3 lines, with "7⁴?" alone on the last line. Fix: widen the card to end at x ≈ 1380 (the countdown ring starts at about 1420), or set the card's font to 50 so the question fits on 2 lines.
5. **NICE — variant-answer L6.** The sevens row has a "7 values" tag, but the fives row has no matching tag, so the comparison is one-sided. Fix: add a Label "5 values" in secondary purple at x 410, y ≈ 765 (the same column as "7 values"), cued on "seven" of L6 or at line start. 5 was already revealed on L5, so this is safe.
6. **NICE — near-twin wording.** variant-answer L3 "It brings TWO fives at once" repeats the line in 2026-11-29-skipped-zero-counts ("it brings TWO fives at once"). Visuals are distinct (tiles + jar; no count board, number line or step graph).
   Fix, if re-voicing: "Then twenty-five is five times five: a double five. The count leaps from four to six."
7. **NICE — caption breaks.** sol1-grow L2 breaks as "…no 7 in them. 7! / picks up…", so the "7!" at the end of a line reads as an exclamation. asked L2 breaks as "…no fourth / 7.".
   Fix: put a non-breaking space between "7!" and "picks" and between "fourth" and "7" in the `captions` map, so the words wrap together.

## Fixed
1. done: sol1-count ChoiceRow x=570 size=52 (ends before the jar).
2. done: `+ \cdots` appended on the g(2,'add') cue; voice unchanged.
3. done: thin green lines from loose coins 7/14/21 to the ringed tiles (red coin not dimmed).
4. done: try1 QCard widened to 1330 (question on 2 lines).
5. done: "5 values" label (violet) added at x 820, y 420 on the "seven" cue of L6.
6. skipped: re-voice optional (visuals distinct); no narration change.
7. done: non-breaking spaces in captions ("7! picks", "fourth 7").
