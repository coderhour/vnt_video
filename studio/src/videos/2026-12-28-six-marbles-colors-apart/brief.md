# Build brief: 2026-12-28-six-marbles-colors-apart

Question `amc_practice_amc10_counting_template:c1-796` (AMC 10, level 4). Answer **1/3** (choice D, index 3; 30 good rows of 90).
Variant (2 red, 2 blue, 1 green, 1 yellow) answer **7/15** (84 of 180).
Parent: `2026-12-01-twin-cards-apart` (rows of cards 1,1,2,2,3,3,4,4; copy its Composition.tsx and adapt).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of
each reveal line (sol1-sum L1, sol2-red L3, variant-ans L4). The bank has no figure.

Prompt (verbatim): "A bag has \(2\) red, \(2\) blue and \(2\) green marbles. All six are drawn one at a time at random without
replacement. What is the probability that no two marbles drawn one right after the other are the same color?"
Choices: A \(\frac{8}{45}\), B \(\frac{4}{15}\), C \(\frac{3}{10}\), D \(\frac{1}{3}\), E \(\frac{2}{5}\).

## What differs from the parent
- Marbles instead of cards, 6 items and THREE pairs (parent: 8 and four), a probability instead of a count.
- Sol 1 has one step fewer: 90, 30, 12, 6. The signs are - + - (parent: - + - +). Extra last step: 30/90 = 1/3.
- Sol 2 is new: a two-path draw tree. Drop the parent's gap / "sort by touches" / "drop the 4s" scenes.
- Traps and variant are new. The parent's running-total ladder is not used.
- Leftovers to remove: cards, the number 4 pair, 2520, 630, 180 as a two-pair count, 1080, 240, 864, 246, "eight", choice letters.

## Visual vocabulary
- **Marble**: circle r 56 px, letter inside (R, B, G, Y; 52 px white bold, Y in `#333`), so colour is never the only cue.
  R `#e5484d`, B `#3b82f6`, G `#22a55b`, Y `#f5c518`. Trap marks also use red, so mark a touch with a dark `#333` bracket + red X.
- **Row of six**: marble i (0..5) centre x = 170 + 170 i, y = 240 (x 114..1076). Small order numbers 1st..6th under it (28 px, decoration).
- **Glued piece**: two marbles moved so their circles touch (centres 112 px apart) inside one rounded outline 240 x 128.
- **Right panel**: x 1200..1880, KaTeX rows, `\dfrac`. Sol 2 uses the full width instead (coordinates below).

## Not on screen too early
- Before sol1: only 90, 3 x 30 and 0 (intro). No 36, 12, 6 or 30/90.
- 1/3 as the answer (tick on D): not before sol1-sum L1. L0 ends on `= 30` good rows.
- In sol2, 1/3 appears as a branch chance on sol2-red L1: keep it on its branch, no box. The total: `4/15 + 1/15 = 5/15` then `= 1/3` on L3.
- 84 not before variant-ans L3, 7/15 not before L4. 36/90 = 2/5 not before traps L0.

## Scenes
- **intro**: from frame 0 the row R B G R G B (a good row). L0 right panel `90 - 3 \times 30 = 0`, red "?" by the 0. L1 five green ticks, one per neighbour gap.
- **question**: L0 name line over the question card. L1 a bag with R R B B G G inside, each pair pulsing as read. L2 marbles leave the bag one by one into
  the row slots, R B G R G B, none returning. L3 underline "one right after the other" and "same color". L4-L5 choice chips light as read.
- **asked**: L0 row with order numbers 1-6. L1 arcs join the two R, the two B, the two G; tag "never touch".
- **try1**: question + choices + countdown.
- **sol1-total**: L0 pill "All rows - bad rows". L1 marbles get subscripts R1 R2 B1 B2 G1 G2; `6! = 720`. L2 each twin pair swaps in turn,
  `\div 2 \div 2 \div 2`. L3 `\dfrac{720}{8} = 90`. L4 one colour row with "8 orders" beside it, tag "all 90 equally likely", so `chance = good rows / all rows`.
- **sol1-glue**: L0 the reds slide together. L1 five pieces [R R] B B G G. L2 `5! = 120`, `\div 2 \div 2 = \div 4`, ticks on the blue and green pairs,
  `\dfrac{120}{4} = 30`. L3 chips "reds touch 30", "blues touch 30", "greens touch 30".
- **sol1-fix**: L0 `90 - 3 \times 30 = 0` with the intro's "?". L1 row G R R B B G flashes inside BOTH the reds and blues chips. L2 pieces [R R] [B B] G G.
  L3 `\dfrac{4!}{2} = 12`, pairs list RB, RG, BG, `3 \times 12 = 36`. L4 row R R B B G G with tally "-3, +3". L5 tally "-1"; three pieces, `3! = 6`.
- **sol1-sum**: L0 `90 - 90 + 36 - 6 = 30`, term by term, sign strip - + -. L1 `\dfrac{30}{90} = \dfrac{1}{3}` boxed, tick on D.
- **sol2-start**: tree left to right. Node centres: R (180, 450), B (520, 450), upper branch G (900, 260), lower branch R (900, 640). A "left in the bag" tray at the
  bottom (y 780). L0 R lands, tray R B B G G. L1 tray: the 4 non-red marbles ringed; edge label `4/5`. L2 B lands, tray R B G G. The tray's B gets an X.
  L3 the two edges grow: `2/4` to G (above the edge), `1/4` to R (below the edge).
- **sol2-green**: lower branch dims. L0 tray R B G. L1 G crossed, edge `2/3` from (900, 260) to a slot at (1240, 260) showing R (B works too: small "or B").
  L2 the last two slots (1400, 260), (1560, 260) fill with B, G: row R B G R B G; tag "always safe". L3 under the branch (y 380) `\dfrac45 \cdot \dfrac24 \cdot \dfrac23 = \dfrac{4}{15}`.
- **sol2-red**: upper branch dims but keeps 4/15. L0 tray B G G. L1 three mini rows (marbles r 26, y 580 / 645 / 710, from x 1100) right of the node: G B G tick, B G G X, G G B X; label `1/3`.
  L2 (y 780, tray gone) `\dfrac45 \cdot \dfrac14 \cdot \dfrac13 = \dfrac{1}{15}`. L3 both branches lit, `\dfrac{4}{15} + \dfrac{1}{15} = \dfrac{5}{15} = \dfrac13` boxed.
  L4 pill "few marbles? follow the draws".
- **traps**: one card at a time. L0 E `90 - 90 + 36 = 36`, `36/90 = 2/5`, missing `- 6` in red. L1 B the mini tree, lower branch missing. L2 A `\dfrac{4}{15} \cdot \dfrac23 = \dfrac{8}{45}`.
  L3 row R B G R B G, last two ticked, the second 2/3 crossed out. L4 C `\dfrac45 \cdot \dfrac34 = \dfrac35` (3 of the 4 left are not blue; also 2/5 + 1/5),
  then `\dfrac35 \cdot \dfrac12 = \dfrac{3}{10}`. L5 mini tree, `2/3` on the green path's end, `1/3` on the red path's end.
- **variant**: marbles R R B B G Y in a bag. L1 the question text. **try2**: same card + countdown.
- **variant-ans**: L0 `\dfrac{6!}{2 \cdot 2} = \dfrac{720}{4} = 180`. L1 [R R] B B G Y: `\dfrac{5!}{2} = 60`; blues `60`. L2 [R R] [B B] G Y: `4! = 24`.
  L3 `180 - 120 + 24 = 84`. L4 `\dfrac{84}{180} = \dfrac{7}{15}` boxed.
- **recap**: L0 glued [R R] piece. L1 sign strip - + - over "one pair, two pairs, three pairs". L2 `<SignOff text="Now go try the variant again without me!" />`.

## Traps in one line each
A 8/45: green path x 2/3 once too often · B 4/15: green path only, misses R B R · C 3/10: 3/5 cut in half · E 2/5: 36/90, no final - 6 (bank note).

## Thumb
Chip "AMC 10 Practice", hook **"Keep Twins Apart?"** ("Apart?" red). Figure: a big row R G B B R G with a bracket under the touching B B (the only touch), the bag behind it.
No fractions, no 90, no choices.

## As built (Composition.tsx)
- Choices (w 230, y 710) and the question card show from the start of `question` L1 (card + chips by frame ~100); chips light as read. Bag at x 1380-1820.
- Pause scenes: card, row R R B B G G, chips (try1), countdown at (1560, 610).
- sol1-fix: chips reds/blues touch 30 in L0-L1, tally (-3, +3, -1) at x 1080, y 300. sol1-sum: sign dots one/two/three pairs under the terms.
- sol2-red: mini rows use r 36 marbles with letters; L3 total box moved to (1000, 640); pill at (1000, 500).
- traps: one card at a time (E, B, A+row, C+fork); chip struck at the end of each card; `\cancel` on the wrong factor (A: 2/3, C: 1/2).
- Voice rewords: "good rows" -> "good ones" in sol1-sum L0 and variant-ans L3 (the TTS check heard "rose").

## After review
- Question card + chips (y 680, h 160) come up in the intro L1 (frame ~175); card top 122. Row at y 500 in the intro.
- sol2-red L3: both branches lit, 4/15 and 1/15 at their ends, total box between them (1000, 385), pill at (1000, 745).
- variant-ans writes `6! ÷ 2 ÷ 2`, `5! ÷ 2` on one line. Trap chips are struck on the key word.
