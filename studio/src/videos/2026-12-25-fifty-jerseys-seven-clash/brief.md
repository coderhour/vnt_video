# Builder brief: 2026-12-25-fifty-jerseys-seven-clash

Question `amc_practice_amc10_number_theory_template:c2-005` (AMC 10, level 4, number theory, no bank figure). Answer **23 = choice B**. Variant answer **26**.

Prompt: A set of numbers is chosen from \(\{1,2,\ldots,50\}\) so that the sum of no two different numbers in the set is divisible by \(7\). What is the largest possible size of the set?

Choices: A 22, B 23, C 24, D 29, E 30. Core trick: remainders r and 7 − r clash, so take the larger group of each clashing pair, plus one multiple of 7.
Hook pattern: **real-world setup** (as assigned: teams of numbered jerseys). Contract: `narration.json` (58 lines, 15 scenes, 6 chapters) + `verify.py`. App-first: `"mp4": "pending"`, do NOT render an mp4. In `videos/<slug>/meta.json` replace the `CHAPTERS` line with the chapter list from `tts.py`.
Related, not duplicates: `2026-12-25-sums-dodge-three-and-four` (two divisors, one main group; its variant is 1 to 50 with multiples of 6) and `2026-12-15-no-pair-sums-to-five` (counts subsets). Don't reuse their clock or boxes; the seven-column calendar is this video's picture.
Line numbers are 0-based (L0 = first line).

## Global figures
Colours: kept green #0cc281, rivals red #ef4343 with a cross, the multiples-of-7 column purple #7b61ff, fine sums green with a check. Never colour alone: always the check, cross or padlock too.

- **Crowd** (intro, question, asked): 50 jerseys in 5 rows of 10, cell 82 x 104, top-left (80, 180), spans x 80-900, y 180-700. Row 1 = 1-10, row 5 = 41-50. Ten wide on purpose: it hides the seven columns. Numbers on them are texture; a spoken number is enlarged as a big jersey (digits >= 72 px).
- **Calendar7** (from sol1-columns L0): 7 columns, 8 rows, cells 112 x 72, top-left (90, 240), spans x 90-874, y 240-816. Digits 48 px.
  Row k (0-6) = 7k+1 ... 7k+7; row 7 holds only 50, in column 1. Column c centre x = 146 + 112(c − 1); row k centre y = 276 + 72k. Header slot above each column, y 170-230: "remainder 1 ... 6, 0" (header "remainder" once at the left end, digits 48 px).
- **Calendar8** (variant-ans): 8 columns, 8 rows, cells 98 x 72, top-left (90, 240), spans x 90-874. Last row = 57, 58, 59, 60 in columns 1-4. Headers 1 ... 7, 0.
- Right panel x 960-1860 for maths (KaTeX >= 48 px). Stage above y = 860.

## Never show X before Y
- Seven columns or remainders: not before sol1-columns L0 / L1. No coloured group of jerseys in intro, question or asked.
- "50 left over" (jersey 50 highlighted): not before sol1-count L1. Column totals 7 / 8: not before sol1-count L0 / L1.
- 23: not before sol1-count L4, except as a plain chip in the choice row. Choice B turns green only at sol1-check L2.
- In sol2, "at most 23" not before sol2-limit L3.
- Variant: the word "column 4" / 4 + 4 not before variant-ans L1; 26 not before variant-ans L5.

## Scenes
- **intro** (frame 0 = Crowd complete). L0: tag "1 to 50" over the crowd. L1: right side, a small rule card "sum = multiple of 7 → can't be teammates" with a red cross. No example numbers yet. Whole scene <= 8 s.
- **question**: full prompt card at once (right), Crowd left. L0 Mark sweep "{1, 2, ..., 50}". L1 sweep "no two different numbers" and "divisible by 7". L2 sweep "largest possible size". L3 choice chips A-E as read. L4 name line, no new visual.
- **asked**: big jersey pairs, one row each. L0 `3+4=7` red cross. L1 `10+11=21=3\times7` red cross. L2 `3+10=13` green check. L3 goal pill "Biggest team, no clash".
- **try1**: pause card, `<Countdown seconds={5}>`, question visible.
- **sol1-columns**: L0 the jerseys travel from Crowd into Calendar7, row by row. L1 a "+7" arrow hops down one column (use column 3: 3, 10, 17); headers appear. L2 column 1 outlined, 1, 8, 15 pulse; "8 = 7 + 1", "15 = 7 + 7 + 1". L3 column 7 tinted purple, header 0.
  L4 jerseys 8 and 13 pulse in the grid; right panel `8+13=(7+1)+(7+6)`. L5 the two 7s fade to grey, `1+6=7` glows; below, `8+13=21` red cross.
- **sol1-clash**: Calendar7 stays. L0 right panel "remainders add up to 7". L1 arcs above the headers, one per clause: 1-6, 2-5, 3-4, each with a red cross; rows `1+6=7`, `2+5=7`, `3+4=7`. L2 column 1 solid, column 6 dims.
  L3 the three pairs as see-saw cards "1 or 6", "2 or 5", "3 or 4". Small note "Same column? 1 + 1 = 2, so 1 + 8 = 9 is fine." L4 `7+14=21` red cross in purple. L5 padlock on the last column "at most 1".
- **sol1-count**: L0 rows 1-7 sweep; `7\times7=49`; a 7 under/over each column. L1 jersey 50 drops into row 8, column 1; its count flips 7 → 8 (**the aha beat**). L2 "8 beats 7": column 1 green, column 6 dims. L3 columns 2 and 3 green, 5 and 4 dim; small note "5 or 4 would work too: same size".
  L4 jersey 7 lights up purple; `8+7+7+1=23`, each term matching its column's colour.
- **sol1-check**: L0 four remainder tiles 1, 2, 3 (stack icon) and 0 (single, padlock). L1 `0+1=1` (smallest), `3+3=6` (biggest, sample "3 + 10 = 13"). L2 number line 0-7 with 1-6 filled green and 0 and 7 hollow; then choice B green, chime at END.
- **sol2-pairs**: Calendar7 again, plain, no headers or counts. L0 title "Rivals". L1 nested arcs in row 1: 1-6, 2-5, 3-4, all labelled 7. L2 row 2: 8-13, 9-12, 10-11, all labelled 21. L3 the row sums run down the right of the grid: 7, 21, 35, 49, 63, 77, 91 with "+14" steps; note `14=2\times7`.
- **sol2-limit**: L0 arcs in all seven rows; `7\times3=21` pairs. L1 "one from each pair, at most" → `\le 21`. L2 what is left without an arc: column 7 (7, 14, ..., 49), padlock "at most 1", and jersey 50, tag "no partner, at most 1" (its row would continue 50-55, but 55 isn't on the list).
  L3 `21+1+1=23`, written "at most 23". L4 two cards: "Pairs: no team is bigger" / "Columns: a team of 23 exists".
- **traps** (red cards, working on each): L0 A: `7+7+7+1=22`, jersey 50 greyed. L1 C: `8+7+7+2=24` and `7+14=21` cross. L2 D: `8+7+7+7=29`, and the same `7+14=21` cross small. L3 E: `8+7+7+7+1=30`, columns 1, 2, 3, 4 and one multiple of 7 lit. L4 columns 3 and 4 joined by a red arc, `3+4=7`.
- **variant**: question card "Jerseys 1 to 60. No two different numbers may add up to a multiple of 8. How big can the team be?" No columns yet.
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-ans**: Calendar8. L0 header arcs 1-7, 2-6, 3-5. L1 column 4: `4+4=8`, example `4+12=16` cross, padlock "at most 1"; the 0 column gets its padlock too (`8+16=24` cross). L2 `7\times8=56`, then 57, 58, 59, 60 drop into columns 1-4.
  L3 counts 8, 8, 8 (green) against 7, 7, 7 (dim). L4 jerseys 4 and 8 light up; note "biggest remainder sum: 3 + 4 = 7, smallest: 0 + 1 = 1. Never 0 or 8." L5 `3\times8+1+1=26`, chime at END.
- **recap**: L0 sorted columns icon with a clash arc. L1 see-saw "bigger group" and padlock "just one". L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook **"Biggest Team?"** ("Team?" in red). Figure: two big jerseys, 10 and 11, side by side (each about 300 px wide) with a red cross between them, and a faded crowd of small blank jerseys behind. No sum, no columns, no jersey 50, no 23.

## Title / thumb pairs considered
1. **"50 Jerseys, No Sum Divisible by 7 | AMC 10 Number Theory" + "Biggest Team?"** (chosen)
2. "No Pair Sum Divisible by 7: How Many? | AMC 10 Number Theory" + "Who's Out?"
3. "10 and 11 Can't Be Teammates. Why? | AMC 10 Number Theory" + "Bad Match?"
4. "50 Players, One Strange Team Rule | AMC 10 Number Theory" + "Who Gets In?"
5. "23 or 24? How Big Is the Team? | AMC 10 Number Theory" + "One More?"
#1 beats #2: same search words ("sum divisible by 7"), but it starts with a concrete object. Queries: "sum divisible by 7 AMC 10", "largest set no two numbers sum divisible by 7", "AMC 10 remainders problem".
