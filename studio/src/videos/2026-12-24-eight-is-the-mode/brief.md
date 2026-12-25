# Build brief: 2026-12-24-eight-is-the-mode
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-122` (level 5). Answer **22** (choice C, index 2): list 1, 8, 8, 10, 11, 22.
Variant (mean 15, median 13, mode 12) answer **36**: list 1, 12, 12, 14, 15, 36.
Parent (NEAR, look only): `2026-12-14-mode-ten-lists` (seven seats, count the lists). Reuse its seat row, clue chips and trap cards.
Lines are 1-based per scene.

Prompt (verbatim): "A list of six positive whole numbers has mean \(10\) and median \(9\). The number \(8\) appears more often than any
other number in the list. What is the largest possible number in the list?"
Choices, in order: A 16, B 21, C 22, D 23, E 32.

## Shared visual: the seat row
**SIX** seats (parent: seven), numbered 1–6 underneath. The median mark sits BETWEEN seats 3 and 4 (parent: on seat 4).
Eights violet `#7b61ff`, ten green `#0cc281`, small seats grey, seat 6 (the one we grow) amber. Clue chips: "mean 10", "median 9",
"8 most often" (never "only mode 10").

## Global rules
- Not before sol1-total L3: 22 as the last seat, ✓ on C, `60 − 38 = 22`. Not before sol1-middle L6: 8 and 10 in seats 3 and 4.
- Before the pause every seat is empty; asked L3 shows only a bracket "= 18" over seats 3 and 4.
- Not before variant-answer: 26, 54, 36, any seat filled. variant / try2: question and empty seats, no choices.
- No figure, nothing to scale. One equation per row, numbers ≥ 48 px. Reveals: chime at line end.

## Scenes
- **intro**: six locked seats + the three chips; on "How big" seat 6 grows a little with a "?". No name tag.
- **question**: prompt card + choice row on L1; L2 highlight mean 10, median 9; L3 the 8 clue; L4 the question; L5 chips pulse.
- **asked**: L1 `6 × 10 = 60`; L2 arrow small → big, a marker "median" between seats 3 and 4; L3 `2 × 9 = 18`, bracket over them.
- **try1**: pause card, prompt + choices visible.
- **sol1-middle**: L1 seat row, bracket 18; L2 one 8 alone next to other singles, tag "tie"; two 8s ✓; L3 ghosts 9, 9 in seats 3, 4 and
  8, 8 in seats 1, 2; L4 red "2 and 2: tie", ghosts leave; L5 ghosts 7 and 11 in seats 3, 4, an 8 tile finds no seat (seats 1–3 "≤ 7",
  4–6 "≥ 11"); L6 8 and 10 lock in seats 3, 4.
- **sol1-small**: L1 8 locks in seat 2; L2 1 in seat 1; L3 ghost 10 in seat 5 "tie" red, then 11 locks;
  L4 side row 8, 8, 8, 10, 10 with `8 + 8 + 8 + 10 + 10 = 44`; L5 `60 − 44 = 16` on it, dims; the main row stays.
- **sol1-total**: L1 `1 + 8 + 8 + 10 + 11 = 38`; L2 `60 − 38`; L3 `= 22`, seat 6 fills, chip C ✓, strong beat.
- **sol2**: L1 the choices as a ladder, 32 on top; L2 seats 2, 3, 4 = 8, 8, 10, `8 + 8 + 10 = 26`, `60 − 26 = 34`, then seats 1, 5, 6
  bracket "34"; L3 `34 − 32 = 2`, "seat 5 ≥ 10" red; L4 `34 − 23 = 11`, seats 1 and 10, tie 10, 10 vs 8, 8 red; L5 `34 − 22 = 12`, seats 1 and
  11 green; L6 whole row, ticks on the three chips, sum 60; L7 pill "largest + choices → test from the top". (16 and 21 are not tested.)
- **traps** (red card + seat row each): L1–2 D 23: 1, 8, 8, 10, 10, 23, tie 8s and 10s. L3–4 E 32: 1, 1, 8, 8, 10, 32, sum 60 ✓, tie 1s and 8s, then seats 3, 4 = 8, 8 "median 8, not 9".
  L5 B 21: 2, 8, 8, 10, 11, 21, a 1 replaces the 2. L6–7 A 16: 8, 8, 8, 10, 10, 16, every clue ✓, tag "not the largest".
- **variant / try2**: card "Six positive whole numbers · mean 15 · median 13 · 12 most often · largest possible number?", empty six seats.
- **variant-answer**: L1 `6 × 15 = 90`, `2 × 13 = 26` over seats 3, 4; L2 ghosts 13, 13 vs 12, 12 "tie", then 12, 12, 14 in seats 2, 3, 4;
  L3 1 in seat 1, ghost 14 then 15 in seat 5; L4 side row 12, 12, 12, 14, 14 tag "uses more" (no number);
  L5 `1 + 12 + 12 + 14 + 15 = 54`, `90 − 54`; L6 `= 36`.
- **recap**: L1 card "one big → the others small"; L2 card "last = total − the rest, then check every clue";
  L3 `<SignOff text="Keep exploring!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"One Giant Number?"** (red "Number?"). Figure: SIX locked seats, all empty, the last one bigger with a "?", and the
chips "mean 10", "median 9", "8 most often". The parent's thumb has seven seats and an 8 in seat 4: don't copy that. No 22, no 10 in a seat.
