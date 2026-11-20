# Builder brief: 2026-11-19-five-scores-mean-7

Question `amc_practice_amc8_mock_test_template:c2-631` (no bank figure). Answer **C = 13**.
Sorted scores a < b < 8 < d < e; total 5 × 7 = 35, so a + b + d + e = 27. High pair (d, e) from 9–12 (six pairs),
low pair (a, b) from 1–7 with a + b = 27 − (d + e). Counts per high pair: 3, 3, 2, 2, 2, 1 = 13.
Variant (different whole numbers 1–12, mean 6, median 7) answer **8** (others make 23; counts 2, 2, 1, 1, 1, 1).
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 46 lines. Hook pattern: **real-world setup**
(quiz night, five friends, no ties). `caption_digits: true` is set.

Choices (letters fixed): A `10`, B `12`, C `13`, D `14`, E `16`.
Prompt on screen: "Five friends each scored a different whole number of points from 1 to 12. The mean score is 7 and the
median score is 8. How many different sets of five scores are possible?"

## Global rules
- **Never show 13 / "C" as a result before `list` L8.** No running total counter visible during `list` (it would sweep
  through 10 and 12, both choices); show per-row counts only, and the sum row appears only on L8. Never show the
  variant's per-row counts or its 8 before `variant-answer` (after try2).
- **Central object: the score line-up.** Five rounded score cards in a row (y ≈ 300), left = lowest, right = highest,
  labels under them "low · low · middle · high · high". Unknown = "?". Middle card highlighted in primary green `#0cc281`
  once it reads 8. High pair cards purple `#7b61ff`, low pair cards orange `#f5a524`.
- Below it, the **list table** (`list` scene): one row per high pair, columns "high pair | sum | low pair needs | low pairs
  | ways". Header strip, persistent on the scene: `low pair = 27 − high pair sum`. Rows appear one per line, never all at once.
- Optional small number strip 1 … 12 (equal spacing is fine: there are no lengths in this problem, nothing to measure,
  so no off-scale concern). In `setup` L4 shade 9–12 purple and 1–7 orange, 8 green.
- Trap red `#ef4343` for trap cards and strikes; success `#21c45d`; text `#333`. Math ≥ 48 px, rows end before x ≈ 1880,
  stage above y ≈ 860.
- Every strike-through strikes the whole wrong row or equation (result included).
- No jargon: "mean" and "median" are explained in `setup` L1–L2 in words. No "C(4,2)", no Σ, no "choose".
- Shown == said: the numbers listed per line must be on screen during that line, and nothing extra.

## intro (1 line, chapter "The question")
- L0 (frame 0): the full prompt card small at the top; a quiz-night scoreboard: five friend chips (simple colored
  circles, no names) each over a "?" score card; a "no ties" tag; on "Two clues" two sealed clue tags "clue 1 ?" and
  "clue 2 ?" (values hidden: the line doesn't say them). No numbers.

## question (4 lines), full prompt + choices on screen by ~8 s
- L0: prompt card grows to full size at the START of L0. Mark "different whole number" and "1 to 12". Shown: 1, 12.
- L1: mark "mean score is 7" and "median score is 8". Shown: 7, 8.
- L2: mark "How many different sets". **At the END of L2 the choices row pops in** (A 10 … E 16), not read.
  Poster fallback: ~0.5 s after the choices appear.
- L3: name line (shared clip). Nothing new.

## asked (3 lines)
- L0: two clue chips `mean = 7`, `median = 8`. Shown: 7, 8.
- L1: tags "no ties" and "1 to 12". Shown: 1, 12.
- L2: two example cards showing the same five numbers in different orders next to the friends (use ? placeholders or
  letters, NOT real scores), with an "=" between them and a tag "same set". No numbers.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## setup, Solution 1: fix the middle (5 lines)
- L0: the five score cards "?" in a row, an arrow "lowest → highest". No numbers.
- L1: the middle card lights up and becomes `8`; tag "median = middle". Shown: 8.
- L2: row `5 × 7 = 35`; brace over all five cards "total 35". Shown: 5, 7, 35.
- L3: the 8 card lifts out; row `35 − 8 = 27`; brace over the four remaining cards "27". Shown: 35, 8, 27.
- L4: the two right cards purple with range tag "9 to 12"; the two left cards orange with "1 to 7". Number strip shading.
  Shown: 8, 9, 12, 1, 7.

## list, Solution 1: make a list (9 lines). Line-up shrinks to the top; table below.
- L0: header `low pair = 27 − high pair sum`. Shown: 27.
- L1: row 1: `9, 10 | 19 | 27 − 19 = 8`. Shown: 9, 10, 19, 27, 8.
- L2: row 1 low pairs: `1 + 7`, `2 + 6`, `3 + 5` appear one at a time; ways `3` on "Three ways!"; then a grey `4 + 4`
  appears and is struck in red with tag "tie!". Shown: 8, 1, 7, 2, 6, 3, 5, 3, 4.
  Every row's ways digit appears on its own line (each line says its count).
- L3: row 2: `9, 11 | 20 | 7` → `1 + 6`, `2 + 5`, `3 + 4`. Shown: 9, 11, 20, 7, 1, 6, 2, 5, 3, 4.
- L4: row 3: `9, 12 | 21 | 6` → `1 + 5`, `2 + 4`. Shown: 9, 12, 21, 6, 1, 5, 2, 4.
- L5: row 4: `10, 11 | 21 | 6` → the same two low pairs slide down from row 3 (copy animation). Shown: 10, 11, 21.
- L6: row 5: `10, 12 | 22 | 5` → `1 + 4`, `2 + 3`. Shown: 10, 12, 22, 5, 1, 4, 2, 3.
- L7: row 6: `11, 12 | 23 | 4` → `1 + 3` only (a grey `2 + 2` may flash struck as "tie"). Shown: 11, 12, 23, 4, 1, 3.
- L8: tag "all 6 high pairs" with the six high-pair cells glowing; the ways column glows; row
  `3 + 3 + 2 + 2 + 2 + 1 = 13`; at the END of L8 the answer badge "13 — choice C" + chime (strong motion beat).
  Shown: 6, 3, 2, 1, 13, C.
- (Note for the "six high pairs" claim: from 9, 10, 11, 12 the pairs are 9-10, 9-11, 9-12, 10-11, 10-12, 11-12, exactly the six
  rows; verify.py checks the list equals the brute force.)

## match, Solution 2: match the sums (6 lines). Two side-by-side columns.
- L0: two empty column cards "high pairs" (purple, left) and "low pairs" (orange, right). No numbers.
- L1: left column fills by sum: `19: 9+10`, `20: 9+11`, `21: 9+12, 10+11` (badge "×2"), `22: 10+12`, `23: 11+12`.
  Shown: 19, 20, 21, 22, 23, 2 (as ×2; "twice").
- L2: right column by sum, top to bottom 8, 7, 6, 5, 4 with counts `3, 3, 2, 2, 1` (the pairs may show small under each).
  Shown: 8, 3, 7, 6, 2, 5, 4, 1.
- L3: connector lines 19 ↔ 8, 20 ↔ 7 drawn on the words, then 21 ↔ 6, 22 ↔ 5, 23 ↔ 4 drawn quickly; tag "adds to 27".
  Shown: 27, 19, 8, 20, 7.
- L4: product row `3 + 3 + 2 × 2 + 2 + 1 = 13` (the 2 × 2 from the 21 ↔ 6 link glows: two high pairs × two low pairs).
  Shown: 3, 2, 1, 13.
- L5: card "high side and low side only meet at the total → two short lists". No numbers.

## traps (5 lines), red trap cards, one per line (choice letter + value + the working)
- L0: card E `16`: `35 − 7` with the 7 tagged "mean" and the correct `35 − 8` (8 tagged "median") beside it. Shown: 16, 7, 8.
- L1: row `35 − 7 = 28`; the table's "low pair needs" column ticks up by one each (8 → 9, 7 → 8, 6 → 7, 6 → 7, 5 → 6, 4 → 5)
  and the ways become `3, 3, 3, 3, 2, 2`; sum `= 16`; then strike the whole row `35 − 7 = 28` in red.
  Shown: 35, 7, 28, 16 (plus the shifted column values; allowed as the visible list, they illustrate "one more").
- L2: card A `10`: the table with row `9, 10` greyed out and its three low pairs struck; `13 − 3 = 10`. Shown: 10, 9, 3.
  (13 is already revealed by now; showing it as the source is fine.)
- L3: card B `12`: a "below 7" fence on the number strip excludes 7; the pair `1 + 7` is struck; then the fence breaks with
  tag "7 < 8 ✓ allowed". Shown: 12, 7, 8, 1.
- L4: card D `14`: the struck `4 + 4` from `list` L2 comes back un-struck, the count shows `13 + 1 = 14`, then it is struck
  again with "no ties!" (strike the whole `13 + 1 = 14` row too). Shown: 14, 4.

## variant, Your turn: mean 6, median 7 (2 lines)
- L0: card "Your turn!", five new "?" score cards, tags "different", "1 to 12". Shown: 1, 12.
- L1: tags `mean = 6`, `median = 7`, goal "how many sets?". Shown: 6, 7.
  No total, no middle card value filled, no ranges.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, the variant card visible.

## variant-answer, Mean 6, median 7: the answer (6 lines). Fresh mini line-up + table, same layout as `list`.
- L0: `5 × 6 = 30`, `30 − 7 = 23`; middle card `7`. Shown: 5, 6, 30, 7, 23.
- L1: ranges "8 to 12" (purple) and "1 to 6" (orange); header `low pair = 23 − high pair sum`. Shown: 8, 12, 1, 6, 23.
- L2: rows `8, 9 | 17 | 6 | 1+5, 2+4 | 2` and `8, 10 | 18 | 5 | 1+4, 2+3 | 2`. Shown: 8, 9, 17, 6, 10, 18, 5, 2.
- L3: rows `8, 11 | 19 | 4 | 1+3 | 1` and `9, 10 | 19 | 4 | 1+3 | 1`. Shown: 8, 11, 9, 10, 19, 4, 1, 3.
- L4: rows `8, 12 | 20 | 3 | 1+2 | 1` and `9, 11 | 20 | 3 | 1+2 | 1`. Shown: 8, 12, 9, 11, 20, 3, 1, 2.
- L5: a grey block "9+12, 10+11, 10+12, 11+12: leave 2 or less" struck as "too small" with note `1 + 2 = 3` smallest;
  then `2 + 2 + 1 + 1 + 1 + 1 = 8`, badge "8 sets" + chime at the END of the line. Shown: 2, 1, 8. (No "1 + 2 = 3" note:
  the line doesn't say it; L4 already showed 1 + 2 as the smallest low pair.)

## recap (3 lines)
- L0: rule card: "median → the middle score", "mean × 5 → the total". No numbers.
- L1: the line-up with brackets "high pair" / "low pair" and a tag "list in order"; no numbers.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Line them up, and keep counting!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook at 96 px: **"How Many Score Sets?"**; figure: the five score cards big in a row
`? ? 8 ? ?` with the middle one green, above them two clue tags `mean 7` and `median 8`, and a small "no ties" tag.
No 35, no 27, no 13, no list, no choices.

## meta.json (step 7)
- title: `Five Friends, No Ties: How Many Score Sets? | AMC 8 Mean and Median` (67 chars)
- description:
```
Five friends scored different whole numbers from 1 to 12, with mean 7 and median 8. How many sets of scores are possible?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on mean and median, solved by fixing the middle score and making an organized list, then by matching sums. (Level 5 of 5)
Vantee lines up the scores, counts every case, and explains every wrong choice.
Then try the variant: mean 6, median 7.

<chapter lines from tts.py>
```
- pinned_comment: `Five friends each scored a different whole number of points from 1 to 12. The mean score is 7 and the median score is 8. How many different sets of five scores are possible: 10, 12, 13, 14 or 16? Comment your answer before you watch the solution!`
- question_id: `amc_practice_amc8_mock_test_template:c2-631`, created `2026-11-19`, posts `[]`, no status.
