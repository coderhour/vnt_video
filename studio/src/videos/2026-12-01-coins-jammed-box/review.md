# Review: 2026-12-01-coins-jammed-box

Verdict: **FIXES 4 MUST + 5 NICE**. The math is correct.

## Checks passed
- **Math.** Solved blind: (18−2r)² + (16−2r)² = (2r)² gives r² − 34r + 145 = 0, so r = 5 (29 doesn't fit). Choice B is right.
  The variant gives r² − 86r + 949 = 0, so r = 13. verify.py passes.
  The half-turn argument (the touching point is the box centre) is valid. Every row on screen is a true equation.
  All four trap stories are true as spoken: r = 4 leaves the coins apart (164 > 64), r = 6 overlaps them (52 < 144),
  r = 8 puts the centres 2 apart, and r = 9 needs a coin 18 tall.
- **No answer leak.** The off-scale figure A measures r ≈ 5.7 against the 18 and ≈ 4.4 against the 16, so neither lands
  on 5. No ✓, 5, 3-4-5 or triangle shows before sol1-triangle L9. The variant shows no 13 before variant-answer L4.
  "= 9" and "up = 3" land on their words. I checked frames 3503 and 3871 because the 90 % stills come before those words.
- **Packaging.** The intro is 7.3 s, and the question card with the A–E choice row is up at 7.3 s.
  The title is 58 characters, starts with the hook, ends "| AMC 8 Geometry" and has no answer.
  The chapters match timeline.json and each lasts at least 18 s. "(Level 5 of 5)" and pinned_comment are present.
  The video runs 5:08.

## Fixes

1. **MUST: Thumb hook duplicates another video.**
   - Where: `Composition.tsx` `Thumb` (line ~796), and the thumb column of this video's hooks.txt row.
   - Problem: "Corner to Corner?" is exactly the thumb hook of `2026-11-29-grid-whole-diagonals` (hooks.txt row 66).
   - Fix: change the hook to `lines={['Wedged', <span key="u" style={{ color: RED }}>Tight?</span>]}`, and update the hooks.txt row to "Wedged Tight?".
     It shares no word with the title and doesn't give the answer.

2. **MUST: The sign-off is untrue as spoken.**
   - Where: recap L3.
   - Problem: "the corners of a jar lid" doesn't work, because a jar lid is round and has no corners.
   - Fix: change the line to "Push two coins into opposite corners of a shoebox lid, and see where they meet. Stay sharp!" Re-voice it and update the hooks.txt sign-off column.

3. **MUST: The kid jump at "try three and four" has no reason.**
   - Where: sol1-triangle L7.
   - Problem: the line never says why 3 and 4 are the pair to try.
   - Fix: change the line to "So the two short sides differ by one. Try the classic right-triangle pair, three and four: across is four, up is three."
     Don't say "three-four-five", which would leak the answer.
   - Captions: "So the two short sides differ by 1. Try the classic right-triangle pair, 3 and 4: across is 4, up is 3." Check that it stays at 2 lines, and split the line in two if it wraps.
   - Keep the `sq(scene, 6, 'three four', …)` / `wf('across is four')` / `wf('up is three')` cues working after the change.
   - Optional: show the panel label as "try 3 and 4" with one colour.

4. **MUST: Leg labels are cut by coin outlines and legs.**
   Five leg labels have the same problem:
   - sol1-triangle: "8 − r" (x 650, y 515) sits inside coin 2's outline, and the outline runs through it. "9 − r" (x 545, y 625) is crossed by coin 1's outline near x ≈ 577.
   - sol2: "2r" / "10" (x 500, y 420) sit on coin 1's outline and the C1C2 segment. "18 − 2r" (x 570, y 612) is crossed by coin 1's outline.
   - variant-answer: "25 − r" (x 468, y 592) is crossed by the vertical up leg at x = 540. "18 − r" (x 668, y 510) is crossed by coin 2's outline.

   Fixes:
   - (a) Give every on-figure leg or value label (`Fl` with tex / number on FigB / the variant figure) a backing: a white rounded pill with 85 % opacity and 4–6 px padding.
   - (b) Move these labels:
     - sol2 "2r" and "10" to x 470, y 360. That puts them in the gap between the coins, above-left of the segment: about 177 px from C1 and 190 px from C2.
     - variant-answer "25 − r" to x 395, y 592, so it ends before x = 540.
   - After the change, check every scene's 90 % still again.

5. **NICE: Trap A doesn't say why it compares with 8².**
   - Where: traps L2.
   - Problem: the kid isn't told that 8 is the two radii.
   - Fix: change the line to "Test it: across ten, up eight. That's one hundred sixty-four, far more than two radii squared, sixty-four. The coins don't touch!"
     The caption must stay at 2 lines; drop "Test it:" if it wraps.

6. **NICE: The trap E sketch shows an impossible coin.**
   - Where: traps L7.
   - Problem: the r = 9 coin is drawn clipped flat at the box top, which no coin can be.
   - Fix: at L7, draw the full circle with the overflow cap in neutral gold. Turn the cap red only at L8, together with "18 > 16".

7. **NICE: KaTeX plus spacing is broken.**
   - Where: sol1-triangle L10, sol2 L3 and trap rows.
   - Problem: EqSplit parts that start with "+" render as a unary plus ("3² +4²", "64 +36", "9 +16", "6² +4²", "10² +8²").
   - Fix: start each such part with `{}`, for example ``T`{}+ 4^2` ``, ``T`{}+ 36` ``, ``T`{}+ 16` ``.

8. **NICE: The "try 3 and 4" row is two-coloured.**
   - Where: sol1-triangle and variant-answer.
   - Problem: "try 3" is black and "and 4" is violet (and likewise "try 5 / and 12") because of `lastColor`, so it reads as if 4 is special.
   - Fix: drop `lastColor={VIO}` on those two EqSplits.

9. **NICE: The trap C sketch shows the overlap early.**
   - Where: traps L3.
   - Problem: the overlapping coins appear at L3, but "overlap" is only said at L4.
   - Fix: at L3, show only the row and the "across 6, up 4" text, and fade the sketch in at L4 with the red lens.

## Fixed
1. Thumb hook: done ("Wedged Tight?", hooks.txt row updated).
2. Sign-off: done (shoebox lid, re-voiced, hooks.txt updated).
3. Kid jump at 3 and 4: done (classic right-triangle pair; cues re-keyed after "pair"; panel label kept, one colour).
4. Leg labels: done (all Fl labels get an 85% white pill; sol2 2r/10 moved to 470,360; variant 25-r to 395,592).
5. Trap A: done ("two radii squared, sixty-four"; dropped "Test it:" because the TTS check heard "tested"; row now (2r)^2 = 8^2 = 64).
6. Trap E coin: done (full circle, red cap fades in at "eighteen").
7. KaTeX plus: done ({}+ prefix on 5 parts).
8. Two-colour try row: done (lastColor removed on both).
9. Trap C sketch: done (box only at L3, coins and lens fade in at L4).
Also: chapter times in meta.json description updated (0:58, 2:28, 2:59, 3:59, 4:19, 4:51); "16" labels nudged off the card border.
