# Build brief: 2026-12-28-husbands-apart-from-wives

Question `amc_practice_amc10_counting_template:c1-408` (AMC 10, level 4). Answer **B = 13,824** (index 1). Variant (three couples and one friend, 7 places) answer **1,968**.
Parent: `2026-11-30-four-couples-apart` (same four couples in a row of 8, asked as a probability, answer 12/35). Same people, glue blocks, ledger and letter tiles.
`narration.json` (58 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Four married couples stand in a row of \(8\) places. No husband stands next to his own wife. How many orders are possible?"
Choices: A \(13{,}440\), B \(13{,}824\), C \(17{,}280\), D \(24{,}024\), E \(40{,}320\).

## What differs from the parent
- They ask for a COUNT. No probability anywhere: remove 12/35, 24/70, "÷ 576", 1/3, 3/7, 16/35, 1/2, 2/21, 1/105, "P =", the four "1/4" pills and the 0-to-1 running-total track.
- People STAND in 8 places: replace the chairs by floor spots, and the words chair / seat / sit by place / order / stand.
- New: intro, sol1-four tally, sol1-end (cancel, 13,824), sol2 ends with x 16, all trap cards, the variant (the parent's was three couples in six chairs), sign-off.
- The only fraction is "about 1/3 of all orders" (sol1-end L3).

## Not on screen too early
- 13,824 as a result, or a tick on B: not before sol1-end L2 (it is only an unmarked chip until then). 864 not before sol2-glue L3.
- The intro shows no number of orders. "fewer than half" not before sol1-end L3.
- question L3 pulses all five chips left to right; no chip gets special treatment.
- Trap labels (what each wrong choice means) only in traps. 40,320 and 17,280 appear in solution 1 as ledger numbers: don't link them to chips there.
- 1,968 not before variant-answer L4. The variant and try2 cards show no choices and no answer.

## Shared figure: the row
- 8 floor spots (flat grey ellipses, 120 wide), centers x = 330, 510, 690, 870, 1050, 1230, 1410, 1590, y = 560; people = circles r = 42 at y = 490.
- Left-panel version for the solutions: centers x = 120 + 95i (i = 0..7), y = 330, circles r = 36 (gap 23 between neighbors, so they never touch). Right panel x 920-1880.
- Couple colors: A teal `#0cc281`, B purple `#7b61ff`, C amber `#f59e0b`, D blue `#3b82f6`. Label: the letter; husband = solid fill with white letter, wife = white fill with
  colored ring and letter, with a small legend "solid = husband, ring = wife" on the question card. Green / red stay for good / bad.
- Good sample order (no couple adjacent): A B C A D B D C. Bad sample: A A B C D B D C (only couple A together). A and B both together, C and D split: A A C B B D C D.
- Glued block = rounded capsule in the couple color around two neighbors, with a small flip arrow above it.

## Scenes
- **intro**: the good sample order from frame 0. L0 a thin arc joins each husband to his wife, couple by couple. L1 a bar for "all orders" with a mark at the middle and "more or fewer?"; no fill.
- **question**: card and all five chips in on L0 (by frame 240). L1 people walk onto the 8 spots. L2 highlight "No husband stands next to his own wife", then "How many orders". L3 pulse the chips.
- **asked**: L0 two people swap places, tag "new order". L1 the good sample with 4 small green ticks, one per couple. **try1**: pause card with question and chips.
- **sol1-total**: L0 the numbers 8 7 6 5 4 3 2 1 under the spots with x between. L1 `8! = 40{,}320`, top row of the ledger (right panel, stays for all of solution 1).
- **sol1-plan**: L0 `good = all - bad`. L1 the bad sample, red bracket under A A.
- **sol1-one**: L0 capsule closes around A A. L1 seven items, `7! = 5040`. L2 flip arrow turns, `2 x 5040 = 10{,}080`, small capsules B, C, D appear with the same count.
  L3 `4 x 10{,}080 = 40{,}320`, ledger row `- 40{,}320` red, the two equal numbers marked, badge "?!". Don't write 0.
- **sol1-overlap**: A A C B B D C D with two capsules. L0 two red "-1" tallies, "for A" and "for B". L1 a green "+1", pill "Inclusion-exclusion".
- **sol1-two**: L0 six items, `6! = 720`, then `720 x 2 x 2 = 2880` with the two flips. L1 chips AB AC AD BC BD CD, `6 x 2880 = 17{,}280`, ledger "+ 17,280" green.
- **sol1-three**: tally for an order with exactly three couples together, A A D B B C C D. L0 start "1", three "-1", three "+1". L1 one more "-1" -> 0; `5! x 8 x 4` labelled
  "2 x 2 x 2 flips" and "ABC ABD ACD BCD". L2 `= 3840`, ledger "- 3,840" red.
- **sol1-four**: A A B B C C D D. L0 tally `1 - 4 + 6 - 4 = -1` labelled counted / singles / pairs / triples. L1 "+1"; `4! x 16 = 384` with "2 x 2 x 2 x 2 flips"; ledger "+ 384" green.
- **sol1-end**: L0 full ledger as five right-aligned rows with signs. L1 strike 40,320 and - 40,320; `17{,}280 - 3{,}840 + 384` stays, no result yet. L2 `= 13{,}824`, B green, chime.
  L3 the intro's bar comes back and fills to 0.343 (just over a third, left of the middle mark), "fewer than half".
- **sol2-letters**: L0 solid and ring circles both turn into plain letter tiles. L1 a word, B A C D A C B D. L2 `8! / (2·2·2·2) = 2520` words (dfrac). L3 the word fans out into a 4 x 4 grid of
  16 small orders (each couple swapped or not). L4 `good orders = good words x 16`.
- **sol2-glue**: table "couples glued / words for one choice / choices". L0 `7! / (2·2·2) = 630`. L1 `6!/(2·2) = 180`, `5!/2 = 60`, `4! = 24`. L2 `2520 - 4 x 630 + 6 x 180`.
  L3 `- 4 x 60 + 24 = 864`. L4 `864 x 16 = 13{,}824`, tick, chime. L5 pill "smaller numbers, flips at the end".
- **traps**: one card per choice. L0 E: `8!`, "rule ignored". L1 C: `40{,}320 - 40{,}320 + 17{,}280`, "stopped after the pairs". L2 on card C: A A D B B C C D, tally `1 - 3 + 3 = 1`, "still counted as good".
  L3 A: `17{,}280 - 3{,}840 = 13{,}440`, "last step skipped (+ 384)". L4 D: one word -> 16 orders. L5 `24{,}024 \div 16 = 1501.5`, "not a whole number of words". Strike the idea or chip, never an equation.
- **variant**: 7 spots, centers x = 420 + 180i (i = 0..6), y = 560; couples A, B, C and a grey friend F, order A B F C A B C (no couple together). L0 card and people. L1 highlight the rule and "How many orders". **try2**: pause with the variant card.
- **variant-answer**: ledger on the right. L0 `7! = 5040`, F marked "never glued". L1 `6! x 2 x 3 = 4320`, "- 4,320". L2 `5! x 4 x 3 = 1440`, chips AB AC BC, "+ 1,440".
  L3 four items: three capsules and F, `4! x 8 = 192`, "- 192". L4 `5040 - 4320 + 1440 - 192 = 1968`, chime.
- **recap**: L0 a glued capsule, "Keep them apart? Glue them, count the bad orders." L1 `- singles + pairs - triples + ...` "to the end". L2 `<SignOff text="See you at the next one!" />`.

## Traps in one line each
A 13,440: skips the last + 384 · C 17,280: stops after the pairs · D 24,024: no known slip leads to it, ruled out because it is not a multiple of 16 (don't invent a story) · E 40,320: ignores the rule.

## Title and Thumb
Title "8 People, No Husband by His Wife | AMC 10 Counting" (50 chars; the puzzle's object and rule, no trap ruled out).
Thumb chip "AMC 10 Practice", hook **"Keep Partners Apart"** ("Apart" red; shares no word with the title). Figure: the good sample order A B C A D B D C, big (r = 60, centers x = 115 + 150i on the
1280 px thumb), with a thin arc above joining each couple. No capsule, no number of orders.

## As built (differences from the plan above)
- Left panels use r = 27 people: rows of 8 at pitch 105 (`P8`), slots of 7 at pitch 132 (`SL`) so glued capsules never touch. Items rows start at x = 75.
- Ledger rows hold only the numbers (`40,320`, `17,280`, ...); sol1-end shows them stacked on the left, B badge + 0.343 bar + "about 1/3" on the right.
- sol2-glue has no totals column (the sums are on the right, x >= 960); traps use one red card per choice plus the chip row (the chip of the choice being discussed turns red).
- Pause rings sit to the right of the figure (scale 0.5). Thumb hook "Keep Partners Apart" (Apart red), same arcs as the parent.
- Every reveal is keyed to words.json (`wf` / `sq`); a missing phrase throws.
- After review: people r = 25, slots `SL` at 102 + 127j; sol2-glue letter tiles sit top right; intro lines shortened (237 frames).
