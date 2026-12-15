# Review: 2026-12-14-three-of-nine-perimeters (Opus, independent)

Math: re-solved blind (h1+w2=7, h2+w3=6, h3+w1=4, so H+W=17, P=34, choice C). verify.py: ALL OK (34, variant 16). The off-scale
ruler estimates are 41 / 40 / 22 (main) and 10 / 6.2 / 10 (variant), none nearest the answer. Both sol1-check grids hold
(2(2+5)=14, 2(3+3)=12, 2(1+3)=8; 2(1+6)=14, 2(1+5)=12, 2(1+3)=8). All four trap stories are true as spoken. B is worded "what you'd get if".
Packaging: intro 4.9 s; card and choices are up at 6 s. Title is 58 chars, starts with the hook and ends "| AMC 8 Geometry".
Thumb "Enough to Solve?" shares no word with the title, reads at phone size and shows no answer. Chapters are all ≥ 18 s,
"(Level 5 of 5)" is present, pinned_comment is present, and the runtime is 4:55. No answer leaks: 34 first appears on the
reveal line, 16 first appears on "Sixteen!" and the C chip has no ✓ before the reveal. Near-twin twelve-small-rectangles
shares no copied scenes or wording.

## Fixes

1. **MUST**: sol1-check L1 ("…Then the widths are 3, 5 and 3."). At the end of the line only the widths 3 and 5 are drawn.
   The third "3" over the right column first shows in L2, so the said 3 is not on screen. In `Sol1Check`, give the third width
   its own cue: start it at `w(0, 'three', 0, 0, 2)` (the 3rd "three" in the line) and stop using `wA[2]`. Or fix `sq(scene, 0, 'three five three', 'widths')`
   so it skips the "and" and lands the 3rd token in L1.
2. **MUST**: traps L6, rule card. The title "One piece in every row and every column" (Label y=190, 56 px) is crossed by the top border
   line of both 3×3 grids (top at y=250), so the descenders are struck through. Move the Label to `y={176}`. Shift both grids and their dots
   down 16 px (`gridLines(330, 266, …)`, `gridLines(1250, 266, …)`, and the same offset in `dots`). Move the ✓/✗ circles to cy 641 and
   the "works" / "two in one row" Labels to y 666. If "works" then runs into the card's bottom edge, grow the card by 16 px. It still ends above the choice row.
3. **NICE**: KaTeX spacing. "6+ 11 = 17", "3+ 14 = 17" (sol1-check) and "3× 8 = 24" (traps L4) render with the operator glued
   to the left number, because each EqSplit part is its own KaTeX box. Split them as `[T\`6\`, six[1]], [T\`+ 11 =\`, eleven[1]]`,
   `[T\`3\`, …], [T\`+ 14 =\`, …]` and `[T\`3\`, w(3,'three times')], [T\`\\times 8 =\`, w(3,'eight')]`. The timings stay the same.
4. **NICE**: asked L2 ("…a different row and a different column."). The three column ticks (orange / green / violet) only arrive in the
   hold after the line (they are visible at 43.3 s, while the line ends at 42.4 s). At line end there is a half-drawn grey column band
   above the left column. Start the column-band sweep on the word "different" (2nd occurrence) so all three column ticks are in before "column." ends.
5. **NICE**: sol1 L1 ("…every column a width."). At line end only a faint "left" chip is shown, and "middle" and "right" appear in L2.
   Fade in all three width chips by the word "width".
6. **NICE**: sol1-add L5 (reveal). The row `big height + big width = 17` vanishes at the reveal and leaves a gap between
   `7+6+4=17` and `perimeter = 2×17 = 34`. Keep that row on screen through L5 (drop its `end`).
7. **NICE**: variant L1–L3. The dark "perimeter 40" chip sits on the figure's top border over the top-left/top-middle cells,
   crowding the "10" label. Place it above the outline (chip bottom ≈ 12 px above the top border), as variant-answer already does.
8. **NICE**: traps L3 (Choice B). For the first half of the line the red card is empty, and the nine "8" copies come in late. Start the nine-copy
   grid at the line start (or on "Choice B"). It shows no new number, since 8 is already known.
9. **NICE**: recap L3 SignOff. The text wraps with the single word "cutting!" alone on line 2. Use a shorter `text`, e.g.
   "Try it on a waffle tonight. Happy cutting!", or add a manual break before "Happy".
10. **NICE** (batch notes, not the video): hooks.txt row 252 lists the hook as "Vida knows only three of nine perimeters…". The
    voiced hook has no character name ("Three of nine pieces show their perimeter. Guess first: is that enough?"). Update the row
    so later builders compare against the real line.

## Fixed
1. done: third width "3" in Sol1Check keyed to the 3rd "three" of line 0 (start 14 frames early).
2. done: rule-card title y 176, grids/dots +16, ✓/✗ and labels moved, card +16 px.
3. done: EqSplit operators moved into the right-hand part (`{}+ 11 =`, `{}+ 14 =`, `{}\times 8 =`).
4. done: column bands start on the 2nd "different".
5. done: row/column bars and chips start on "row"/"column", all three width chips in by "width".
6. done: big height + big width row kept through L5.
7. done: variant "perimeter 40" chip placed above the outline (Variant, Pause2).
8. done: nine 8-copies start at the line start of traps L3.
9. done: SignOff text shortened to "Try it on a waffle tonight. Happy cutting!".
10. done: corrected hooks.txt row appended.
No narration changed (no TTS / words.json rerun, durations unchanged).
