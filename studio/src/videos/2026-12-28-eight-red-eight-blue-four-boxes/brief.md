# Build brief: 2026-12-28-eight-red-eight-blue-four-boxes

Question `amc_practice_amc10_counting_template:c1-287` (level 4). Answer **B = 85** (index 1). Variant (6 red, 10 blue) answer **68**.
Parent: `2026-12-14-apples-oranges-split` (3 kids, 6 apples + 6 oranges, 4 pieces each, answer 19).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line
(sol1-join L6, sol2 L8, variant-answer L5). `caption_digits` is on, plus a `captions` map. The bank has no figure.

Prompt (verbatim): "Eight identical red balls and \(8\) identical blue balls are put into \(4\) different boxes so that each box holds exactly \(4\) balls. In how many ways can this be done?"
Choices: A \(35\), B \(85\), C \(91\), D \(125\), E \(165\).

## What differs from the parent
- 4 boxes, not 3 kids; red and blue balls, not fruit. No names, no "Ann", no apples, oranges, bowl or snack anywhere.
- Solution 1 is NEW: two pairs of boxes and a mirror list 1 2 3 4 5 4 3 2 1 (the parent lists by Ann's apples; four boxes would need a list of lists).
- Solution 2 is the parent's idea with THREE dividers, 11 spots, 20 bad ways per box (the parent shows two dividers and 3 bad ways per kid).
- Traps 91, 125 and 35 are new. The parent's multiply traps (784, 49) don't exist here.
- Variant 6 red + 10 blue (parent's: 5 apples + 7 oranges).

## Shared visual
- Ball: circle r = 30, red `#d94a4a` or blue `#3b82f6`, small white highlight. Box: rounded 2 x 2 tray, slots 80 px, gap 10, outer 200 x 200, tag 1, 2, 3, 4 under it
  (tags are names of the boxes, 48 px grey, so they never read as counts). Reds fill top-left, top-right, bottom-left, bottom-right; blues take the rest.
- Full-size row: box centres x = 420, 780, 1140, 1500, y = 520. Small row (scale 0.6) at the top, y = 170, same spacing order.
- Pairs (sol1-pair, sol1-join): violet bracket "left pair" around boxes 1 and 2, amber bracket "right pair" around 3 and 4.
- A missing ball is a dashed ghost slot with "−1" or "−4", never a drawn ball. Trap cards: `#ef4343` border and a cross, so they don't read as red balls.

## Not on screen too early
- Before sol1-forced: only full piles and EMPTY boxes. No filled box, no "4 − reds", no dividers, no "0 to 4".
- Reds and blues never drawn as "blues are forced" before sol1-forced L1; the limit not before sol1-limit L0.
- 85 or a tick on B not before sol1-join L6 (L5 shows `30 + 25 + 30 = ?`). In sol2, 85 not before L8 (L7 shows `165 − 80 = ?`).
- 165 as a result not before sol2 L2. The other choices only on the choice row until traps.
- Variant: no numbers but 6, 10, 4 on the variant and try2 cards; 68 not before variant-answer L5 (L4 shows `84 − 16 = ?`).

## Scenes
- **intro** L0: a pile of 8 red balls (left), 8 blue balls (right), four empty boxes in the full-size row, from frame 0. Piles at y = 200, nothing dropped in.
- **question**: L0 full prompt card and choice row both in (up by ~8 s), boxes and piles shrink to the middle. L1 marks "Eight identical red balls" and "8 identical blue balls".
  L2 marks "4 different boxes", "exactly 4 balls"; the slots pulse. L3 marks "In how many ways". L4 each choice chip lifts as read.
- **asked**: L0 two reds swap places, tag "same". L1 one red in box 1, then a second picture with it in box 2, a "different" tag between them (other slots empty).
  L2 `4 × 4 = 16`, `8 + 8 = 16`, tick "none left over".
- **try1**: card, choices, countdown.
- **sol1-forced**: L0 the red pile lights up, the blue pile dims. L1 one red drops in box 1, then 3 blues lock into its slots; `4 − 1 = 3`. L2 row `blues = 4 − reds`, red to blue arrow with a lock.
  L3 `16 − 8 = 8` with a tick next to the blue pile. L4 blue pile greys out; amber pill "a catch!".
- **sol1-limit**: L0 box 1 with 4 reds and a 5th floating above, ghost slot "−1", cross "impossible". L1 rule card "each box: 0 to 4 reds" and "four amounts add to 8".
- **sol1-pair**: L0 brackets left pair and right pair. L1 only the left pair stays lit; an empty table with columns "reds in the pair" (0 to 8) and "ways". The heads 0 to 8 may be there at once; the ways fill in as spoken.
  L2 0 -> 1; 1 -> 2 with chips `0 + 1`, `1 + 0`. L3 2 -> 3 with chips `0 + 2`, `1 + 1`, `2 + 0`; 3 -> 4 with chips `0 + 3`, `1 + 2`, `2 + 1`, `3 + 0`.
  L4 4 -> 5, chips `0 + 4`, `1 + 3`, `2 + 2`, `3 + 1`, `4 + 0`. L5 `0 + 5` and `5 + 0` flash and are crossed; the chips `1 + 4`, `2 + 3`, `3 + 2`, `4 + 1` stay; 5 -> 4.
  L6 6 -> 3 (`2 + 4`, `3 + 3`, `4 + 2`), 7 -> 2 (`3 + 4`, `4 + 3`), 8 -> 1 (`4 + 4`).
- **sol1-join**: table across the screen, ten columns: a label column centred at x = 220, then reds 0 to 8 at x = 400 + 170k (k = 0..8, last 1760). Rows: "left pair" reds y = 330, ways y = 430.
  L0 the 3 column lights (violet) and the 5 column lights (amber); `3 + 5 = 8`. L1 their ways: `4 × 4 = 16`; one left chip fans out to all four right chips. L2 a dashed mirror line through the 4 column (x = 1080); arcs join 0-8, 1-7, 2-6, 3-5.
  L3 a new row y = 560: 1, 4, 9, 16, 25 as spoken, then 16, 9, 4, 1 on "back down"; each is `ways × ways`. L4 brackets under the first four and the last four: 30 and 30.
  L5 `30 + 25 + 30 = ?`. L6 `= 85`, chip B green, the strong beat.
- **sol2**: L0 "0 to 4" on the rule card struck out. L1 a row of 11 spots, x = 460 + 100k (k = 0..10), y = 420: 8 reds and 3 violet bars, e.g. `RR|RRR|R|RR`, box tags 1 to 4 under the groups (no group counts); the bars hop once.
  L2 `(11 × 10 × 9) / 6 = 165` with `\dfrac`; small note `6 = 3 × 2 × 1 orders of the dividers`. L3 box 1 with 5 reds, one spilling over its rim; 3 reds beside it. L4 the 3 loose reds can fly to any box, box 1 too; a row of 6 spots with 3 reds and 3 bars.
  L5 `(6 × 5 × 4) / 6 = 20`, "20 bad" tag on each box. L6 two boxes with 5 reds each, `5 + 5 = 10`, `10 > 8`, cross. L7 `4 × 20 = 80`, `165 − 80 = ?`. L8 `= 85`, green. L9 pill "Long list? Count all, remove the bad ones."
- **traps** (choice row visible, the chip lifts with its card): L0 E: box with 8 reds and ghost "−4". L1 D: `165 − 2 × 20 = 125`, boxes 1 and 2 crossed off, 3 and 4 marked "still bad".
  L2 C: `165 − 80 + 6 = 91`, six short links joining the four boxes. L3 the 6 is struck; the two 5-red boxes from sol2 L6 again. L4 A: 8 reds in a row, 7 gaps, 3 bars in gaps: `(7 × 6 × 5) / 6 = 35`, tags "no limit" and "every box has a red".
- **variant**: card "Six identical red balls and 10 identical blue balls are put into 4 different boxes so that each box holds exactly 4 balls. In how many ways can this be done?" No choices. L0 piles of 6 red and 10 blue. L1 the slots pulse. **try2**: same card and countdown.
- **variant-answer**: L0 "each box: 0 to 4 reds", "add to 6". L1 9 spots (6 reds, 3 bars), `(9 × 8 × 7) / 6 = 84`. L2 box with 5 reds, the last red flies to each of the four boxes in turn (its own box too): 4. L3 `4 × 4 = 16`. L4 `84 − 16 = ?`. L5 `= 68`.
- **recap**: L0 "Place one color. The other is forced." with the red to blue lock. L1 "No box holds more of one color than its total." L2 `<SignOff text="You have got this!" />`.

## Traps in one line each
A 35: no limit, but every box gets a red (7 choose 3) · C 91: adds back 6 for pairs of boxes that can't both be over (`165 − 80 + 6`) · D 125: bad ways of only two boxes removed · E 165: no limit at all.

## Thumb
Chip "AMC 10 Practice", hook **"Which Colors Go Where?"** ("Where?" red). Figure: four empty 2 x 2 trays in a square, a loose heap of 8 red and 8 blue balls below. No filled tray, no dividers, no counts of ways.

## As built (differences from the plan above)
- Pair/join table: rows at y 316 (reds), 392 (ways), chips from y 466 (pitch 60), squares row y 490; brackets and "left pair"/"right pair" labels sit beside the small box row at the top.
- sol1-join L1 shows a 4 x 4 dot grid (left ways x right ways) instead of the chip fan; sol2 L2 reads `11 x 10 x 9 ÷ 6 = 165` inline (no \dfrac); L5 and variant-answer use `\binom{6}{3}` / `\binom{9}{3}`.
- Traps C: six red links between four boxes in a square; the "+ 6" is shown as a struck "add back 6" chip, the true equation stays unstruck.
