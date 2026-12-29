# Build brief: 2026-12-24-only-mode-five-stretch
AMC 8-style, `amc_practice_amc8_mock_test_template:c3-173`, Level 4. Answer **13** (B, index 1). Variant (mean 12, median 11, only mode 7) answer **23**.
Listed parent `2026-12-21-all-eights-list` is the same topic (mean, median, largest number) with other rules; its seesaw idea is used in sol2 in a simpler form.

Prompt (verbatim): "A list of five whole numbers has a mean of \(8\), a median of \(8\), and a mode of \(5\) that is the only mode. What is the largest possible number in the list?"
Choices: A 11, B 13, C 14, D 17, E 22.

## Global rules
- Line numbers are 1-based inside each scene. Stage above y = 860, numbers >= 48 px, equation rows >= 56 px, one equation per row, never chained. Shown == said.
- Full bank prompt and the choice row appear at question L1 (by ~8 s) and stay through try1. Later lines only highlight.
- try1 / try2: pause card, `<Countdown seconds={5}>`, the question still visible, nothing moving.
- Traps in error red #ef4343, correct answers in success #21c45d. The reveal line is its own beat, with the chime at its end.
- The variant and try2 cards show the variant question only, no choices.
## Must not show early
- Before sol1-fourth L4: 13 as a result, a tick on B, 22 − 9 = 13. Before the pause: no total 40, no 5s placed in spots, no "9".
- Before variant-answer L5: 23 as a result, or 35 − 12 = 23.

## Figure
Five equal round-cornered tiles on a rail, labelled 1st to 5th, "?" until said; the 5th tile sits on a spring that can stretch to the right (its stretch is never to scale).
5s in green #0cc281, the median in violet #7b61ff, the last tile amber #f59e0b.

## Scenes
- intro L1: five "?" tiles, a small "5" badge flickers "most often", the spring wobbles.
- question L1: tiles shrink to the top, prompt card and chips below. L2: mean 8, median 8. L3: only mode 5. L4: "largest possible number" underlined. L5: chips light one by one.
- asked L1: 8 drops into the 3rd tile. L2: "5 most often" tag and a stretch arrow on the 5th tile.
- sol1-forced L1: 5 × 8 = 40. L2: two "5" tokens. L3: they fill tiles 1 and 2. L4: 5 + 5 + 8 = 18, next row 40 − 18 = 22, bracket "22 together" over tiles 4 and 5.
- sol1-fourth L1: down arrow on tile 4 with a floor line at 8. L2: 8 lands in tile 4, "8 twice, 5 twice: tie", red, and leaves. L3: 9 lands; 22 − 9 = ?. L4: **13**, spring stretches, chip B ticks. L5: list 5, 5, 8, 9, 13, total 40, ticks on all clues.
- sol2 (new): a number line balanced on 8. L1: pivot at 8. L2: two 5s on the left, each "3 below", "6 below". L3: the middle 8 on the pivot; right side needs "6 above". L4: six unit blocks: one goes to the 4th number (9 lands on the beam), five drop to a second row that starts at 8. L5: 8 + 5 = 13 and 13 lands, so 6 below = 1 + 5 above. L6: tip card.
- traps L1: chip C, list 5, 5, 8, 8, 14. L2: the 8s and 5s flash, "tie". L3: chip E, bracket "4th + 5th = 22". L4: chip D, tiles 5, 5, 5, 8, 17; 40 − 23 = 17. L5: the 3rd tile of that list is 5, "median 5, not 8". L6: chip A, list 5, 5, 8, 11, 11, "tie".
- variant: five "?" tiles, tags mean 12, median 11, only mode 7.
- variant-answer L1: 5 × 12 = 60; 7, 7 and 11 land. L2: 7 + 7 + 11 = 25, next row 60 − 25 = 35. L3: 11 lands in tile 4, "tie", leaves; 12 lands. L4: 35 − 12 = ?. L5: **23**. L6: list 7, 7, 11, 12, 23, total 60.
- recap L1: "total fixed → keep the others low". L2: "only mode → no ties". L3: `<SignOff text="See you at the next one!" />`.

## Traps
- A 11: 22 split evenly, but 11 ties with 5. C 14: 8 in the fourth spot ties with 5. D 17: three 5s and an 8, so the median is 5. E 22: the sum of the last two.

## Thumb
Chip "AMC 8 Practice", hook "Stretch It How Far?". Five tiles ?, ?, 8, ?, ? with the last on a stretched spring. Don't place the 5s in spots, no 9, 13 or 22.
