# Builder brief: 2026-11-19-multiples-3-no-digit-3

Question `amc_practice_amc8_mixed_template:c1-437` (no bank figure). Answer **C = 53**. Variant (no digit SEVEN) answer **55**.
`narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean). Don't change maths or meaning; list any
reworded line. Line numbers are 0-indexed within each scene (L0 = first line). `caption_digits: true` plus a `captions` map
for "00" / "07". 50 lines. Hook pattern: trap-first (trap 66 = choice E, not adjacent to C).

Choices (letters fixed): A 13, B 52, C 53, D 54, E 66.

## Global rules
- **Central object: the multiples board.** All 66 multiples of 3 as tiles, 11 columns × 6 rows, row-major:
  row 1 = 3 … 33, row 2 = 36 … 66, row 3 = 69 … 99, row 4 = 102 … 132, row 5 = 135 … 165, row 6 = 168 … 198.
  Tiles ~140 × 100 px, numbers ≥ 52 px, board fits x 120–1800, y 140–820. Reuse it in sol1 and traps (shrink when needed).
  Tiles with a digit 3 get a red strike when said, NOT before. Each struck tile's 3 digit(s) glow amber (`#f5a524`).
- **Never show 53** outside the choice row before `sol1-count` L3. **No survivor countdown** (66 → … → 53 would pass 54 and 53).
  Only a "crossed out" tally is allowed, and only with numbers said: 7 (after `sol1-ones` L4), 7 + 7 (sol1-tens L2),
  14 − 1 = 13 (sol1-count L1). Never show 52 or 14 as "survivors".
- **Never show 55** (or 11, or the variant lists) before `variant-answer`. The variant answer appears only on `variant-answer` L7.
- No "mod", no ≡, no "!", no floor brackets. Use "×", "−", "+". Remainders as words ("remainder 0").
- Stage above y ≈ 860. Maths ≥ 48 px. Red `#ef4343` only for strikes, ✗ and trap cards; green `#21c45d` for the answer.
- Team colours (sol2 + variant): remainder-0 team primary `#0cc281`, remainder-1 team secondary `#7b61ff`, remainder-2 team amber `#f5a524`.
- SFX: soft chime at the END of `sol1-count` L3 and `variant-answer` L7; tick per second on both pause cards.
- No geometry: nothing on screen is measurable, so no off-scale concern.

## intro (1 line) — chapter "The question"
- L0: from frame 0, the full multiples board (all 66 tiles, no strikes) with title chip "multiples of 3, 1 to 200" and a
  badge "66 multiples". On "Stop there, and the trap wins" the 66 badge gets a red ✗ stamp. Shown: 66, 3, 200 (all said).
  Don't strike or highlight any tile.

## question (3 lines)
- L0: question card: "How many multiples of 3 from 1 to 200 have no digit 3?" (board shrinks behind / to the side).
- L1: choice row A 13 · B 52 · C 53 · D 54 · E 66, each chip highlights as it's said.
- L2: name line; keep the card, nothing new.

## asked (2 lines)
- L0: tiles 12 and 42 with green ✓ "in"; a rule chip "has a 3 → out".
- L1: tiles 36 and 135 with red ✗ "out" (their 3 glows amber); goal chip "Count the survivors".

## try1 (pause, hold 5) — PauseCard (`<Countdown seconds={5}>`), question card + choices visible.

## sol1-all — chapter "Solution 1: count, then take away" (2 lines)
- L0: board returns full size; plan chip "1. count all  2. cross out the 3s".
- L1: row `3 \times 66 = 198` under the last tile (198 highlights), then a ghost tile 201 with ✗ "too big"; badge "66 multiples".

## sol1-ones (5 lines)
- L0: chip "3 in the ones place"; tile 3 highlights.
- L1: arrow "+30" ✓ from 3 to 33; small grey side chips "+10 ✗" and "+20 ✗" (no resulting numbers: they aren't said).
- L2: strike 3, 33, 63, 93 one by one (red), with "+30" hop arrows between them on a side list.
- L3: strike 123, 153, 183.
- L4: ghost 213 ✗ "too big"; tally "7".

## sol1-tens (3 lines)
- L0: chip "3 in the tens place"; strike 30, (33 is already struck: give it a second strike line, no digit badge), 36, 39.
- L1: strike 132, 135, 138.
- L2: `4 + 3 = 7`; tally "7 + 7"; chip "hundreds digit 3? none up to 200".

## sol1-count — chapter "Solution 1: don't count twice" (4 lines)
- L0: tile 33 pulses, two labels "ones list" + "tens list" point at it.
- L1: row `7 + 7 - 1 = 13` (build term by term; −1 labelled "33"). The 13 struck tiles now listed small:
  3, 30, 33, 36, 39, 63, 93, 123, 132, 135, 138, 153, 183.
- L2: row `66 - 13 = \;?` (the result slot is a "?").
- L3: "?" becomes **53** → answer reveal (strong motion beat): choice row returns, C 53 gets the green `Answer` badge.
  The 53 unstruck tiles brighten green. Chime at line end.

## sol2-teams — chapter "Solution 2: digit teams" (4 lines)
- L0: rule card "multiple of 3 ⇔ digits add to a multiple of 3". No example numbers (none are said).
- L1: digit tiles 0–9 in a row; the 3 tile drops out (✗); "9 digits left".
- L2: digits slide into three team boxes as said: remainder 0 {0, 6, 9}, remainder 1 {1, 4, 7}, remainder 2 {2, 5, 8}.
- L3: ghost "3" flies out of the remainder-0 box; "3 · 3 · 3" chips under the boxes.

## sol2-count (8 lines)
- L0: two-slot number `_ _` (tens, ones); example `07`; under the tens slot "9 choices".
- L1: tens slot = 4 (remainder-1 team colour) → the remainder-2 team box {2, 5, 8} lights for the ones slot. Shown: 4, 2, 5, 8, 3.
  Don't show digit sums (not said).
- L2: the tens slot steps through the other team colours (no specific digits named: show team colours, not new numbers),
  each time one team box lights; chip "3 choices".
- L3: row `9 \times 3 = 27`; tile `00` struck "not from 1 to 200"; `27 - 1 = 26`; label "1 to 99: 26".
- L4: three-slot `1 _ _`; "+1" tag on the leading 1.
- L5: a different team lights (shifted); `9 \times 3 = 27`; label "100 to 199: 27".
- L6: tile 200: `2 + 0 + 0 = 2` ✗; row `26 + 27 = 53` (53 green; the answer is already revealed).
- L7: chip "Works because the teams are even (3 · 3 · 3)".

## traps — chapter "Common traps" (5 lines). Trap cards: red border + ✗, one per line, value big.
- L0: card E `66`: "counted, never crossed out" (board, no strikes).
- L1: card A `13`: "counted the numbers WITH a 3" (the 13 struck tiles highlighted); "opposite question".
- L2: card B `52`: 33 tile shown twice; row `66 - 14 = 52` with `7 + 7 = 14` above it.
- L3: card D `54`: tile `00` kept (not struck); row `27 + 27 = 54`.
- L4: habit card (neutral): "On two lists? Cross it out only once."

## variant — chapter "Your turn: no digit seven" (1 line)
- L0: card "How many multiples of 3 from 1 to 200 have no digit 7?" No choices, no board strikes.

## try2 (pause, hold 5) — PauseCard (`<Countdown seconds={5}>`) with the variant card visible.

## variant-answer (8 lines)
- L0: team boxes without 7: remainder 0 {0, 3, 6, 9} (4), remainder 1 {1, 4} (2), remainder 2 {2, 5, 8}; "4 vs 2: uneven".
- L1: ghost tiles 7 ✗, 17 ✗ ("not multiples"), then 27 ✓; "+30".
- L2: board (same 66 tiles, fresh, no old strikes): strike 27, 57, 87, 117, 147, 177; tally "6".
- L3: strike 72, 75, 78.
- L4: strike 171, 174; 177 (already struck) gets a second strike line, no digit badge; "6 more".
- L5: row `6 + 6 - 1 = 11` (−1 labelled "177").
- L6: row `66 - 11 = \;?` (result slot "?").
- L7: "?" → **55** green answer badge; chime at line end. 55 must not appear before L7.

## recap — chapter "Recap" (2 lines)
- L0: card: "Count everything → cross out the ones that break the rule" + second row "On two lists? Only once."
- L1: `<SignOff start={at(scene, 1, 0.1)} text="Keep an eye out for sneaky 3s!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"Spot the Sneaky 3s"** (never a choice value, never 66 or 53).
- Figure: a big slice of the board (first two rows, 3 … 66, 22 tiles) with the 3-digits glowing amber on 3, 30, 33, 36, 39, 63
  and a red "?" badge. No strikes count, no totals, no choices, no captions.

## meta.json (videos/2026-11-19-multiples-3-no-digit-3/meta.json)
- title (60 chars): `The Sneaky 3s Hiding in Multiples of 3 | AMC 8 Number Theory`
- description:
  ```
  How many multiples of 3 from 1 to 200 have no digit 3 anywhere?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on multiples of 3 and digits, solved by counting and crossing out, plus a digit-sum shortcut. (Level 5 of 5)
  Vantee lists every multiple of 3, hunts down the ones with a 3, then sorts digits into teams for a faster count.
  Then try the variant: multiples of 3 with no digit 7.

  <chapter lines from tts.py>
  ```
- pinned_comment: `How many multiples of 3 from 1 to 200 have no digit 3: 13, 52, 53, 54 or 66? Comment your answer before you watch the solution!`
- created `2026-11-19`, question_id `amc_practice_amc8_mixed_template:c1-437`, posts `[]`, no status.
