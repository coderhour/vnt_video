# Review: 2026-12-14-hands-wider-seventy (Opus, independent)

Math: re-solved blind. 5½t > 70 for t > 12 8/11, and 360 − 5½t > 70 for t < 52 8/11, so the answer is 40 (D). Variant: 16 8/11 to 48 8/11, so 32.
`verify.py` passes ("answer 40 variant 32"). Every trap story checks out (71½, 74, 66, 68½, 39, 41, 110 ÷ 5½ = 20).
No leaks: before the pause the clocks show 12:00 only and there's no cone, graph or readout. The first 40 shown as a result is on sol1-total L2.
The 32 is hidden until variant-answer L5, and the variant and try2 cards have no choices.
Packaging is fine. The intro is 6.1 s and the question card plus choices are up by about 8.5 s. Duration 4:58. Title is 56 chars.
Chapters are 0:00/0:49/2:16/3:07/3:56/4:12/4:37, each ≥ 10 s and matching timeline.json. The description ends with "(Level 5 of 5)", and pinned_comment is present.
The thumb (no answer, readable at phone size) shares no word with the title. The hook, "Ewan" and the visuals (cone, tent) are unique in the batch.

## Fixes

1. **MUST: sol2 L7, overlapping KaTeX rows** (Composition.tsx ~l.574-576). The `\dfrac{1}{2}` denominator of
   `220 \div 5\dfrac{1}{2}` (y=170) runs into the "11" of `= 440 \div 11` (y=320).
   Move `= 440 \div 11` to y=360 and `= 40` to y=490. The pill at top 650 still clears it.
2. **MUST: variant-answer L3–L5, same overlap** (~l.751-754). The denominator of `176 \div 5\dfrac{1}{2}` hits `= 352 \div 11`.
   Move `= 352 \div 11` to y=360, "wider than 92° for" to y=490 and `= 32 minutes` to y=610. The bottom stays ≈ 740, under 860.
3. **MUST: traps L2, fraction runs into the label** (~l.640-641). The "2" of `5\dfrac{1}{2}` in `110 \div 5\dfrac{1}{2} = 20` (y=330)
   runs into "+ the way down" (y=470). Move the Label to y=520.
4. **MUST: recap L1 copies its near-twin word for word.** "The big idea: the minute hand gains five and a half degrees on the hour
   hand every minute." is the exact recap line of `2026-12-14-hands-55-twice`. Replace it with:
   "Remember: each minute, the minute hand pulls five and a half degrees further ahead."
   Also change the pill text to match ("pulls ahead 5½° / minute"). Shown numbers stay the same (5½). Re-voice.
5. **MUST: question L2 copies `2026-12-01-hands-race-to-twelve`** ("Today's AMC 8-style puzzle watches a clock from noon until one
   o'clock" vs "…from noon until one in the afternoon"). Replace it with:
   "This AMC 8-style puzzle runs from twelve o'clock to one o'clock."
   Keep the "Between 12:00 and 1:00" highlight on it. Re-voice.
6. **NICE: traps L2–L8, the rising side looks like it no longer counts.** After L1 the rising 70→180 part fades to a thin pale
   line while the falling part is bold green. B, C and E use both sides, so make both segments above 70 bold green from L2 on.
   Keep the red only on L1.
7. **NICE: traps L8–L9, the reason comes after the conclusion.** "So the wide stretch fits inside 41 minutes." is followed by
   "Past 180, the angle shrinks again." The second line is the reason the angle stays under 70 outside 12–53, so it reads
   backwards. Replace L9 with "It only climbs before twelve past, and only drops after fifty-three past."
   (Numbers 12 and 53 are already on screen.) Or swap L8 and L9.
8. **NICE: traps L8, the brace sits on the crossings, not on 12 and 53.** "fits inside 41 min" is drawn from about 12.7 to about 52.7
   on the 70 line, which is visually the 40-minute span. Draw the brace's ends at MX(12) and MX(53) with small tick marks
   below the tent's crossings, or put two short grey ticks labelled 12 and 53 on the x-axis.
9. **NICE: sol1-second L6, "Double both sides" is said, but the doubled equation is never said.** `5½t = 290` is on screen but
   not spoken. Reword L6 to "So five and a half t is two hundred ninety. Double: eleven t equals five hundred eighty."
   (about 11 words, one caption).
10. **NICE: sol1-total L2, the end-of-line confetti covers "minutes"** in "= 40 minutes". Start the confetti at x ≈ 1500
    (right of the chip row) or after the line.
11. **NICE: sol1-first L3**: the brief wants a "70°" label at the cone edge when the hands reach 12 8/11. It's missing; sol1-second L7
    has one. Add the same red "70°" label.
12. **NICE: traps L7, the small r=185 clocks are crowded**: "11" and "12" nearly touch on the 12:53 clock. Use r=200 and move the centres
    to cx 1230 / 1680 so the two clocks don't touch each other or the E card. Keep numerals at 48 px.
13. **NICE: sol1-speeds L2–L3, rows are tight**: the "2" of `= \dfrac{1}{2}°` nearly touches the next row's `\dfrac{1}{2}`.
    Add ~20 px between those rows. Also put the degree sign after the fraction (`\dfrac{1}{2}^\circ`), not on the numerator.
14. **NICE: thumb**: the "> 70°" badge covers most of the "2" and part of the "3". Move it inward to about (1000, 300) in the
    1280 frame, inside the green arc, or shrink its padding.

## Fixed
1-3. done (sol2, variant-answer, traps label rows moved).
4-5. done (recap L1 and question L2 reworded, re-voiced, pill/highlight cues updated).
6. done (both rising/falling segments bold green from L2). 7. done (L9 reworded). 8. done (dashed ticks + 12/53 axis labels).
9. done (sol1-second L6 reworded). 10. done (confetti moved right). 11. skipped (70° label already present on sol1-first, TexLabel at L3 'minutes').
12. done (r=200 clocks, chips/labels repositioned). 13. done (rows spaced; degree sign was already after the fraction). 14. done (thumb badge moved inward).
Duration 5:04 (9119 frames); meta chapters updated.
