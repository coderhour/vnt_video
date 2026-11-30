# Review: 2026-11-29-skipped-zero-counts (independent, SKILL §8)

Verdict: **FIXES 3 MUST + 3 NICE**. Math is correct.

## Checked and OK
- **Math**: re-solved blind. Z(n) jumps at 25, 50, 75, 100 (one skip each), 125 (28 → 31, skips 29 and 30), 150, 175, 200
  (47 → 49). Z(200) = 40 + 8 + 1 = 49 and Z(205) = 50, so the missing counts are 5, 11, 17, 23, 29, 30, 36, 42, 48, which is **9** (C).
  Solution 2 also gives 9: 51 − (1 + 205/5) = 9. The variant is right: Z(400) = 99, Z(405) = 100, 101 − 82 = **19**, and
  16 + 3 = 19. `verify.py` passes. Every trap story is true as spoken: 10 counts 0 as missing; 8 gives 125 one skip; 7 gives
  125 one skip and stops before 200; 11 counts 0 as missing and stops at 200!, so 50 looks missing. All four wrong choices are explained.
- **No leaks**: the board stays grey before the pause. The "?" pill becomes 9 on the word "nine", with the ✓ and chime at
  the end of the line. In the variant, "101 − 82 = ?" swaps to 19 only on line 4, and the 82, 81 and 101 values all come after the pause.
- **Packaging**: the intro runs 6.5 s, and the full question card and choices are up at about 6.8 s. The hook ("Sam counts…")
  is a real-world setup that matches none of the other hooks in hooks.txt and doesn't leak. The title is 59 chars, puts the hook first, ends
  "| AMC 8 Number Theory" and has no answer. The thumb "Missing From 0–50?" shares no key word with the title, reads at 320 px
  wide and shows no answer. The chapters (0:00, 0:53, 2:57, 3:46, 4:39, 5:01, 5:44) match the timeline, and each runs ≥ 10 s
  (the shortest is 22 s). "(Level 5 of 5)" and `pinned_comment` are present. Duration is 6:05, and `"mp4": "pending"` is correct.
- **Text size**: grepped Composition.tsx. Every QC `sz` (48/50), ChoiceRow / Chip / Label `size`, Tok, Box, board cell
  and number-line label is ≥ 48.
- **Builder deviations**: the traps scene uses one card with swapping contents instead of four cards. It reads well: the
  value chips stay in the header with the current one bright, and every wrong idea gets struck. try2 without the board is
  calm and has the question visible, so it's acceptable.

## Fixes

1. **MUST: sol2 line 5, spoken vs shown (reads as false arithmetic).** The voice and caption say "Zero plus forty-one new
   counts: forty-two numbers show up" ("0 plus 41 … 42"), while the screen shows `1 + 41 = 42`. A kid hears 0 + 41 = 42.
   Re-voice the line as: **"Add one for the count zero to the forty-one new ones: forty-two numbers show up."**
   (caption override: "Add 1 for the count 0 to the 41 new ones: 42 numbers show up."). Re-anchor in `Sol2`:
   `[T\`1 + 41 =\`, wf(scene, 4, 'add one')]`, `[T\`42\`, wf(scene, 4, 'forty two')]`, and the "(the 1 is for 0)" Label at
   `wf(scene, 4, 'count zero')`. The green sweep (`wf(scene, 4, 'forty two', 1)`) keeps working, because the new line still says "forty-two".

2. **MUST: question line 3, a 3-line caption.** The caption is 101 chars and wraps to 3 lines (checked in the still at the
   end of the line). SKILL says to split any such line. Split it into two narration lines:
   - "Look at the whole numbers from zero to fifty."
   - "How many are NOT the number of zeros at the end of any n factorial?"

   Then add the caption overrides ("…from 0 to 50."). In `Question`, move `m2` to `wf(scene, 2, 'zero to fifty')` and `m3`
   to `wf(scene, 3, 'not the number')`. The choice line becomes index 4: `pulses = [...].map((w) => wf(scene, 4, w))`.
   The `QC` card text stays as it is (it is the bank prompt). Update the pinned comment only if you change its wording (not needed).

3. **MUST: sol1-stop, the STOP flag collides with the 205! hop.** At frame 4650 (scene frame ≈ 610) the flag's red pole
   (left NX(50)−150+150 ≈ 1750, y 525–645) runs straight through the green "205!" hop label (x 1644–1824, y 553–610) and
   the 49 → 50 arc. Fix in `Stop`:
   - Drop the label on that hop: `{ a: 49, b: 50, at: wf(scene, 1, 'exactly fifty', 1) }`. The row "205! → 50" already says it.
   - Shorten the pole from `height: 120` to `height: 70`, so it ends at y ≈ 595, above the arc top (≈ 615).

4. **NICE: variant-answer line 1, where 80 + 16 + 3 comes from.** The voice gives "eighty plus sixteen plus three" with
   no reason. Solution 1 taught this as multiples of 5, 25 and 125, but here it goes by fast. Add a muted label right of the
   row: `<Label x={980} y={252} start={w(0, 'eighty')} center={false} size={48} color={C.muted}>÷ 5, ÷ 25, ÷ 125</Label>`.
   It ends at x ≈ 1360, clear of the 19 badge (left edge 1480).

5. **NICE: count board, cell 3 never turns green.** In sol1-fives L3 and on the boards in sol1-jump and sol1-125, cells 1, 2
   and 4 are green but 3 stays grey next to them, so it can look like a skip. Add
   `addM(marks, 3, 'g', wf(scene, 2, 'each multiple'))` in `Fives`, and use `[1, 2, 3, 4]` in `withG()`.

6. **NICE: traps, the 7 card row.** "1 skip each below 200 → 7" doesn't say what gets the skip. Change the tex to
   `\text{multiples of } 25 \text{ below } 200\text{: } 1 \text{ skip each} \to 7` (≈ 1300 px at 60 px; the card is 1720 wide).
   This matches the 8 card's row.

## Fixed
1. done: sol2 line 5 re-voiced ("Add one for the count zero to the forty-one new ones..."), caption override, Sol2 cues re-anchored (add one / forty two / count zero).
2. done: question line 3 split into two lines (+ caption override); m2/m3 and the choice pulses re-indexed (lines 2, 3, 4).
3. done: STOP pole shortened to 70 and the 205! hop label removed.
4. done: "÷ 5, ÷ 25, ÷ 125" label on the variant row (at x=1030, not 980: 980 collided with "99 zeros").
5. done: cell 3 turns green in Fives and in withG().
6. done: the 7 card row now reads "multiples of 25 below 200: 1 skip each → 7".
Also reworded for the voice check: "The counts we skipped: ..." (was "Our skipped list"), "But the three fives in it make the count jump by three..." (was "But its three fives"), and the question line "...at the end of n factorial, for any whole number n?". Chapters in meta.json re-copied; duration 6:07 (367.6 s). All 13 stills sheets read, no FAILED.
