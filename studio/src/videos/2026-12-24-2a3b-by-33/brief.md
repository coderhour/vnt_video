# Build brief: 2026-12-24-2a3b-by-33

Question `amc_practice_amc8_mixed_template:c1-294` (level 4). Answer **3** (index 2, third choice: 2739, 2838, 2937). Variant answer **7** (5A1B with A + B = 6).
Nearest by wording: `2026-12-14-two-clue-digits` (only the test for 11 is shared). Cousins: `2026-11-19-2a3b4c-by-9` (looks alike, publish far apart) and
`2026-12-24-smudged-47ab-by-99` (same block cut; its tiles and block chips can be reused).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y ~ 860, maths >= 48 px,
badge "AMC 8-style", both pauses `Countdown seconds={5}`, chime at the END of each reveal line. No bank figure: digit tiles only, nothing to scale.

Prompt (verbatim): "The four-digit number \(2A3B\) is divisible by \(33\). How many such numbers are there?"
Choices, in order: 1, 2, 3, 4, 6.

**Letter collision:** A and B are the hidden digits. The choices are five value chips WITHOUT letters, everywhere. Known digits grey, A and B violet.

## Not on screen too early
- `33 = 3 x 11` not before sol1-eleven L0. A + B = 16 not before L4; no full number (2739 ...) before sol1-count L3; pairs only as read in L1, without a counter.
- 3 as the count (or a tick on its chip) not before sol1-count L2. The digit 3 in the tile 2A3B is fine.
- Variant: `A + B = 6` not before variant-answer L1, 7 not before L3.

## Scenes
- **intro**: four tiles `2 _ 3 _`, the gaps with "?" flaps.
- **question**: L0 prompt card and value chips come up. L1 flaps turn to A and B. L2 marks "divisible by 33" and "How many". L3 chips pulse as read.
- **asked**: L0 a 0-9 strip under A and under B. L1 a bar cut into equal pieces labelled 33 (no count of pieces), "nothing left over".
- **try1**: prompt card, chips, countdown.
- **sol1-eleven**: L0 `33 = 3 x 11`, two test cards. L1 arcs: tiles 1 and 3 above, 2 and 4 below. L2 "differ by 0, 11, 22, ...". L3 `2 + 3 = 5` and `A + B`. L4 chips 5, 16, 27. L5 `5 - 11 < 0`; `9 + 9 = 18`, 27 crossed.
- **sol1-three**: L0 `2 + A + 3 + B`. L1 `5 + 5 = 10`, cross, chip 5 goes grey. L2 `5 + 16 = 21 = 3 x 7`, tick.
- **sol1-count**: L0 `A + B = 16`; the A strip goes grey below 7. L1 rows (7, 9), (8, 8), (9, 7). L2 `3`, chip green, confetti. L3 rows turn into 2739, 2838, 2937.
- **sol2**: L0 `100 = 99 + 1`, `99 = 3 x 33`. L1 tiles split into blocks `2A` and `3B`. L2 `2A + 3B` as block chips (not a product: draw them as tiles). L3 `20 + A + 30 + B = 50 + A + B`.
  L4 range bar 50 to 68, tick at 66 lights up. L5 `A + B = 16`. L6 "for 11, 33, 99".
- **traps**: L0 `6`: `A + B = 5`. L1 the pairs 05 14 23 32 41 50; "11: pass", "3: fail". L2 `2`: 8, 8 ticked. L3 `1`: 7, 9 and 9, 7 light up. L4 `4`: 6 and 10, cross on 10.
- **variant**: tiles `5 A 1 B`, "divisible by 33. How many?" **try2**: same card.
- **variant-answer**: L0 `50 + A + 10 + B = 60 + A + B`. L1 range bar 60 to 78, tick 66, `A + B = 6`. L2 A strip lights 0 to 6, B under it 6 to 0. L3 `7`.
- **recap**: L0 "33: pass 3 and pass 11". L1 "clues first, then count". L2 `<SignOff start={at(scene, 2, 0.6)} text="Keep on puzzling!" />`.

## Traps in one line each
1: finds 8, 8 and stops. 2: thinks A and B must differ. 4: lets in 6 and 10. 6: keeps A + B = 5, passes 11 but fails 3. (The bank gives no notes.)

## Thumb
Chip "AMC 8 Practice", hook **"What's Hiding Here?"** ("Hiding" red); figure: tiles `2 ? 3 ?` with a "divides by 33" tag. No digits in the gaps, no 3 x 11, no counts.
