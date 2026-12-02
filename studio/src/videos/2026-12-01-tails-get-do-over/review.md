# Review: 2026-12-01-tails-get-do-over

Verdict: **FIXES 1 MUST + 6 NICE**. The math is correct.

## Checked and passing
- **Math:** Re-solved without looking at the solution. Each coin ends heads with chance 1/2 + 1/4 = 3/4 and tails with 1/4. Then C(4,2)·(3/4)²·(1/4)² = 6·9/256 = 54/256 = 27/128 (A). `verify.py` passes.
  - Variant: 3·(3/4)(1/16) = 9/64.
  - Every trap story holds as spoken:
    - B: (3/4)⁴ = 81/256 is all four heads.
    - C: without the do-over, 6/16 = 3/8.
    - D: 4·27/256 = 27/64 is exactly three heads.
    - E: 3/4·3/4 = 9/16, which skips the tails factors and the 6.
- **Leaks:** None found.
  - Before the pause, no probabilities appear except the chips. The first 3/4 shows at sol1-one-coin L3, and 9/256 at sol1-pattern L4.
  - The 6 patterns, 54/256 and 27/128 appear only in sol1-which, with 27/128 first at L6.
  - The variant's 3/64 and 9/64 appear only after try2.
  - There is no figure with lengths, so no off-scale check applies.
- **Packaging:**
  - Intro is 7.3 s. The question card and the A–E chips are up at 7.3 s.
  - Total length is 5:23.
  - Chapters match the description (0:00 / 1:03 / 2:35 / 3:29 / 4:19 / 4:41 / 5:07), and each is at least 10 s.
  - Title is 57 chars, starts with the hook, ends "| AMC 8 Probability" and has no answer.
  - Thumb "Second Chance?" shares no word with the title, has no numbers and reads at phone size.
  - Description has "(Level 5 of 5)". The pinned comment is present. The hook does not leak and is not used by any other video in hooks.txt.

## Fix list

1. **MUST: sol1-which L6, the choice row goes below the stage line.**
   - Problem: `ChoiceRow x={300} y={770}` (Composition.tsx l.431) has 48 px chips about 134 px tall, so its bottom edge is at y ≈ 904. The stage must stay above y ≈ 860, and the row sits right on the caption box.
   - Fix: change it to `y={700}`. Then end the six green `9/256` chips at L6 so they don't sit under the row: in the grid map, `<Chip … start={nine + k * 4} end={at(scene, 5)} …>9/256</Chip>`.
   - Result: the lower grid labels ("2 & 3" etc.) end near y ≈ 650, so the row at 700–834 is clear. The big 27/128 (x ≥ 1420) does not overlap the row (x 300–1100).

2. **NICE: sol1-one-coin L3, the "1/4" path tag floats in the wrong place.**
   - Problem: the tag (`TexTag x={1100} y={310}`, l.347) sits above the lower H leaf, right next to the top H's "✓ done" pill. It reads as a label for the top branch.
   - Fix: move it to the right of the lower H leaf, `x={1190} y={410}`, between the leaf (x 1100) and the equation (x ≥ 1300).

3. **NICE: traps D (L6), "= 27/64" barely shows and 27/256 has no source shown.**
   - Problem: the `= \dfrac{27}{64}` row starts at "fifty-six" + 14 and ends at L7, so it is visible for only about 0.8 s. The kid also never sees where 27/256 comes from.
   - Fix, part 1: under the four coins (y ≈ 450, size 56), add TexTags `3/4, 3/4, 3/4, 1/4` at `wf(scene, 5, 'each')`.
   - Fix, part 2: move the "4 ways to pick the tails coin" label to the right of the row (`x={1150} y={580}`, left-aligned).
   - Fix, part 3: start the `= 27/64` row at `wf(scene, 5, 'each') + 20`. The value 27/64 was already said in L5, so showing it early is fine.

4. **NICE: traps C (L3), the "16" in 6/16 has no source shown.**
   - Fix: add `<Label x={960} y={640} size={48} color={MET} start={wf(scene, 2, 'sixteen')} end={L4}>2×2×2×2 = 16 ways 4 coins land</Label>`.
   - It stays clear of the row (y 540) and "the do-over matters" (y 740).

5. **NICE: sol1-which L5, the two "÷ 2" chips touch each other and don't line up with the fraction.**
   - Problem: the chips at y 365 and 440 overlap. The numerator 54 sits near y 380 and the denominator 256 near y 476.
   - Fix: top chip `y={345}`, bottom chip `y={470}`, so one sits beside 54 and the other beside 256.

6. **NICE: Recap L1 card shows "3/4" but the voice doesn't say it.**
   - Fix: drop ": 3/4" from step card 1 (the text becomes "One coin: its chance after the do-over"). This is a visual change only, with no re-voice.
   - Related: sol2 L6 shows `54/256 = 27/128` while the voice says only "Same answer!". That is acceptable as it stands.

7. **NICE: the sign-off repeats another video's.**
   - Problem: "Happy flipping!" is also 2026-11-29-no-three-heads's sign-off, and the variety rule asks for different closers.
   - Fix: change recap L3 to "Next time you get a second chance, count your stories. Enjoy the do-over!", set the `SignOff` text to "Count your stories. Enjoy the do-over!", re-voice that one line, and update the hooks.txt row.

## Fixed
1. done: ChoiceRow y=700, 9/256 chips end at L6.
2. done: 1/4 tag moved to x=1190 y=410.
3. done: 3/4,3/4,3/4,1/4 tags under the coins; label moved below the tags, 27/64 row starts at 'each' + 20 and sits beside the 4x27/256 row (layout adjusted after stills).
4. done: "2×2×2×2 = 16 ways" label (shortened and placed right of the row so it clears 3/8).
5. done: ÷2 chips at y 345 / 470.
6. done: dropped ": 3/4" from recap step 1.
7. done: sign-off now "Next time you get a second chance, count all the stories. Enjoy the do-over!" (first take "stories" was heard as "stars"), SignOff text updated, hooks.txt row updated; chapter times unchanged.
