# Build brief: 2026-12-28-five-picks-multiple-of-13

Question `amc_practice_amc10_mock_test_template:c2-150` (level 5). Answer **D = 60** (index 3). Variant (4-element subsets of 1..10, multiple of 11) answer **20**.
Parent: `2026-12-15-clock-shift-subsets` (all subsets of 1..12, answer 316). Reuse its 13-spot clock, shift animation, remainder clock and pause cards.
`narration.json` (`caption_digits: true`) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, badge "AMC 10-style · Level 5", both pauses `<Countdown seconds={5}>` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many \(5\)-element subsets of \(\{1,2,3,\ldots,12\}\) have a sum that is a multiple of \(13\)?"
Choices: A \(39\), B \(44\), C \(55\), D \(60\), E \(99\).

## What differs from the parent
- Only sets of FIVE count. No empty set, no full set, no halving, no 2^13, no mirror. None of 315, 316, 630, 632, 4096, 8192 may appear.
- Example set is {1, 2, 4, 7, 9} (parent: {2, 5, 9}), jumps are 5 (parent: 3), and the remainder-0 set is the ELEVENTH shift (parent: twelfth).
- Solution 1 ends in a short climb over sizes 2 to 5. Solution 2 (ahead / behind by one) is new. All five trap stories and the variant are new.

## Clock geometry (from the parent)
- Main clock: centre (560, 430), R = 300, spot i at x = 560 + 300 sin(2 pi i/13), y = 430 - 300 cos(2 pi i/13):
  0 (560,130), 1 (699,164), 2 (807,260), 3 (858,394), 4 (841,536), 5 (759,655), 6 (632,721), 7 (488,721), 8 (361,655), 9 (279,536),
  10 (262,394), 11 (313,260), 12 (421,164). Spot r 38, digits 48 px. Lit = `#0cc281` with a white digit, unlit = white with grey outline.
- Remainder clock: centre (1420, 430), R 220, same angles, marker purple `#7b61ff`. Equations sit in the right panel x 1000-1880 when it is hidden.
- Variant clock: centre (560, 430), R 260, 11 spots, angle 2 pi i/11.

## Not on screen too early
- 60, a tick or green on chip D: not before sol1-climb L5 (after the pause). 61: not before sol2-flip L3.
- 99 (outside the choices): not before sol1-count L1. 55 and 39 as counts: not before sol1-climb L4. "26 or 39" in `asked` must be labelled "sum".
- Spot 0 is absent in the intro and question, dashed until sol1-clock L1.
- No counter that ticks up through choice values. 20: not before variant-answer L2.
- In the intro the piles carry no counts, and no pile is marked as the different one.

## Scenes
- **intro**: L0 from frame 0: "792 sets", 13 empty bins, `792 ÷ 13` with "not a whole number" on "never comes out equal". L1 the clock with 1..12 fades in, a "?" over the bins.
- **question**: L0 card enters with the choice row. L1 underline "5-element" and "multiple of 13". L2, L3 choices as read. L4 nothing new.
- **asked**: L0 row of tiles 1..12, five lift out (1, 2, 4, 7, 9); "order doesn't matter". L1 number line 15 to 50 with ends `1+2+3+4+5 = 15` and `8+9+10+11+12 = 50`,
  ticks at 26 and 39, label "possible sums".
- **try1**: PauseCard with the question card.
- **sol1-clock**: L0 spots 1..12 pop in clockwise. L1 spot 0 turns solid, badge `{0, 1, …, 12}`. L2 grey sticky "take 0 out at the end".
- **sol1-shift**: L1 the five dots step ALONG THE ARC, one spot clockwise: `{1, 2, 4, 7, 9} → {2, 3, 5, 8, 10}`. L2 `1+2+4+7+9 = 23` → `2+3+5+8+10 = 28`, "+5" between, five "+1" tags.
  L3 one separate dot steps 12 → 0; `12 + 1 = 13 ≡ 0`, "same remainder". L4 rule box "k numbers: each shift adds k to the remainder".
- **sol1-cycle**: L0 arrow round the clock, "13 shifts → home". L1 remainder clock, marker starts on 10 (`23 = 13 + 10`), "+5" per jump. L2 jumps 10, 2, 7, 12, 4, 9, 1, 6, 11, 3, 8, 0, 5,
  visited spots stay lit; then main clock shows shift 11 = {0, 2, 5, 7, 12} and `0+2+5+7+12 = 26 ✓`. L3 "j jumps of k = multiple of 13, with j < 13?".
  L4 "13 is prime: no" (k = 1 to 12). L5 ring of 13 mini cards, one green "remainder 0".
- **sol1-count**: L0 `\binom{13}{5} = 1287`. L1 `1287 ÷ 13 = 99`, label "good = remainder 0, zero allowed". L2 main clock back on {0, 2, 5, 7, 12}, spot 0 ringed red, "0 not allowed".
- **sol1-climb**: L0 `{0, 2, 5, 7, 12} = 0 + {2, 5, 7, 12}`, the "use zero" part of 99 split off with a "?" count. L1 rule "good(k) = with 0 allowed − good(k−1)", an empty ladder with rungs 2, 3, 4, 5.
  L2 chords 1-12, 2-11, 3-10, 4-9, 5-8, 6-7 on the clock, "pairs from 1 to 12", rung 2 = 6 (a pair sums to at most 23, so only 13 works). L3 `\binom{13}{3} = 286`, `286 ÷ 13 = 22`, `22 − 6 = 16`.
  L4 `\binom{13}{4} = 715`, `715 ÷ 13 = 55`, `55 − 16 = 39`. L5 `99 − 39 = 60`; result only after the pause, chip D green, chime. Main reveal beat.
- **sol2-rule**: L0 13 bins labelled remainder 0..12. L1 level bars, "zero allowed: tie". L2 each bar splits into a green part "skips 0" and a purple part "uses 0". L3 tags "size k, from 1 to 12" on green, "size k − 1, from 1 to 12" on purple.
  L4 zero bar: purple one taller, green one shorter, same total. Label the bars "not to scale".
- **sol2-flip**: L0 size 0: ∅ in the zero bin, `+1`. L1 strip sizes 0 to 5 fills `+1, −1, +1, −1, +1, −1` on the words. L2 `\binom{12}{5} = 792`, a ghost set drops on the zero pile, `792 + 1 = 793`.
  L3 `793 ÷ 13 = 61`, `61 − 1 = 60 ✓`; check row `60 + 12 × 61 = 792`. L4 chip "one size only? use the piles".
- **traps** (red headers): L0 E: `1287 ÷ 13 = 99`, spot 0 ringed. L1 A: rung 4 = 39, rung 5 still empty. L2 C: `715 ÷ 13 = 55`, "sets of 4, zero allowed". L3 B: `99 − 55 = 44`.
  L4 `55 = 39 + 16`; the 16 marked "already has 0", `{0, 0, …}` crossed out.
- **variant**: L0 11-spot clock with 1..10 (no 0) and the card "How many 4-element subsets of {1, 2, …, 10} have a sum that is a multiple of 11?". **try2**: PauseCard, card visible.
- **variant-answer**: L0 spot 0 appears, chords 1-10, 2-9, 3-8, 4-7, 5-6, "5". L1 `\binom{11}{3} = 165`, `165 ÷ 11 = 15`, `15 − 5 = 10`. L2 `\binom{11}{4} = 330`, `330 ÷ 11 = 30`, `30 − 10 = 20`, chime.
  L3 strip `+1, −1, +1, −1, +1` for sizes 0 to 4. L4 `\binom{10}{4} = 210`, `(210 − 1) ÷ 11 = 19`, `19 + 1 = 20 ✓`.
- **recap**: L0 the clock shifts the example once, "zero in: remainders tie". L1 "zero out: subtract one size smaller". L2 `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

## Traps in one line each
A 39: good sets of four from 1..12 · B 44: `99 − 55` · C 55: good sets of four from 0..12 · E 99: good sets of five from 0..12.

## Thumb
Chip "AMC 10 Practice", hook **"Luck or Pattern?"** ("Pattern?" red). Figure: number tiles 1..12 in two rows of six, with 2, 3, 5, 7, 9 lit green (sum 26, a real good set).
No clock, no zero, no counts, no choices.

## As built (differences from the plan above)
- Main clock CX 560, CY 470, R 285 (parent's); remainder clock (1440, 450), R 205. sol1-cycle: the main clock steps through each shift's set while the marker jumps; at "eleventh" it returns to shift 11.
- sol1-climb: an empty ladder of four rungs (sizes 2 to 5) across the top fills as each size is said; work area below (chord clock for pairs, then three equation rows per size, then the chip row).
- sol2-rule L4 shows two stacked-bar pairs (other pile / zero pile at size k and k + 1, "not to scale") instead of a single zero bar.
- sol2-flip: strip of sizes 0 to 5 with +1 / -1, then 13 bins with a ghost +1 on the zero pile (792 + 1 = 793, 61 each, zero pile 60).
- Thumb: tiles 1..12 in two rows of six, 2, 3, 5, 7, 9 lit; hook "Luck or Pattern?".
- After review: the question card fades in at the end of the intro (visible by frame 240); variant-answer keeps a "size 2 / 3 / 4" column (5, 10, 20) on screen; the pairs clock has no 0; sol2-rule compares pile 1 and pile 0 with a skip / use legend.
