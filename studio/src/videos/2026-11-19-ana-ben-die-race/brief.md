# Builder brief: 2026-11-19-ana-ben-die-race

Question `amc_practice_amc8_mock_test_template:c2-360` (no bank figure). Answer **3/4, choice C** (index 2).
`verify.py` checks every number below. Do not change any maths or line meaning. 49 lines.
Hook pattern: real-world setup (movie night, Ana and Ben roll a die to see who picks the movie).
`caption_digits` is on. Fractions are spoken "two over three"; add `captions` overrides so they show as `2/3`
(e.g. "Twelve over sixteen is 3/4"), or check the auto captions read cleanly.
TTS note: keep "Ana" away from the start of a line (heard as "and"). No line starts with "Ana" now; keep it that way if
you reword. "p" is a single-letter variable (fine for TTS).

Nothing in this video can be measured for the answer, so no figure needs drawing off-scale. Never show 3/4 (or the
12-of-16 split as a fraction) before sol1-cross L4, and never show 3/5 before variant-answer L3.

## Visual language (all scenes)
- **Characters**: two simple avatar chips, "Ana" (primary green `#0cc281`) and "Ben" (secondary purple `#7b61ff`).
  Use these two colors for everything that belongs to Ana / Ben (rows, squares, labels). No real people or likenesses.
- **Die faces**: drawn pips, ≥ 90 px. Ana's winning faces = 5 and 6 (green ring); Ben's winning face = 6 (purple ring).
- **The 6×6 grid** (main figure, Solution 1 and variant): square cells ≈ 80 px, left of center (x ≈ 260–740, y ≈ 200–680).
  Row header down the LEFT = Ana's roll 1–6 (top to bottom), column header across the TOP = Ben's roll 1–6 (left to right),
  die-face icons or digits ≥ 48 px. Axis labels "Ana rolls" (left, rotated or above the row header) and "Ben rolls" (top).
  Cell colors: Ana wins = green fill, Ben wins = purple fill, no winner = light gray `#e8eaed` (later crossed out).
  Right panel (x ≈ 900–1860) holds the tally / equation rows, KaTeX ≥ 56 px, `\dfrac` everywhere.
- Trap marks: `#ef4343` ✕ / strike only, never as a cell fill. Stage above y ≈ 860.
- No "!" factorials, no Σ / series notation, no "P(A)" notation. Write `p` for Ana's chance.

## Scenes (L = line; "Shown" = every number that must be on screen during that line, and nothing else numeric)

**intro** (chapter "The question"; ONE line, 14 words)
- Frame 0: a cozy movie-night scene: a TV/screen with two movie cards ("?"), popcorn bowl, Ana and Ben chips, one big die
  bouncing on the table. Shown: none.

**question** (full question card + choice row from this scene's first frame, by ~5 s)
- Card: the bank prompt. Choice row: A 1/2, B 2/3, C 3/4, D 4/5, E 5/6 (KaTeX `\dfrac`).
- L1 Ana chip glows "goes first". Shown: 6 (in "six-sided") + choices.
- L2 die faces 5 and 6 appear by Ana (green "wins"), face 6 by Ben (purple "wins"). Shown: 5, 6, 6 + choices.
- L3 a small turn arrow Ana → Ben → Ana loop ("until someone wins"). Shown: choices.
- L4 "Hi, I'm Vantee." Nothing new.

**asked**
- L1 two goal chips: Ana: faces 5, 6 (2 winning numbers) | Ben: face 6 (1 winning number). Shown: 2 / 5, 6 / 1 / 6.
- L2 a long strip of alternating turn tokens A B A B A B … fading to the right ("could last many turns"); goal chip
  "Ana's chance to win the whole game". Shown: none.

**try1** pause card, `<Countdown seconds={5}>`, question card still visible.

**sol1-rounds** (chapter "Solution 1: a grid of rounds")
- L1 the token strip from `asked` groups into brackets of two: [A B] [A B] [A B], each labeled "round". Shown: none.
- L2 three outcome chips under one round: "Ana wins" (green), "Ben wins" (purple), "nobody: go again" (gray, with a loop
  arrow back to the start). Shown: none.

**sol1-grid**
- L1 draw the empty 6×6 grid, row header (Ana 1–6) then column header (Ben 1–6). Shown: 1–6 headers.
- L2 cells pop in row by row (fast), counter `6 \times 6 = 36`. Shown: 6, 6, 36.
- L3 in row 5 a ghost "Ben rolls anyway" hand rolls across; small note "doesn't change who wins". Shown: headers only.
- L4 rows 5 and 6 fill green, right panel `2 \times 6 = 12` with a green "Ana" tag. Shown: 5, 6, 2, 6, 12.
- L5 column 6 in rows 1–4 fills purple (4 cells); rows 1–4 bracket "Ana misses: 1 to 4". Panel `4` with a purple "Ben" tag.
  Make it visible that cells (5,6) and (6,6) in column 6 stay GREEN (they were Ana's already: used again in traps L2).
  Shown: 1, 4, 6, 4.
- L6 the remaining 20 cells (rows 1–4 × columns 1–5) go gray; panel `4 \times 5 = 20`, gray "no winner" tag.
  Shown: 4, 5, 20.

**sol1-cross**
- L1 the loop arrow from sol1-rounds L2 returns: a gray cell flies back to a "START" badge. Shown: none (keep 12/4/20 tags).
- L2 red-free strike: draw a thick gray diagonal line through each gray cell (or one big ✕ over the 4×5 block), then dim
  them to 25 %. The "20" tag gets struck too. Shown: 20 (struck).
- L3 panel `12 + 4 = 16`, "only 16 squares end the game"; green 12 / purple 4 counts pulse on the grid.
  Shown: 12, 4, 16.
- L4 panel `\dfrac{12}{16} = \dfrac{3}{4}`; choice C chip goes green; answer reveal + chime at the END of the line
  (one strong motion beat). Shown: 12, 16, 3/4, C.

**sol2-restart** (chapter "Solution 2: the game restarts")
- Visual: a little game "track": START circle → Ana's roll → Ben's roll → back to START (loop arrow), like a board-game
  loop, with branch exits "Ana wins" and "Ben wins". Equation rows build on the right.
- L1 label `p` = "Ana's chance to win the game" next to START. Shown: p.
- L2 Ana's branch exit labeled `\dfrac{2}{6} = \dfrac{1}{3}`. Shown: 2/6, 1/3.
- L3 Ana-miss arrow labeled `\dfrac{4}{6} = \dfrac{2}{3}`, then Ben-miss arrow labeled `\dfrac{5}{6}`.
  Shown: 4/6, 2/3, 5/6.
- L4 loop arrow labeled `\dfrac{2}{3} \times \dfrac{5}{6} = \dfrac{5}{9}` (no 10/18 row: it isn't said). Shown: 2/3, 5/6, 5/9.
- L5 the loop arrow lands back on START, and START's `p` pulses again: "same game, same chance p". Shown: p.

**sol2-solve**
- Equation rows, one idea per row, right panel:
  - L1 `p = \dfrac{1}{3} + \dfrac{5}{9}\,p` (color the 1/3 as "Ana wins now", the 5/9 p as "do-over, then p").
  - L2 `p - \dfrac{5}{9}p = \dfrac{1}{3}` then `\dfrac{4}{9}\,p = \dfrac{1}{3}` (the moved term travels). Shown: 5/9, 4/9, 1/3.
  - L3 `p = \dfrac{1}{3} \times \dfrac{9}{4} = \dfrac{3}{4}` with a small "flip of 4/9" tag; green check "same answer".
    Shown: 9/4, 1/3, 3/4, 4/9 (tag).
- L4 a faint row of round chips, round 1, round 2, round 3, … trailing off with "…", then a bracket over all of them
  pointing at the equation row. No numbers. Shown: none.
- L5 small icon: two dice per turn → a 36 × 36 "huge grid" sketch (no number needed; if you label it, 36 is from
  "six times six" and must be said, so better leave it unlabeled). Shown: none.

**traps** (chapter "Common traps"; one trap card per choice, choice chip in red with a ✕ after its explanation)
- L1 card B: Ana's die faces 5, 6 vs Ben's face 6, `2 : 1` → `\dfrac{2}{3}`. Shown: 2/3, 2, 1, 2/3 (B chip).
- L2 bring back the grid: highlight Ben's whole column 6 (6 cells) in purple outline, then the two cells in rows 5 and 6
  flash GREEN ("already Ana's"). Tag "2 of the 6 are Ana's". Shown: 2, 6 (no other numbers).
- L3 same card: Ana's faces 1–4 highlighted (die faces, no digits), `\dfrac{2}{3}` labeled "Ana MISSES". Then ✕ on B.
  Shown: 2/3.
- L4 card E: Ben's faces 1–5 highlighted (die faces), `\dfrac{5}{6}` "Ben MISSES"; ✕ on E. Shown: 5/6.
- L5 card A: a balance scale level, `\dfrac{1}{2}` "fair?". Shown: 1/2.
- L6 the scale tips toward Ana: "2 winning numbers vs 1" and a "goes first" tag on Ana's side; ✕ on A. Shown: 2, 1
  ("twice as many" = 2 vs 1).
- L7 card D: `4 : 1` → `\dfrac{4}{5}` vs our `12 : 4 = 3 : 1`; ✕ on D. Shown: 4/5, 4, 1, 12, 4, 3, 1.
- L8 habit card: "Cross out the do-overs. Compare what's left." Shown: none.

**variant** (chapter "Your turn: equal targets")
- Ana: faces 5, 6 (green); Ben: faces 5, 6 (purple). Ana chip "goes first". Question text: "Now Ben also wins on a 5 or
  a 6. Ana still goes first. What's Ana's chance of winning?" Shown: 5, 6. No grid yet, no answer.

**try2** pause card, `<Countdown seconds={5}>`, variant card visible.

**variant-answer** (chapter "Equal targets: the answer")
- L1 fresh 6×6 grid, rows 5–6 green, panel `12` with green "Ana" tag. Shown: 5, 6, 12.
- L2 rows 1–4 × columns 5–6 purple (8 cells), panel `4 \times 2 = 8`. Shown: 4, 2, 8.
- L3 rest gray and struck (16 cells, don't label the 16), panel `\dfrac{12}{12 + 8} = \dfrac{12}{20} = \dfrac{3}{5}`,
  reveal + chime at END. Shown: 12, 8, 20, 3/5.
- L4 restart check row `\dfrac{2}{3} \times \dfrac{2}{3} = \dfrac{4}{9}`. Shown: 2/3, 4/9.
- L5 `p = \dfrac{1}{3} + \dfrac{4}{9}\,p`. Shown: 1/3, 4/9.
- L6 `\dfrac{5}{9}\,p = \dfrac{1}{3}` then `p = \dfrac{3}{5}`, green check. Shown: 4/9, 5/9, 1/3, 3/5.

**recap** (chapter "Recap")
- L1 the loop arrow "no winner → START" big, with caption chip "same round = fresh start". Shown: none.
- L2 the crossed-out grid (main question) small, green 12 vs purple 4 highlighted: "compare only the rounds that end
  the game". Shown: 12, 4 (as cell counts) or no numbers.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Race a friend!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
- Chip "AMC 8 Practice". Hook (96 px): **"Who Picks the Movie?"**
- Figure: one big die, Ana chip with faces 5 and 6, Ben chip with face 6, "Ana goes first" small arrow. No grid fill,
  no fraction, no choices, never 3/4.

## meta.json (write as is; add chapter lines from tts.py)
- title: `Movie Night Dice Race: Who Wins? | AMC 8 Probability` (52 chars)
- description:
  ```
  Ana wins on a 5 or 6, Ben wins on a 6, and Ana rolls first. What's her chance of winning the race?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on a turn-taking dice game, solved with a 36-square grid that crosses out the do-over rounds and with a restart equation. (Level 5 of 5)
  Vantee solves it two ways, explains every wrong choice, and gives you a race where both players need a 5 or 6.

  <chapter lines>
  ```
- pinned_comment: `Ana and Ben take turns rolling a fair die, and Ana goes first. Ana wins on a 5 or 6, Ben wins on a 6. What's the probability that Ana wins? Comment your answer before you watch the solution!`
- created `2026-11-19`, question_id `amc_practice_amc8_mock_test_template:c2-360`, `posts: []`.
