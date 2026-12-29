# 2026-12-24-movie-night-gaps
`amc_practice_amc8_mixed_template:c1-484`, AMC 8 Level 4. Answer **120** (3rd choice, index 2). Variant **210**. TWIN of `2026-12-21-elbow-room-chairs` (4 friends, 8 chairs; same answer number by chance).
Prompt: "Three friends sit in a row of 8 chairs. No two of the friends sit in chairs next to each other. How many ways can they sit?"
Choices: 20, 60, 120, 216, 336.

Common rules: `narration.json` is the contract; line numbers are 1-based within a scene. Shown == said on every line. Answers stay hidden until their own
reveal line (chime at its end, success green `#21c45d`). Trap cards use `#ef4343`. Numbers >= 48 px. No choice letters are spoken.

Look: the parent's chair row (8 tiles, 1-8 under them), but THREE friend tokens (green, violet, orange). The solution order is swapped: gaps first, then the list.

## Scenes
- intro: parent intro, 3 tokens; a cinema screen glow above the row.
- question, asked, try1: as the parent, new prompt, choices and numbers (asked L1: "3 chairs get a friend"; example seating chairs 2, 5, 7, label "e.g.").
- sol1-gaps = parent `sol2-gaps`: 5 empty tiles (`8 - 3 = 5`), 6 dashed gap slots (4 between, 2 ends).
- sol1-seat = parent `sol2-seat`: counters 6, 5, 4; `6 x 5 x 4 = ?`; L4 reveal 120, tick on the choice.
- sol2-list: numbered 8-chair row plus a growing list of mini sets, grouped by first chair. L2 first chair 1, middle 3, last steps through 5, 6, 7, 8.
  L3 middle 4 (3 sets), 5 (2), 6 (1), group total 10. L4 first chair 2: middle 4, 5, 6 light up, 3 + 2 + 1 = 6. L5 first chair 3: 2 + 1 = 3; first chair 4: the set 4 6 8.
  L6 first chair 5: a dashed ghost chair 9, red cross.
- sol2-order: L1 `10 + 6 + 3 + 1 = 20`. L2 `3 x 2 x 1 = 6`. L3 `20 x 6 = 120`. L4 tip card.
- traps: L1 20 = the list, tokens without colours. L2 60 = 5 gaps, `5 x 4 x 3`. L3 the end gap that was missed glows; 6 gaps. L4 216 = `6 x 6 x 6`. L5 two tokens in one gap, touching, red cross. L6 336 = `8 x 7 x 6`.
- variant, try2: parent's nine-chair row, 3 tokens.
- variant-answer: as the parent: `9 - 3 = 6`, 7 gaps (5 between, 2 ends), counters 7, 6, 5, `7 x 6 x 5 = ?`, L5 reveal 210.
- recap: parent cards; SignOff "See you at the next one!".

## Traps in one line
20 forgets who sits where; 60 five gaps instead of six; 216 two friends allowed in one gap (both worded "what you'd get if"); 336 ignores the rule.

## Not on screen early
Gap slots, "5 empty" or "6 gaps" before sol1-gaps; 120 as a result before sol1-seat L4; "6 empty", "7 gaps", 210 before variant-answer.

## Thumb
Hook "Save Some Space"; the 8-chair row under a cinema screen, three tokens hovering above it (not seated), two touching tokens with a red cross. No gap slots, no answer. (Parent's hook is "Elbow Room Only".)

## As built
- sol2-list: small chair row on top (first friend green, middle violet; amber rings = where the last friend can go, violet rings = middle options) + five columns "chair 1..5" of sets written as three chair-number tiles (10 in two sub-columns, 6, 3, 1, red cross); "= 4" after the first group; ghost chair 9 at L6.
- sol2-order: three rows (`10 + 6 + 3 + 1 = 20 sets`, `3 x 2 x 1 = 6 orders`, `20 x 6 = 120` + tick on the choice) and the tip card "Short row? | List every set."
- sol1-seat also shows the choice row with the tick. Thumb: cinema bar, three tokens above the chair row, crossed pair, "?".
- asked: chair row, question card, choices, three fact rows; all three friends sit on 2, 5, 7 and two of them swap.
