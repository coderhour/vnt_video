# Builder brief: 2026-11-18-letter-runs

Question `amc_practice_amc8_mock_test_template:c2-746` (no bank figure). Answer **C = 34**. Variant (D's in the first 180 letters) answer **36**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 47 lines. Hook pattern: real-world setup.

Choices (letters fixed): A `18`, B `30`, C `34`, D `40`, E `55`.
Prompt on screen (bank text): "Kai writes A once, then B twice, then C three times, then D four times, then E five times, then A six times,
and so on, using A, B, C, D, E over and over: ABBCCCDDDDEEEEEAAAAAA… How many of the first 200 letters are A?"

## Global rules
- Never show 34 or "C" as the answer before `sol1` L10 (after the short pause). Never show 36 for the variant before
  `variant-answer` L4. No counter that ticks through choice values (18, 30, 34, 40, 55) on its way up; in the running-total
  readouts only the totals listed below appear (they never equal a choice value except 55 in sol2 L4, which is a
  letter total, labelled "letters", not an A count — fine).
- **Central object: the letter strip.** Rows of small rounded letter tiles, one tile per letter, each run as a contiguous block.
  Colors by letter: **A** = primary green `#0cc281` fill, white letter; B, C, D = white tile, grey outline, dark `#333333` letter;
  **E** = light purple tint `#7b61ff` outline (secondary). In the variant, **D** tiles switch to purple fill, A back to neutral.
  Red `#ef4343` = traps only; success `#21c45d` for the answer badge.
- **Run blocks (compact view)**: from sol1 L4 on, a run is drawn as ONE labelled bar (not individual tiles), width proportional
  to its length, label "run n · n" inside (e.g. "run 16 · 16 A's" on the A bars). Use these to show runs 1–21 on a horizontal
  number line from letter 1 to letter ~231, with a red vertical "STOP 200" line. Bars are drawn TO SCALE only after the pause
  Before the pause, the strip shows only the first 21 letters + "…" (no 200 tiles). **OFF-scale before the pause:** the long faint
  strip in `asked` L2 (and anything else drawn before try1 ends) must be schematic — not 200 real tiles, no to-scale run bars,
  no run numbers — so nobody can count runs or A's off the picture.
- Shown == said: the numbers listed per line must be on screen during that line, nothing extra.
- No Σ, no n(n+1)/2 formula on screen, no "mod". Write sums as `1+2+\dots+19`, pairs as `(1+19)+(2+18)+\dots`.
  Fractions `\dfrac`, ≥ 48 px. Stage above y ≈ 860.

## intro (1 line, chapter "The question")
- L0 (frame 0): a notebook page; the first 21 letters write themselves in as runs `A | BB | CCC | DDDD | EEEEE | AAAAAA` with
  small gaps between runs, each run one tile longer than the last (a little staircase underline under each run). Ends with "…".
  Shown: no numbers.

## question (3 lines) — full prompt + choices on screen by ~8 s
- L0: prompt card at top (bank text). The strip stays under it. Small length labels under the first five runs: 1, 2, 3, 4, 5.
  Shown: 1–5 (as "once, twice, three, four, five").
- L1: the A-run of six glows; label 6 under it. Shown: 6.
- L2: Mark-sweep "How many of the first 200 letters are A?"; choices row A–E. Shown: 200, choices. Poster fallback: ~1 s into L2.

## asked (4 lines)
- L0: name line (shared clip). Nothing new.
- L1: "+1" chips between consecutive runs (1→2→3→4→5→6); a cycle ring A→B→C→D→E→A beside the strip. Shown: the +1 chips.
- L2: a dashed red "STOP 200" marker appears at the far right of a long faint strip ("…"), landing inside a bar (deliberately
  NOT labelled with which run or letter). Shown: 200.
- L3: goal chip "count the A's up to letter 200"; A tiles pulse. Shown: 200.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## sol1, Solution 1: a running total (11 lines). Layout: run bars on a number line (top), equation / table panel (right or below).
- L0: title chip "running total". No numbers.
- L1: table header "run | letters": rows run 1 → 1, run 2 → 2, then "…", run 20 → 20. Shown: 1, 2, 20.
- L2: a "total" column fills: 1, 3, 6, 10, 15 (next to runs 1–5), each one landing as the bar is added. Shown: 1, 3, 6, 10, 15.
- L3: cycle ring A B C D E; A bars highlighted at runs 1, 6, 11, 16, 21 (bars for these runs, the rest faint).
  Shown: 5 (five letters), 1, 6, 11, 16, 21.
- L4: question chip "where does letter 200 land?"; row `1+2+3+\dots+19`. Shown: 200, 1, 19.
- L5: pairing visual: 1…19 in a row with arcs pairing (1,19), (2,18), …, (9,11), 10 alone in the middle;
  row `9 \times 20 + 10`. Shown: 1, 19, 2, 18, 9, 20, 10.
- L6: `= 190`; then `190 + 20 = 210`. Bars for runs 1–19 end at 190; run 20's bar (20 long) reaches 210. Shown: 190, 20, 210.
- L7: STOP 200 line inside run 20's bar; label run 20 span "191 – 210". Shown: 200, 20, 191, 210.
- L8: E bars (runs 5, 10, 15, 20) get the purple tint; tile at 200 labelled "E". Shown: 5, 10, 15, 20, 200.
- L9: A bars 1, 6, 11, 16 turn solid green with checks; run 21 bar (starts at 211, drawn past the STOP line) greyed/crossed out.
  Shown: 1, 6, 11, 16, 21.
- L10: row `1 + 6 + 11 + 16 = 34` (34 after the short pause); answer badge **C · 34**, chime at the END of the line.
  Strong motion beat #1. Shown: 1, 6, 11, 16, 34, C.

## sol2, Solution 2: count by rounds (8 lines). Key visual: 4 stacked rows, one per round, each row = 5 bars A B C D E.
- L0: runs regroup into round rows: round 1 = runs 1–5, round 2 = runs 6–10, … (A bar always first in its row). Shown: 5.
- L1: round 1 row: `1+2+3+4+5 = 15`. Shown: 1, 2, 3, 4, 5, 15.
- L2: round 2 row directly under round 1, each bar shown as "round-1 bar + 5" (a green +5 stub on each of the five bars);
  `15 + 5\times5 = 15 + 25 = 40`. Shown: 5, 25, 40.
- L3: rounds 3 and 4 rows appear: `40+25 = 65`, `65+25 = 90`. Shown: 25, 65, 90.
- L4: running total column beside the rows: 15, 55, 120, 210 ("letters"); STOP 200 line crosses round 4's row
  (inside its last bar, E). Shown: 15, 55, 120, 210, 200, 4.
- L5: the four A bars (first in each row) glow; round 4's A bar labelled "16" with an "ends at 136" tag. Shown: 16, 136.
- L6: `120 + 16 = 136 < 200`; check; `1+6+11+16 = 34` with small "same as Solution 1" check. Chime at END. Shown: 120, 16, 136, 200, 34.
- L7: tag "repeats in rounds? add whole rounds". No numbers.

## traps (9 lines). Red trap cards, one per wrong choice, the choice chip at the card's left. Number line with run bars stays dimmed above.
- L0: card A `18`: `1 + 6 + 11 = 18`, the run-16 A bar missing (dashed gap). Shown: 18, 1, 6, 11, 16.
- L1: the run-16 bar drops back in at "121 – 136", well left of STOP 200; strike the WHOLE `1+6+11 = 18` row (result too).
  Shown: 16, 121, 136.
- L2: card B `30`: bars of runs 5, 10, 15 wrongly marked green "A?". Shown: 30, 5, 10, 15.
- L3: run 20's bar (also marked "A?") shown running past STOP 200, then faded out "left out"; row `5 + 10 + 15 = 30`.
  Shown: 20, 200 (the STOP line), 5, 10, 15, 30.
- L4: those bars flip to their true E color with an "E!" tag; arrow to run 1's real A bar. Strike the whole `5+10+15 = 30` row
  (result too). Shown: 1.
- L5: card D `40`: `200 \div 5 = 40`, five equal piles labelled A B C D E. Shown: 40, 200, 5.
- L6: one round row (e.g. round 2: 6, 7, 8, 9, 10) with the A bar shortest, label "shortest"; strike the whole `200 \div 5 = 40`
  row. Shown: no new numbers beyond the row's bar lengths (if you label them, they are 6–10; better leave them unlabelled).
- L7: card E `55`: row `34 + 21 = 55`; run-21 bar labelled "21 A's" drawn starting at "211", right of STOP 200, red cross;
  strike the whole row. Shown: 55, 34, 21, 211.
- L8: habit chip "find where the stop lands first". No numbers.

## variant (1 line, chapter "Your turn: count the D's")
- L0: new card "Same pattern. How many of the first 180 letters are D?" The first-21-letters strip with D tiles purple.
  Shown: 180. No other numbers.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, variant card visible.

## variant-answer (5 lines, chapter "The D's: the answer")
- L0: cycle ring with D 4th; D bars at runs 4, 9, 14, 19 highlighted. Shown: 4, 9, 14, 19.
- L1: small tag "from Solution 2"; round rows again; total "120" at the end of round 3; round 4's A, B, C bars 16, 17, 18 add on. Shown: 120, 16, 17, 18.
- L2: `120+16+17+18 = 171`; run-19 D bar starts at "172". Shown: 171, 19, 172.
- L3: STOP 180 line cuts the D bar; the in-part shaded `180 - 171 = 9`, the rest faded. Shown: 180, 171, 9.
- L4: `4 + 9 + 14 + 9 = 36` (36 after the short pause), green badge **36**, chime at END.

## recap (3 lines, chapter "Recap")
- L0: card "Growing runs? Keep a running total to find where the stop lands." Number line with STOP line. No numbers.
- L1: second card line "Add the runs that fit, plus the part the stop cuts off." The cut-off part of a bar shaded. No numbers.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next pattern!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"How Many A's?"**.
- Figure: big staircase of letter runs `A / BB / CCC / DDDD / EEEEE / AAAAAA …` (A green), with a red "letter 200?" flag
  at the end of a fading "…". Never 34, no run totals, no captions, no choice row.

## meta.json text (step 7 format)
- **title** (56 chars): `Kai's Growing Letter Runs: How Many A's? | AMC 8 Patterns`
- **description**:
  ```
  Kai writes A once, B twice, C three times... each run one letter longer. How many of his first 200 letters are A?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on a growing letter pattern, solved with running totals and by counting in rounds of five. (Level 5 of 5)
  Vantee solves it two ways, explains every wrong choice, and gives you a D-counting variant to try.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `Kai writes A once, then B twice, C three times, D four times, E five times, then A six times, and so on, cycling through A to E. How many of the first 200 letters are A? Comment your answer before you watch the solution!`
