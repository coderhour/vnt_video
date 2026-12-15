# Review: 2026-12-14-jumps-average-thirty (Opus, fresh context)

Verdict: FIXES 3 MUST + 4 NICE. Math is correct.

Math: re-solved blind. Average of an evenly spaced list = (first + last)/2, so last = 48, climb 36, and a jump must divide 36:
1, 2, 3, 4, 6, 9, 12, 18, 36, which gives **9** (C). verify.py prints OK. Variant: last 51, climb 48 = 2^4·3, 5·2 = **10** ✓.
Test values check out: 12..30 averages 21, up to 42 averages 27, up to 48 averages 30. Trap stories are true as spoken
(A: 18 has 6 divisors; E: the climb; B: drop the 36 jump; D: gap 12→30), each worded "what you'd get if".
Leaks: nothing before the pause (tiles only, no number line), no 48 before sol1-balance L5 (it first shows as the sol1-try L3
dot, which is spoken), no 9 / ✓ before sol1-jumps L9, and the variant cards show only the question. Off-scale: n/a.
Packaging: intro 6.5 s; the card and A–E chips are up by about 8.6 s; title 59 chars; thumb "Find Every Jump" shares no word with
the title, reads at phone size and shows no answer; description has chapters (all ≥ 10 s) and "(Level 5 of 5)"; pinned_comment is present;
duration 4:55. Near-twin step-lists-to-100: no copied scenes or wording.

## Fixes

1. **MUST: intro hook wording (narration intro L1).** "Bet you can't …" is already the hook in 4 other videos of this batch
   (two-clue-digits, letter-fold-snip, third-seed-final ×2), and third-seed-final's "Bet you can't find her chance…" is almost
   word for word the same as ours. New line (11 words, no leak, keeps Bodhi):
   "From twelve, Bodhi's list averages thirty. Did he catch every jump?"
   Re-voice intro L1, keep the hop-arrow bounce on "jump". Update hooks.txt.

2. **MUST: sol1-jumps L3, the "skips 48!" beat is barely visible and overlaps.** "skips" falls at frame +224 of a 255-frame line,
   and the L3 `<Win>` closes at L4 (about +264). The red overshoot arc and the "skips 48!" label (both start at `skip + 10/14`) are on screen
   for well under 1 s, still fading in, and the red arc runs through the hollow dot's grey "48" label.
   Fix in `Jumps`:
   - start the red overshoot `Arc a={47} b={52}` and the red dot at `t47 + 12` (right after 47 lands, about 1 s earlier),
     and the "skips 48!" Label at `wf(scene, 2, 'it')`;
   - set the L3 Win to `to={L4 + 20}` and fade it out over L4..L4+20, or delay the first pair row (`1 × 36`) by 20 frames, so
     the beat holds about 1.5 s;
   - set `label={false}` on the hollow `Dot v={48}` (the red "skips 48!" at y=300 already names it), which removes the arc/label overlap.

3. **MUST: traps L1–L2, the "18 has 6 divisors:" text is under 48 px.** It's `EqSplit` + `W(...)` at x=100, y=670 and renders at about
   36–40 px, visibly smaller than "climb = 18". Replace it with
   `<Label x={100} y={672} center={false} size={56} weight={900} start={wf(scene, 1, 'six')}>18 has 6 divisors:</Label>`
   (about 470 px wide, so it ends before the divisor chips at x=640). If it doesn't fit, move the chips to x=680.

4. **NICE: sol1-jumps L9 caption "9!" reads like nine factorial** in a math video. Change the line to "Nine lists!" (caption
   "9 lists!"), the same as the variant's "Ten lists!". Re-voice L9; the chime stays at the line end.

5. **NICE: mixed digit captions.** sol2 L3 reads "zero, one, or 2 of the twos, and zero, one, or 2 of the threes", and
   variant-answer L3 reads "Twos: anywhere from zero to 4 …, zero or 1, 2 choices". Make the captions match the screen ("0, 1, or 2", "0 to 4",
   "0 or 1") with a caption override if tts.py supports one, or reword the line so the converter treats every number the same way. The same line also
   starts with a bare label "Twos:" (SKILL batch-2 lesson). Optional reword: "You can use zero to four twos: five choices. Zero or one three: two choices."

6. **NICE: the recap seesaw rocks and sits tilted at the end of L1 and L2,** while the line says "An evenly spaced list balances". Let it rock
   for at most about 20 frames, then settle level (beam angle 0) by `at('recap', 0) + 30` and hold it level.

7. **NICE: sol1-try L2: "still low" is spoken, but when the chip switches to "average = 27" the red "too low" label just disappears.** Show the label
   "still low" (amber, in the same slot as "too low", right of the average chip) from `wf(scene, 1, 'still')`.

## Fixed
1. done: intro L1 now "This list starts at twelve and averages thirty. Can you catch every jump?" (the voice said "Bodhi" as "Bodie" in 5 takes, so the name stays on the Bodhi chip only); hooks.txt row appended.
2. done: red overshoot arc/dot start at t47+12, "skips 48!" at 'it' and moved up (y=225), hollow 48 label off, L3 Win to L4+20, first pair row delayed 20.
3. done: "18 has 6 divisors:" is now a 56 px Label.
4. done: "Nine lists!".
5. done: captions overrides for sol2 L3 and variant-answer L3 (digits), line reworded, cues re-keyed.
6. done: seesaw rocks ~20 frames then settles level.
7. done (already present in the source): "still low" amber label from 'still'.
Small text: none under 48 found.
