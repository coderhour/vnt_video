# Build brief: 2026-12-24-jump-two-or-more

AMC 8-style, Level 4, `amc_practice_amc8_counting_template:c1-695`. Answer **35 (choice B, index 1)**. Variant answer **10 (each jump at least 3)**.
Bank prompt (verbatim on the card): "How many three-digit numbers have each digit at least \(2\) larger than the digit to its left, like \(147\)?"
Choices A-E: 20, 35, 56, 84, 120.
No parent: written new. `2026-11-29-one-step-digits` and `2026-12-24-even-climbing-digits` are only the same topic; no numbers shared. L numbers are 1-based within a scene.

## Global rules
- Question card (verbatim prompt) and the choice row A-E on screen from the start of `question` and through try1.
- Shown = said: per line show only the numbers spoken in it, plus the standing figure. One equation per row, KaTeX >= 56 px, other numbers >= 48 px.
- Traps in red #ef4343, right counts in green #21c45d, primary #0cc281, secondary #7b61ff. Badge "AMC 8-style · Level 4".
- Pause scenes: `Countdown seconds={5}`. Sign-off: `SignOff`. Tiles are all the same size (no lengths carry meaning).
- The answer appears first in its own reveal line (green tick on its chip, chime at the line's end); same for the variant.

## Figure
A number strip 1 to 9 (nine equal cells). A three-digit number = three frogs/pawns on the strip, joined by two jump arcs. Left green, middle violet, right orange.

## Scenes
- intro: pawns jump 1 → 4 → 7 on the strip.
- question: card + choices; L2 "at least 2 larger" highlighted, L3 147, then the choice chips.
- asked: L1 249, both arcs ticked. L2 239, the arc 2 → 3 red. L3 a grey 0 cell left of the strip gets a cross; cells 1-9 light up.
- sol1: L1 middle pawn glows with both arcs. L2 arrows "at least 2 smaller" / "at least 2 larger" away from the middle. L3 middle on 1, 2, then 8, 9: red, empty side.
  L4 cells 3 to 7 marked as middle homes.
- sol1-count: a table, one row per line: middle | left choices | right choices | product. 3: 1 | 5-9 | 1 × 5 = 5. 4: 1-2 | 6-9 | 2 × 4 = 8.
  5: 1-3 | 7-9 | 3 × 3 = 9. 6: 1-4 | 8-9 | 4 × 2 = 8. 7: 1-5 | 9 | 5 × 1 = 5. L6 row 5 + 8 + 9 + 8 + 5. L7 = 35.
- sol2: L2 tags "−0", "−1", "−2" under the three digits. L3 147 → 135, 249 → 237 (pawns step left one and two cells). L4 arcs shorten by 1.
  L5 cells 8 and 9 fold away. L6 arrows run back "+1", "+2"; strip 1 to 7, "pick 3".
- sol2-count: L1 7 × 6 × 5 = 210. L2 210 / 6 = 35 (\dfrac). L3 pill "longer numbers".
- traps: A 9 crossed out, then 149 green. C first arc "2 or more" ticked, second arc labelled "1 or more"; L3 145 with the arc 4 → 5 red. D 123. E a 0 cell joins, 012 crossed.
- variant: strip 1 to 9 with 148, "at least 3 larger", no choices.
- variant-answer: middle homes 4, 5, 6; table 4: 1 | 7-9 | 3. 5: 1-2 | 8-9 | 2 × 2 = 4. 6: 1-3 | 9 | 3. L5 3 + 4 + 3. L6 = 10.
- recap: L1 strip squeezing; L2 table outline; L3 sign-off.

## Not on screen early
No marked middle, no "1 to 7", no table before try1 ends. 35 as a result only from sol1-count L7; 10 only at variant-answer L6.

## Traps
A 20 = never uses 9 (own story). C 56 = first jump at least 2, second jump only at least 1 (same as the bank note: last shift left out, top digit reaches 8). D 84 = gap rule ignored, digits 1-9. E 120 = same with 0 allowed.

## Thumb
Hook "Only Big Leaps" Figure: the strip with pawns jumping 1 → 4 → 7. No squeezing, no table.

## As built (where it differs from the plan above)
- Frogs, arcs and strip are in `parts.tsx` (`Trio`, `Cells`, `Frog`, `Arc`); left green, middle violet, right orange. The digits 1-9 in `asked` L3 light up blue (no place meant).
- Table columns run left | middle | right | how many (the digits' own order); a small strip above follows the row being read.
- sol1 L3: a dashed red jump off the strip; tags "no left digit" / "no right digit".
- sol2 L4 example is 249 -> 237 with the old jumps dashed. sol2 L5: 8 and 9 fold away and cells 1-7 slide to the centre. L6 undoes 135 -> 147.
- sol2-count L3: five blank digits; one middle digit touches only two of the four jumps.
- traps: the whole choice row stays on top; chip and picture change together on the choice's number. Choice E is its own scene (`traps-zero`), so 123 stays with D only.
- Pictures stay a little into the next line where a result came late (sol2 L3-L5, traps L2; variant-answer L1).
- `FIX` in Composition.tsx: cues re-timed from the audio (cut clips + sound level) in 10 lines where words.json bunched or misplaced the digits.
