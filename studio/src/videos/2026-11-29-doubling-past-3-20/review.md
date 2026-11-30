# Review: 2026-11-29-doubling-past-3-20 (5:44)

Verdict: **FIXES: 4 MUST + 4 NICE**. The math is correct. I re-solved it blind: 3²⁰ = 3,486,784,401, 2³¹ = 2,147,483,648 and 2³² = 4,294,967,296, so n = 32 (C). For the variant, 5⁹ = 1,953,125, 2²⁰ = 1,048,576 and 2²¹ = 2,097,152, so n = 21. `verify.py` passes. Each step of the near-twin argument holds. 243/256 > 15/16, and four copies lose less than 4/16 (Bernoulli), so 3²⁰ > ¾·2³². Each trap story is true as spoken. 31 is the largest n with 2ⁿ < 3²⁰; 9¹⁰ = 3²⁰ and 8¹⁰ = 2³⁰; 4²⁰ = 2⁴⁰; 2³³ > 3²⁰. No answer leaks before the pauses. Nothing shows 32, a ✓ on C, 243/256 or an ordering of 3²⁰ against a power of 2 before sol1-two L6. Nothing shows 21, 125/128 or 2²¹ before variant-answer. The pre-pause screens have no size picture. Choices are up at 7.4 s and the intro runs 7.8 s. Every chapter is at least 10 s. The hook is distinct from the others in hooks.txt. The title is 43 chars and shares no key word with the thumb hook. The thumb reads at phone size and shows no answer. The pinned comment is present, and no caption runs past 2 lines.

## Fix list

1. **MUST: chapter titles contain a caret ("5^9")**, in the `meta.json` description at `4:14 Your turn: beat 5^9` and `4:35 Beat 5^9: the answer`. The same text shows **on screen** in the chapter pill (top-left) for the whole variant, try2 and variant-answer scenes ("Your turn: beat 5^9", "Beat 5^9: the answer"). YouTube chapters are plain text, and a caret reads as code to a kid.
   Fix it at the source. In `narration.json`, set scene `variant` `"chapter": "Your turn: beat 5⁹"` and scene `variant-answer` `"chapter": "Beat 5⁹: the answer"`. You could also spell it out: "Your turn: beat five to the ninth" / "Beat five to the ninth: the answer"; both fit the pill. Then re-run `tts.py 2026-11-29-doubling-past-3-20`, which reuses the cached WAVs and rewrites `timeline.json` + `script.md`. Paste the reworded lines into the `meta.json` description: `4:14 Your turn: beat 5⁹` and `4:35 Beat 5⁹: the answer`. The line "Then try the 5^9 version yourself!" can become "Then try the 5⁹ version yourself!" too (NICE; that line is not a chapter).

2. **MUST: sol1-two L1, "1024" appears 1.8 s before it is spoken.** The chip `2^{10} = 1024` pops at "ten doublings" (word frame 24), but "one thousand twenty-four" starts at frame 78.
   Fix: in `Two`, render rung k = 0 as `2^{10}` (w 200, like the others) at `ts[0]`. Add a second piece, `= 1024` (white KaTeX in a violet LChip, or plain violet KaTeX 60 px), at x = RX + 210, y = RT[0], start = `wf(scene, 0, 'make one', 1)`. Or keep one chip and start it at `wf(scene, 0, 'make one', 1)`, so the 2¹⁰ chip appears with the number.

3. **MUST: variant-answer L5, "< 3/16" reads as a run-on of the tag beside it.** `RTag` "8 = 1/16 of 128" (right edge x = 1168, y = 500) and `Eq` `< \dfrac{3}{16}` (x = 1250, y = 490) sit on the same baseline. The frame reads "8 = 1/16 of 128 < 3/16", which is false and confusing. The "<3/16" also floats away from the loss pile it describes (pile bar at x 1050–1818, y 680).
   Fix: put the inequality next to the pile, as sol2 L9 does. Shrink the pile bar to `w={600}` (x 1050→1650) and scale its slivers and quarter tick with it: `w2 = 600*3/128 ≈ 14`, `x2 = 1050 + 14*i`, tick at `1050 + 600*3/16 - 3 = 1160`. Move the Eq to `x={1680} y={630}`, which puts the fraction's middle at about y 700, beside the pile.

4. **MUST: variant-answer L1, the "near twins again!" label collides.** The label (x = 800 centred, y = 264, 56 px) touches the bottom-left corner of the `2^7 = 128` chip, and its baseline sits on top of the 125 row (Y1 = 330). In the L1–L3 stills it overlaps the chip edge.
   Fix: chips to `y={150}` (bottom ≈ 240). Add the amber bracket used in sol2 L2 (path `M 420 246 V 266 H 1180 V 246`), with the label under it at `y={274} size={52}`. Then move the rows down: `Y1 = 380`, `Y2 = 580`, `<` at `y={480}`, and `5^9 < 2^21` at `y={720}`. The bottom stays at about 820, under 860.

5. **NICE: variant-answer L5→L6 kid jump.** L5 ends with "three copies lose less than three sixteenths", and L6 jumps to "more than half". Nobody says what is left (more than 13/16) or why that beats ½. sol2 did make this step ("more than three quarters").
   Rewording L6 needs one re-voiced line: "So five to the ninth is more than thirteen sixteenths of two to the twenty-first. That's more than half, so two to the twentieth falls short." Add caption `"So 5⁹ is more than 13/16 of 2²¹. That's more than half, so 2²⁰ falls short."` and put `> \dfrac{13}{16} \times 2^{21}` before `> \dfrac{1}{2} \times 2^{21}` in the L6 row, timed to "thirteen sixteenths" and "more than half".

6. **NICE: sol2 L10, "↑ falls short" points at empty space.** Label centre x = 1440 puts the arrow at about x 1260, but `2^{31}` ends the row at about x 1110–1200. Move it to `x={1330}` so the arrow sits under 2³¹.

7. **NICE: sol1-two L4, the "↑ ×2" arrow between 2³¹ and 2³² sits exactly on the dashed 3½-billion line.** The label's background patch cuts the line at the very spot where the crossing should read, so the "we passed it" moment looks muddled. For that arrow (k = 4) only, drop the `background` / `padding`, or move the arrow labels to the left of the chips (`left: RX - 150`), so the dashed line runs unbroken between 2³¹ and 2³².

8. **NICE: sol1-three L4 shows "≈ 3½ billion" twice at once**, in the row `59,049 × 59,049 ≈ 3½ billion` (y 185) and in the label beside the 3²⁰ chip (y 278). To cut the repeat, end the row at `L4 + 45` once the chip label lands, or drop the row's `≈ 3½ billion` part and keep `59{,}049 \times 59{,}049` → arrow to the chip.

Checked and fine: nothing is below 48 px, nothing sits below y ≈ 860 except captions, there are no 3-line captions, colour coding is consistent (powers of 3/5 teal, powers of 2 violet), and both answer lines are short with the chime at line end. The choice row turns C green only on "Thirty-two!". The trap cards are red and each wrong choice has its "what you'd get if" story. The description has "(Level 5 of 5)", the skill-check link and query words ("comparing powers", "smallest n with 2^n > 3^20"). Duration 5:44 ≤ 7:00.

## Fixed
1. done: chapters now "Your turn: beat 5⁹" / "Beat 5⁹: the answer" (narration.json + meta.json description; "Then try the 5⁹ version" too). Recap chapter now 5:28.
2. done: sol1-two L1 chip is `2^10` at "ten doublings"; a separate `1024` chip pops at "one thousand".
3. done: variant-answer L5 pile bar shrunk to w=600 (slivers, tick scaled), `< 3/16` moved beside it (x 1670, y 630).
4. done: variant-answer L1 chips y=150, amber bracket + label at y 274 / 52 px, rows to Y1 380 / Y2 580, `<` y 480, final eq y 720.
5. done: L6 reworded ("more than thirteen sixteenths ... That is more than half, so two to the twentieth falls short"), caption + row `5^9 > 13/16 x 2^21 > 1/2 x 2^21 = 2^20` timed by words.json; falls-short arrow moved to x 1280.
6. done: sol2 L10 "falls short" label to x 1330.
7. done: sol1-two k=4 "x2" arrow no longer has a background patch, moved right of the chip and just below the dashed line.
8. done: sol1-three L4 row `59,049 x 59,049 ≈ 3½ billion` ends 45 frames after the chip label lands.
