# Build brief: 2026-12-28-subset-sums-hit-thirteens

Question `amc_practice_amc10_number_theory_template:c4-104` (AMC 10, level 5). Answer **A = 316** (index 0).
Variant (subsets of 1..10, sum a multiple of 11) answer **94**. App-only repeat: no mp4 (`"mp4": "pending"`).
Parent: `2026-12-15-clock-shift-subsets` (same prompt, other choices). Reuse its `Composition.tsx` scenes and `Clock13`.
`narration.json` (58 lines, `caption_digits`) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question
card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many subsets of \(\{1,2,3,\ldots,12\}\), including the empty set, have a sum that is a multiple of \(13\)?"
Choices: A \(316\), B \(320\), C \(630\), D \(632\), E \(4096\).

## What differs from the parent (watch for leftovers)
- Choices: the parent had 312, 315, 316, 320, 328 with the tick on C. Here the tick goes on chip **A**. 312 and 328 never appear.
- 315 is NOT a choice here. Draw it neutral, never as a trap (no red, no strike).
- The hook trap is 632, not 315. The intro has one line, `question` has 4 lines (the "Here's the question." line is gone).
- traps (all lines), variant, variant-answer and the sign-off are new. The variant clock has 11 spots, not 7.
- sol1-cycle L5 and sol1-halve L1 are reworded. All other sol1 and sol2 lines are the parent's.

## Not on screen too early
- 316, a tick on A or a green answer badge: not before sol1-halve L1. (Chip A shows a plain 316 with the other chips from the question on.)
- 632 shows in the intro only as the red trap number, and on chip D. As a result it first appears on sol1-count L5; 630 on sol1-count L2.
- No pile counter that ticks up through 316 or 320. The bins in `asked` hold no exact numbers, only "≈ 315 each?".
- 186 and 188 not before variant-answer L1, 94 not before L2, 93 not before L3.

## Clock geometry
- 13-spot clock: centre (560, 430), R 300, spot i at x = 560 + 300 sin(2 pi i/13), y = 430 - 300 cos(2 pi i/13), clockwise from the top:
  0 (560,130), 1 (699,164), 2 (807,260), 3 (858,394), 4 (841,536), 5 (759,655), 6 (632,721), 7 (488,721), 8 (361,655), 9 (279,536),
  10 (262,394), 11 (313,260), 12 (421,164). Spot radius 38, number 48 px. Right panel x 1000-1880.
- Remainder clock: centre (1420, 430), R 220, same rule. Variant clock: centre (560, 430), R 280, spots 0..10, same rule with 11 for 13.
- Chosen = green `#0cc281` with a white digit, unchosen = white with a grey outline, remainder marker = purple `#7b61ff`.
- Moves go spot to spot along the arc, never a straight tween across the clock.

## Scenes
- **intro**: L0 from frame 0 the clock with 1..12 (no zero spot), {2, 5, 9} lit; at right a big "632", red strike on "It's wrong".
- **question**: L0 question card (full by ~8 s) with chips A-E. L1 highlight A, B, C as read. L2 highlight D, E. L3 card stays.
- **asked**: L0 twelve in/out toggles, `2^{12} = 4096`. L1 `13, 26, 39, …` and `∅ → sum 0 ✓`. L2 13 empty bins labelled 0..12, `4096 ÷ 13 ≈ 315`, "≈ 315 each?".
- **try1**: PauseCard with the question card.
- **sol1-clock**: L0 spots 1..12 pop in clockwise. L1 spot 0 appears at the top, badge `set = {0, 1, …, 12}`. L2 "+0 never changes a sum", grey sticky "undo the zero at the end".
- **sol1-shift**: L0 one curved step arrow. L1 `{2, 5, 9} → {3, 6, 10}`, dots step one spot. L2 `2 + 5 + 9 = 16`, `3 + 6 + 10 = 19`, `+3`. L3 a dot steps 12 → 0, `13 ≡ 0 (same remainder)`. L4 rule box "k numbers: each shift adds k to the remainder".
- **sol1-cycle**: L0 arrow all round, "13 shifts → home". L1 remainder clock, start marker on 3. L2 marker visits 3, 6, 9, 12, 2, 5, 8, 11, 1, 4, 7, 10, 0, trail stays lit; the left clock ends on {1, 4, 8}, `1 + 4 + 8 = 13`.
  L3 `j jumps of k = a multiple of 13, with j < 13?`. L4 "13 is prime → impossible for k = 1 to 12". L5 ring of 13 mini subset chips, exactly one circled green, "13 subsets, exactly 1 with remainder 0".
- **sol1-count**: L0 `2^{13} = 8192`. L1 chips `∅` and `{0, …, 12}`, "stay put". L2 `8192 − 2 = 8190`, `8190 ÷ 13 = 630 cycles`. L3 "630 with remainder 0". L4 `∅: 0 ✓`, `0 + 1 + … + 12 = 78 = 6 × 13 ✓`. L5 `630 + 2 = 632`, labelled "for {0, …, 12}".
- **sol1-halve**: L0 pair `{2, 11}` and `{0, 2, 11}`, "same sum, 13"; the sticky gets its check. L1 `632 ÷ 2 = 316`, tick on chip **A**, chime. L2 `630 ÷ 2 = 315`; bins: 0 → 316 green, 1..12 → 315 neutral.
- **sol2-rule**: L0 ladder with rungs for sizes 0..12, blank. L1 `\binom{13}{k}` ways, `\dfrac{1}{13}` of them good, note "k = 1 to 12". L2 branches "skip 0: k from 1..12" and "use 0: k − 1 from 1..12". L3 `a_k + a_{k-1} = \dfrac{1}{13}\binom{13}{k}`, with "a_k = good subsets of 1..12 of size k".
- **sol2-climb** (each rung fills on its number): L0 `a_0 = 1`, `13 ÷ 13 = 1`, `1 − 1 = 0`. L1 `78 ÷ 13 = 6`, `6 − 0 = 6`, pairs 1-12, 2-11, 3-10, 4-9, 5-8, 6-7.
  L2 `286 ÷ 13 = 22`, `22 − 6 = 16`; `715 ÷ 13 = 55`, `55 − 16 = 39`. L3 `1287 ÷ 13 = 99`, `99 − 39 = 60`; `1716 ÷ 13 = 132`, `132 − 60 = 72`.
- **sol2-mirror**: L0 `1 + 2 + … + 12 = 78 = 6 × 13`. L1 rungs k and 12 − k joined; rungs 7..12 fill with 60, 39, 16, 6, 0, 1. L2 `2 × (1 + 0 + 6 + 16 + 39 + 60) = 244`, `244 + 72 = 316 ✓`. L3 highlight rung 2 = 6.
- **traps** (red cards): L0 D `632`: `{2, 11}` and `{0, 2, 11}` both counted. L1 C `630 = 632 − 2`: `∅` and `{0, …, 12}` dropped too. L2 B `4096 ÷ 13 ≈ 315.08 → 320` ("nearest ten").
  L3 E `4096 = 2^{12}`, "every subset". L4 the 13 bins, `316 + 12 × 315 = 4096 ✓`.
- **variant**: L0 card "How many subsets of {1, 2, …, 10}, including the empty set, have a sum that is a multiple of 11?" and the 11-spot clock with spots 1..10 only (no zero spot: that is the trick).
- **try2**: PauseCard with the variant card.
- **variant-answer**: L0 zero spot appears; `2^{11} = 2048`, `2048 − 2 = 2046`. L1 `2046 ÷ 11 = 186`, `186 + 2 = 188`, small `0 + 1 + … + 10 = 55 = 5 × 11 ✓`. L2 `188 ÷ 2 = 94` green, chime. L3 11 bins, 0 → 94 and ten → 93, `94 + 10 × 93 = 1024 = 2^{10} ✓`.
- **recap**: L0 the 13-clock steps once more, "prime clock: each cycle hits every remainder once". L1 chips `∅` and `{0, …, 12}`, "stay put → the zero pile's extra". L2 `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Traps in one line each
B 320: the even split 315.08 rounded to the nearest ten · C 630: 632 without the empty and the full set · D 632: subsets of {0, …, 12}, zero not undone · E 4096: every subset.

## Thumb
Title: "The Add-a-Zero Trick for Subset Sums | AMC 10 Number Theory". Chip "AMC 10 Practice", hook **"Count the 13s"** ("13s" red; no key word shared with the title).
Figure: twelve number tiles 1..12 in two rows of six, tiles 3, 4 and 6 lit green (they add to 13), with a tag "3 + 4 + 6". No clock, no zero tile, no 316, no 632, no choices.

## Built (Composition.tsx)
Scenes as planned; reveals keyed to words.json via `wf`. Differences: sol1-cycle left clock steps through each shift (marker jumps spread so jump 12 lands on "twelfth"); traps L0..L3 each have a trap card plus a small proof, L4 the 13 bins; variant clock hides the zero spot until variant-answer L0. Thumb: tiles 1..12 with 3, 4, 6 lit and a "3 + 4 + 6" pill, hook "Count the 13s".

Review: shift L0 = 13 one-step arrows; climb clock has no 0 spot and stays through L2; C(13,2) and C(13,3) worked out under the rows.
