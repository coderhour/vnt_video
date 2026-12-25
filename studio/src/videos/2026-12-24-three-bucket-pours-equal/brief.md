# Build brief: 2026-12-24-three-bucket-pours-equal
Question `amc_practice_amc8_arithmetic_template:c1-965`. Answer **40** (choice D, index 3). Variant (fractions 1/3, 1/4, 1/5; each ends at 24) answer **27**.
Parent (NEAR): none close (`2026-10-31-juice-jugs` is a mixture problem; only its pouring motion may help).
`narration.json` and `verify.py` are the contract (reword only for TTS). `caption_digits` on. Lines are 1-based within a scene (`at()` is 0-based).
Badge "AMC 8-style · Level 4".

Prompt (verbatim on the card): "Buckets A, B and C hold water. First, half of the water in A is poured into B. Then \(\frac{1}{3}\) of the water in B is poured into C. Then \(\frac{1}{4}\) of the water in C is poured into A. Now each bucket holds 30 liters. How many liters were in A at the start?"
Choices A–E: 20, 25, 30, 40, 45.

## Figure
Three equal buckets A, B, C side by side (A green, B violet, C amber rims; water blue in all). A liters label sits under each bucket. Level = liters / 60 of the bucket's height.
True amounts (A, B, C): start 40, 25, 25 → 20, 45, 25 → 20, 30, 40 → 30, 30, 30. Water poured: 20, 15, 10.

## Scenes
- **intro**: three covered buckets, three curved arrows A→B→C→A, then three equal levels.
- **question**: card + choice row. L3 arrow A→B "1/2". L4 arrow B→C "1/3". L5 arrow C→A "1/4". L6 all three "30 L", "A at the start = ?". L7 pulse choices.
- **asked**: L1 timeline "start ? → … → end 30 30 30". L2 tag "of what's in it right then" on each arrow.
- **try1**: PauseCard, countdown 5.
- **sol1-last**: table with columns A, B, C and rows end / before pour 3 / before pour 2 / start. L1 bottom row 30 30 30 and an "undo" arrow. L2 bucket C cut in 4 parts,
  3 filled = 30. L3 one part = 10, arrow C→A tagged 10. L4 reversed pour, row 20, 30, 40.
- **sol1-middle**: L1 bucket B cut in 3, 2 filled = 30. L2 one part = 15. L3 reversed pour, row 20, 45, 25.
- **sol1-first**: L1 bucket A cut in 2, 20 + 20. L2 "A at the start = ?". L3 `40`, choice D green, chime. L4 start row 40, 25, 25. L5 `40 + 25 + 25 = 90`, `3 × 30 = 90 ✓`.
- **sol2**: bucket A big, B faded. L1 only arrows 1 and 3 lit. L2 C: 3/4 = 30, 1/4 = 10. L3 `30 − 10 = 20`. L4 `20 × 2 = 40 ✓`. L5 "When to use it" pill.
- **traps** (the finished table stays; ring the cell named): L1 A 20 = A before pour 3. L2 B 25 = B and C at the start. L3 C 30 = `90 ÷ 3`. L4 E 45 = B before pour 2.
  L5 `1/4 of 30` struck, `1/4 of 40 = 10 ✓`.
- **variant**: fresh covered buckets, arrows 1/3, 1/4, 1/5, then "24 L" each. **try2**: PauseCard, countdown 5.
- **variant-answer**: L1 C in 5 parts, 4 = 24, 1 = 6. L2 `24 − 6 = 18`. L3 A in 3 parts, 2 = 18, 1 = 9. L4 `18 + 9 = ?`. L5 `27`, chime. (Full start: 27, 23, 22.)
- **recap**: L1 three undo arrows, last first. L2 a bucket split "stayed / left". L3 `<SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />`.

## Traps, one line each
A 20 = A before the last pour. B 25 = start of B and C. C 30 = the 90 liters split evenly. E 45 = B just before it poured.

## Never on screen before
Any amount except 30 (and the choices), any bucket cut into parts, any undo arrow: before Solution 1. 40 as bucket A: before sol1-first L3
(40 as bucket C's level appears in sol1-last L4: label it "C", never highlight choice D there). 27: before variant-answer L5.
Before the pause the START levels stay hidden (lids with "?"), and the pours are arrows only, so no level can be measured.

## Thumb
Three buckets at the same level, a lid with "?" on bucket A's ghost. Hook: **"Who Had More?"**. No 40, no undo arrow.
