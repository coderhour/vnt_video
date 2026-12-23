# Review: 2026-12-21-dice-four-divisors

Verdict: FIXES 8 MUST + 4 NICE. The math is correct.

Math: I re-solved it without looking at the video. The products with exactly 4 divisors are 6 (4 rolls), 8, 10 and 15 (2 rolls each), so 10/36 = 5/18 (D).
For the variant (d6 × d8), the different-prime rolls give 3·4 − 3 = 9, the 1-and-6 rolls give 2, and the 8 rolls (2·4, 4·2, 1·8) give 3. That is 14/48 = 7/24. verify.py prints OK.
Every trap story is true as spoken: A is 5 unordered pairs; B is 8, with 15 or 8 left out; C is 9 prime-prime rolls; E is 10/30 with the doubles skipped.
No answer leaks. 5/18 and ✓D appear only on sol1-count L4, and 7/24 only on variant-answer L6. Both stay on screen for at least 2.9 s.
Packaging: the intro is 7.1 s, and the question card and choices are up by about 7.5 s. Chapters are all ≥ 10 s and match the timeline. The video runs 5:43. meta.json is valid, the description ends with "(Level 5 of 5)", and pinned_comment is present.
Neighbour videos. dice-product-by-four (I rendered its variant-answer, which is the two-dice part) has no 6×6 grid. It uses grey-bordered digit tiles and odd/"2 or 6" chips; its story is the factors of two.
This video uses white dice with purple pips and the times table as its main visual. The wording overlaps only in the standard "Welcome back!" / "Comment your answer…" lines.
different-dice-even-total has no Composition yet, so I could not compare its visuals. Its brief rules out a 6×6 grid and leads with set cards, and its narration (even totals, set orders) shares no lines with this one.

## Fixes

1. **MUST – intro L1 (hook wording).** "Spot her slip!" repeats the batch's spot-the-mistake hook almost word for word. three-tunnel-cube has "Vivian … circled twenty. Where's her slip?" and fifth-powers-eleven has "find the slip". Change the line to (12 words, no leak):
   "Sophie counted six rolls whose product has four divisors. Check her count!"
   Update hooks.txt, the caption and the intro "?" pop cue (now `w(0,'spot')`; make it `w(0,'check')`) to match. Re-voice the line.

2. **MUST – Thumb hook rules out a choice.** "Only 6 Rolls?" says the true count is more than 6. That rules out choice A (5/36), which is a hook leak under check 5. Use the runner-up hook "Sophie Says 6?" ("6" in red).
   Also, the orange tag "4 divisors?" repeats the title's "4 Divisors". Replace it with "= ?", so the thumb shares no key word with the title.

3. **MUST – question scene: Sophie's notebook text is too small.** `IntroArt` is scaled by 0.55 for the question, asked and try1 hold (about 25 s on screen). In the notebook, "Sophie" (60 px) shows at about 33 px, "rolls" (80 px) at 44 px and "4 divisors" (62 px) at 34 px.
   The card also sits flush under the D/E chips: the E pulse touches its top edge (question L4 still). Do this:
   - Fade the notebook card out over the first 12 frames of the question scene (opacity `1 - k`) and keep only the shrunken dice and "× … = ?".
   - If you want Sophie to stay, add one Chip "Sophie: 6 rolls?" at 52 px. Put it at x=1340, y=690 in the question scene, to the right of the dice. It ends at about x 1740, below the choice row.

4. **MUST – choice-row letters below 48 px.** `ChoiceRow` draws A–E at `size * 0.85`. That gives 41 px in asked (size 48) and sol1-count (size 48, line 458), and 44 px on the try1 card (size 52).
   Change line 197 to `fontSize: Math.max(48, size * 0.85)`. Re-check that the sol1-count row (x 940) still ends before 1880.

5. **MUST – variant-answer L4 and variant L2: D8 numbers below 48 px.** The D8 face number is `fontSize={40}` in a 100-unit viewBox. The rolls are drawn at `size` 76 (`Pair big`, lines 687–692), so the roll values 6, 1, 4, 2 and 8 show at about 30 px. The 86-px icon next to {2,3,5,7} (line 677) shows at about 34 px.
   Fix it in one of two ways:
   - Render `Pair big` at size 120 (face number 48 px). Re-space the pairs to x 1000/1290/1580 for row 1 and x 1000/1290/1580 for row 2 (the green 1·8 pair in the third slot). Move the "2 rolls" / "3 rolls" pills to y +130 below each row's last pair. Keep everything above y 860 and the "+ new!" tag next to the 1·8 pair.
   - Or, in `D8`, set the text to `fontSize={Math.max(40, 4900 / size)}` with `y={50}` and `dominantBaseline="central"`, so the bigger digit stays centred in the hexagon. This also fixes the 86-px icon.

6. **MUST – sol2 L4–L5 (layout: which "2 rolls" is which).** The cube-8 group is in the wrong place. The (2,4) and (4,2) pairs sit at y=645 right after card 1's "6 rolls" pill (x 1040/1240, lines 497–498). Its "either order" label and its "2 rolls" pill are split across the next row, at bottom right. Then on L5, "6 + 2 + 2 = 10" squeezes in between two identical "2 rolls" pills. A kid cannot tell the 1-and-6 rolls from the cube rolls.
   Fix: put the whole cube-8 group on row 2, on the right, and drop the separate label:
   - Pair(2,4) at x=1040, y=745.
   - Pair(4,2) at x=1230, y=745.
   - One green pill "2 rolls, either order" (52 px, about 470 px wide) at x=1410, y=752. It ends at about 1880; if it measures wider, use "2 rolls, both orders" at 50 px, or move the pairs left by 20.
   Row 2 left (the (1,6) pair, "6 = 2 × 3 already" and its "2 rolls") stays as it is and ends at about x 950.
   Move "6 + 2 + 2 = 10" to row 1, on the right, at x=1200, y=655. That spot is empty once the pairs are gone, and the row is about 430 px wide. Check that nothing goes below y 860.

7. **MUST – traps L5 (choice B visual says 6, not 8).** On "or forgot eight", the 8 tally is struck as well, and the 15 strike stays. The end frame shows both tallies crossed out, which a kid reads as 10 − 2 − 2 = 6, but the line says 8.
   Make the two cases alternatives:
   - Strike 15 on "fifteen".
   - On "or", fade the 15 strike back out over 8 frames.
   - Then strike 8 on "eight".
   Never show both struck at once. Also centre each strike on its row (y = row middle, flat, not slanted). Right now they cut across the top of the "15" / "8" discs and hide the digits.

8. **MUST – traps L7→L8 overlap.** At frames 7545 and 7560, the choice E times table is drawn on top of the still-visible choice C card: the 3×3 prime grid, "3 × 3 = 9", "9/36 = 1/4" and the "fails" pills. The cells overlap and are unreadable.
   Start the E table's entry (and its crosses) only after the C card has fully faded, about 20 frames after L8 starts. Or fade the C card out over the last 10 frames of L7. Its last "fails" pill pops at about 7509, so give L7 a +0.4 s gap if needed, which keeps the pill on screen for at least 1 s.

9. **NICE – recap L3 / hooks.txt mismatch.** hooks.txt records the sign-off as "…Have fun rolling!", but the narration and `SignOff text` say "Happy rolling!". Keep "Happy rolling!" and correct hooks.txt and brief.md.
   "Grab … yourself. Have fun rolling!" would nearly copy three-tunnel-cube's "Grab … test it yourself. Have fun digging!". dice-product-by-four's current sign-off is "Until next time!", so "Happy rolling!" is free.

10. **NICE – sol1-count L3 and variant-answer L5 pill.** "÷ 2 and ÷ 2" reads oddly. Change it to "÷ 2 top and bottom" (52 px; lines 457 and 697). At x 1300/1330 it is about 480 px wide, so it ends before 1880.

11. **NICE – traps L2 (result time).** The last missed chip "4·2" pops at "two" (frame ≈ 6454), and the Sophie card leaves about 1.5 s later. Add `hold` 0.5 to the line, or start the A-card swap 0.5 s later, so the full missed list stays on screen for ≥ 2 s.

12. **NICE – variant-answer L4 badge.** The 8-group count is a bare green "3" disc, while the row above uses a "2 rolls" pill. Make it a "3 rolls" pill in the same style (place it per item 5).

Checked and fine:
- Spoken and shown numbers match at word level (frames 3645, 5105, 7300, 7515 and 7590).
- 5/18 and 7/24 stay on screen for ≥ 2.9 s.
- No 3-line captions, and nothing below y 860.
- The trap table (cell 80) keeps 48 px products.

## Fixed
1. done: intro L1 re-voiced "Sophie counted six rolls whose product has four divisors. Check her count!", cue w(0,'check'), script.md, hooks.txt row appended.
2. done: Thumb "Sophie Says 6?" + "= ?" tag (brief.md updated).
3. done: notebook fades over 12 frames in the question scene; Chip "Sophie: 6 rolls?" at 1340,690.
4. done: ChoiceRow letters max(48, size*0.85); sol1-count row still ends well before 1880.
5. done: D8 face number fontSize max(40, 4900/size), centred (about 49 px at sizes 76-86).
6. done: cube-8 group on row 2 (pairs at 975/1150, pill "2 rolls, either order" at 1330); "6 + 2 + 2 = 10" moved to row 1 and ends with L4.
7. done: strike 15 on "fifteen", fades on "or", strike 8 on "eight"; strikes flat and centred on the "2 rolls" text.
8. done: C card now ends 14 frames into L8, E table starts after it (no overlap).
9. done: "Happy rolling!" kept; brief.md and hooks.txt corrected.
10. done: chips "÷ 2 top and bottom" (sol1-count, variant-answer).
11. done: Sophie card in traps stays 15 frames longer (no per-line hold in narration; handled in the scene).
12. done: variant-answer 8-group badge is a "3 rolls" pill; row spacing reflowed (980/1180/1380).
