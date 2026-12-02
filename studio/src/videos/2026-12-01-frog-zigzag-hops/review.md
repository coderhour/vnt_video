# Review: 2026-12-01-frog-zigzag-hops

**Math: OK.** Re-solved blind: after jump 2k the frog is at −k, and after jump 2k+1 it is at k+1 > 0. Below −10 means k = 11…20,
so jumps 22, 24, …, 40: **10** (B). Variant: odd jump n lands on (n+1)/2, and > 7 means n = 15, 17, …, 49: **18**. `verify.py`
passes ("answer 10 (choice B) variant 18"). Every trap story is true as spoken (C 11 counts jump 20; E 20 counts every even jump;
D 19 counts jumps 22–40 including odd ones; A 9 = (40−22)/2, the fencepost slip). Sol 2's "each spot hit exactly once" is true
(odd jumps land on 1…20, even jumps on −1…−20). There's no answer leak before either pause: no dots in the band, the variant band is
empty, the sol1-count L5 counter reads "…?" and the variant L5 row reads "25 − 7 = ?". The number line is a plain count, so no
off-scale ruler issue.
Packaging: the question card and choices are on screen from frame 0. Title is 56 chars, hook first, ends "| AMC 8 Patterns", no answer.
The thumb hook "Right, Left, Right…" shares no word with the title, reads at phone size, and shows no answer. The description has
"(Level 5 of 5)", and its chapters match timeline.json (all ≥ 10 s). The pinned comment is there. Duration is 5:25. The hook is
distinct in hooks.txt, and "Pip" is unique in the batch.

## Fixes

1. **MUST: sol2 L5, KaTeX rows overlap the band label.** `20 spots left of 0` (EqSplit x=100 y=210) and `20 − 10 = 10`
   (x=100 y=300) are drawn right on top of the red "less than −10" band label (≈ x 300–540, y ≈ 300). Move both rows to the
   empty right side: `x={1150} y={170}` and `x={1150} y={260}`. Move the "10 again!" Chip to `x={1150} y={350}` (it sits under the
   rows, above the axis at y 600). Also write the first row as Nunito (`W('20 spots left of 0')`) instead of KaTeX `\text{}`.
   The serif text clashes with every other label.

2. **MUST: "1 2 3" labels read as "123"** in sol2 L2–L6 (Line B, 38 px/unit) and in variant-answer L2–L6 (Line C, 30 px/unit).
   All three use `row: 1` at 48 px, so they run together into one number. Stagger them as `first3` already does: in sol2's `labs`,
   use `{v:1,row:1}, {v:2,row:2}, {v:3,row:1}`. In variant-answer's `labs`, use the same (`row` 1/2/1). The 8 label stays at row 1.
   Nothing else is at x(2) row 2 in either scene, since −2 sits at x(−2).

3. **MUST: variant-answer L4–L5, "25 minus 7" has no "where from".** Two scenes earlier the fencepost trap taught "add one more",
   and now we subtract with no +1 and no reason given. A kid will be confused about which rule applies. Make it mirror sol 2's
   "20 spots, take away 10" reasoning. Replace L5 "Twenty-five minus seven gives" with:
   "Spots one to twenty-five, take away the seven up to seven. Twenty-five minus seven gives". This is 15 words and stays a
   2-line caption. On screen, add a grey row above the equation, `1 to 25, minus 1 to 7` (Nunito, 56 px, at y 560). The
   `25 − 7 = ?` row stays as it is. Re-run tts `--check` and refresh the meta chapter times (recap shifts).

4. **MUST: question L4–L5, the −1 spot label falls under the caption.** A_Q has y = 760, so a `row: 1` label sits at y ≈ 878, past
   the 860 line. The 2-line L5 caption hides it (only a purple sliver shows). In `cfgA`, change `y: 640 + 120 * k` to
   `y: 640 + 80 * k` (A_Q y = 720, so the label lands at ≈ 838). Check that the "less than −10" band label still clears the choice row.

5. **MUST: intro is 8.7 s (262 frames), over the 8 s limit**, and the hook's question has no number of jumps. "How many land
   below −10?" has no finite answer without "forty". New line: "Pip makes forty zigzag hops, each one longer. Guess: how many
   land below minus ten?" Set the intro `hold` to 0. Update the `wf(scene, 0, 'zigzags')` cue in `Intro` to `'zigzag'`. The new
   line has no "zigzags", so `wf` would throw. Check that the spoken length stays ≤ 7.7 s (it's the same word count as now). If it
   runs over, drop "each one longer".

6. **NICE: variant-answer L3–L6, the "13" and "15" jump labels stack on the red dashed line.** "13" sits on the dashed line and
   "15" sits above it, and both read as tick labels for 7. Replace them with two Labels at `y = c.y - 92`: "jump 13" right-aligned
   ending at `X(c,7) - 14` and "jump 15" left-aligned starting at `X(c,8) + 14`. This clears the "✗ not greater" chip (x ≈ 560–930)
   and "jump 49 → 25" (x ≥ 1410).

7. **NICE: variant-answer L1, the "0" label is dimmed with the left half.** It renders as a broken ")". Keep the 0 label at full
   opacity (dim only the axis and ticks left of x(0) − 20).

8. **NICE: sol1-pairs L1–L4, no "0" label** (`zeroLabel={false}` on the A_T Fig), but L3 says "past zero" and the rule card
   talks about positives. Set `zeroLabel` back to true. The table doesn't reach y 760.

9. **NICE: traps L1, the "jump 20" label** (`Label x={X(c,-10)} y={c.y-108}`) is centered on the red dashed line, which
   strikes through it. Move it to `x={X(c,-10) + 90}`.

10. **NICE: traps E card, the struck "20 even jumps" row touches the card's top border** (3 rows in a 2-row card). Start the E
    card's rows 12 px lower, or drop the struck row to 52 px.

11. **NICE: traps D card text "jumps 22 to 40 : 19 jumps"** has a stray space before the colon. Change `': 19 jumps'` to `'= 19 jumps'`
    (or tighten the EqSplit gap).

12. **NICE: variant-answer L1 wording.** "This time the even jumps all land on negative numbers" suggests that something changed.
    Use "Remember, the even jumps all land on negative numbers, so only odd jumps can work." (TTS reword, same meaning.)

13. **NICE: traps L2 doesn't name the choice.** Every other trap line says "Choice C, eleven" or "Nineteen?". Use "Choice E,
    twenty, counts every even jump. But the first ten even jumps only reach minus one to minus ten."

14. **NICE: thumb.** The wall has no "−10", so the figure doesn't tie to the title's promise, and the five arcs bunch up as a
    rainbow at the far right. Add a red "−10" under the dashed wall (≥ 64 px), and spread the arcs (larger ppu, or centre 0
    at x ≈ 1000).

## Fixed
1. done: sol2 L5 rows moved to x 1150 (y 230/320, chip 410; y shifted down to clear the "Every landing spot" header), first row now Nunito.
2. done: "1 2 3" labels staggered (rows 1/2/1) in sol2 and variant-answer.
3. done: variant-answer L5 reworded ("Spots one to twenty-five, take away the seven up to seven. Twenty-five minus seven gives"), grey "1 to 25, minus 1 to 7" row added below the equation (y 300; y 560 would sit on the axis); cues use the second occurrence of 25 / 7.
4. done: cfgA y step 80 (A_Q y 720); -1 label clears the caption.
5. done: intro now "Pip makes forty zigzag hops. Guess: ..." (dropped "each one longer" since it ran 8.0 s); hold 0, 203 frames (6.8 s); cues rebased (card/choices fade in at 160); cue 'zigzag'.
6. done: "jump 13" / "jump 15" labels placed either side of the dashed line at y-92.
7. done: "0" label no longer dimmed in variant-answer L1.
8. done: zeroLabel back on in sol1-pairs; first step arrow shifted left so it doesn't strike through the 0.
9. done: "jump 20" label moved +150 px off the dashed line.
10. done: E card rows lowered/shrunk (struck row 56 px).
11. done: "= 19 jumps".
12. done: "Remember, the even jumps all land on negative numbers, ..."
13. done: "Choice E, twenty, counts every even jump. ..."
14. done: thumb has red -10 (84 px) under the wall; arcs spread (ppu 36, cx 480).
