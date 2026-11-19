# Builder brief: 2026-11-18-marbles-ratio-swap

Question `amc_practice_amc8_mixed_template:c1-155` (no bank figure). Answer **D = 88** (k = 11: 55 red + 33 blue; Maria
takes out 16 red, puts in 32 blue, leaving 39 red : 65 blue = 3 : 5). Variant answer **25** (15 red + 10 blue).
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 49 lines. Hook pattern: real-world setup.

Choices (letters fixed): A `40`, B `64`, C `80`, D `88`, E `96`.
Prompt on screen: "A box has red and blue marbles in the ratio 5 : 3. Maria takes out some red marbles and puts in twice as
many blue marbles. Now the ratio of red to blue is 3 : 5. What is the smallest number of marbles that could have been in
the box at first?"

## Global rules
- **Never show 88, "D", 55/33, 16, 39/65 or k = 11 as a result before `sol1-solve` L2** (k = 11 / x = 16), and never show
  88 or "D" as the answer before `sol1-solve` L6. Never show 25 (or 15 red / 10 blue / k = 5) before `variant-answer` L4.
  No readout or counter that sweeps through 40, 64, 80, 88 or 96.
- **Box of marbles** (central object): a rounded open-top box (light card, grey outline) with marbles as circles, ≥ 40 px.
  Marble colors are content, not UI: red marbles coral `#e8505b`, blue marbles `#3b82f6`, each with a white shine dot.
  Keep the trap color `#ef4343` for trap cards and strikes only, success `#21c45d` for checks. Text `#333`, primary
  `#0cc281`, secondary `#7b61ff` for k / m labels and "parts" brackets.
- **Parts bar** (Solution 1): a bar of 8 equal blocks: 5 red blocks + 3 blue blocks, each labelled `k` (purple). Later a
  second bar for the end: 3 red blocks + 5 blue blocks.
- Variables: `k` = size of a part at the start, `m` = size of a part at the end, `x` = red marbles taken out.
  On screen italic KaTeX: `k`, `m`, `x`. Write `5k`, `3k + 2x`, never `5·k`.
- Equation rows in a right panel, one idea per row, KaTeX ≥ 48 px, every row ends before x ≈ 1880. Stage above y ≈ 860.
- No jargon on screen: no "mod", no "gcd", no "LCM", no `|` divides sign. Write "multiple of 11".
- Shown == said: the numbers listed for each line must be on screen during that line, and nothing extra.

## intro (1 line, chapter "The question")
- L0 (frame 0): the box with 10 red + 6 blue marbles (mostly red), a "Maria" name tag on the box. On "One sneaky trade
  later" 4 red marbles hop out and 8 blue marbles drop in (pairs, each red out answered by 2 blue in; deterministic),
  leaving 6 red + 14 blue (mostly blue). Keep the counts honest to the 1-out-2-in trade, but show no numbers or labels:
  this is an illustration, not the question's counts. Shown: nothing numeric.

## question (4 lines), full prompt + choices on screen by ~8 s
- L0: prompt card (top); the intro box moves aside, small. Chip `red : blue = 5 : 3` sits by the prompt text (not on
  the illustration box, whose counts aren't the real ones). Shown: 5, 3.
- L1: Mark-sweep "takes out some red" and "twice as many blue". Small icon row: 1 red → out, 2 blue → in.
- L2: Mark-sweep "3 : 5"; chip `red : blue = 3 : 5` by the prompt text. Shown: 3, 5.
- L3: Mark-sweep "smallest number ... at first". **At the END of L3 the choices row pops in** (A 40, B 64, C 80, D 88,
  E 96); the narration does not read them. Poster fallback: ~0.5 s after the choices appear.

## asked (3 lines)
- L0: name line (shared clip). Question card shrinks to the top; nothing new.
- L1: trade picture: one red marble with an "out" arrow, two blue marbles with "in" arrows; label "1 red out → 2 blue in".
  Shown: 1, 2.
- L2: goal chip "smallest starting total, every count a whole number". No numbers.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## sol1-setup, Solution 1: parts and a multiplier (7 lines). Key visual: parts bar, then equation rows.
- L0: parts bar builds: 5 red blocks + 3 blue blocks, each labelled `k`. Text "each part = k marbles". Shown: 5, 3, k.
- L1: under the bar: `\text{red} = 5k`, `\text{blue} = 3k`, `\text{total} = 8k`. Shown: 5k, 3k, 8k.
- L2: arrows: `-x` on the red side ("x red out"), `+2x` on the blue side ("2x blue in"). Shown: x, 2x.
- L3: rows `\text{new red} = 5k - x`, `\text{new blue} = 3k + 2x`. Shown: 5k − x, 3k + 2x.
- L4: **the "why" picture (required, the voice compresses it):** a second, small end bar: 3 red blocks + 5 blue blocks,
  each labelled with a plain grey square "part" (NOT `k`; use a different unit look so the two parts aren't confused).
  Show `5 \times \text{red} = 5 \times 3 = 15` parts and `3 \times \text{blue} = 3 \times 5 = 15` parts, a big "=" between.
  Then (end of L4) the row `5(5k - x) = 3(3k + 2x)`. Shown: 3, 5, 15, and that row.
- L5: row `25k - 5x = 9k + 6x` (the 5 and 3 travel into the brackets). Shown: 25k, 5x, 9k, 6x.
- L6: `-5x` travels right (becomes `+5x`), `9k` travels left (becomes `-9k`): `25k - 9k = 6x + 5x`, then
  `16k = 11x` boxed in purple. Shown: 5x, 9k, 16k, 11x.

## sol1-solve (7 lines)
- L0: `16k = 11x` stays; under `11x` a tag "multiple of 11", an arrow to `16k`: "so a multiple of 11 too". Shown: 11, 16.
- L1: `16 = 2 \times 2 \times 2 \times 2` with a crossed-out "11?" bubble ("no 11 inside"); then "so k is a multiple of
  11": `k = 11, 22, 33, \ldots` (11 highlighted). Shown: 16, 2, 11 (and 22, 33 in the list).
- L2: `16 \times 11 = 11x \;\Rightarrow\; x = 16`. Shown: k = 11, 16, 11, x = 16.
- L3: the start box fills: `5 \times 11 = 55` red, `3 \times 11 = 33` blue (counts on chips next to the box; the box may
  show grouped marbles, e.g. 11 rows of 5 tiny red, but counts on chips are what matter). Shown: 5, 11, 55, 3, 33.
- L4: `55 - 16 = 39` red; `2 \times 16 = 32` and `33 + 32 = 65` blue. Animate 16 red leaving, 32 blue arriving (as one
  group each, not one by one). Shown: 16, 39, 32, 65.
- L5: `39 = 3 \times 13`, `65 = 5 \times 13`, so `39 : 65 = 3 : 5` with a green check. Shown: 39, 3, 13, 65, 5.
- L6: `55 + 33 = 88` (88 appears after the short pause), answer badge **D · 88**, chime at the END of the line.
  Strong motion beat #1. Shown: 55, 33, 88, D.

## sol2, Solution 2: the points trick (8 lines, chapter "Solution 2: the points trick")
- L0: each red marble gets a "2" badge (two pips), each blue a "1" badge. Legend "red = 2 points, blue = 1 point".
  Shown: 2, 1.
- L1: one red marble leaves: points counter on the box shows `-2`; two blue marbles enter: `+1 +1 = +2`. Net `0`.
  Shown: 2 (−2, +2; the +1 +1 badges are fine).
- L2: banner "points never change". No new numbers.
- L3: start bar (5 red `k` blocks, 3 blue `k` blocks): `5k \times 2 = 10k`, `3k \times 1 = 3k`,
  `10k + 3k = 13k` points. Shown: 5k, 3k, 10k, 13k (and the ×2, ×1).
- L4: end bar (3 red, 5 blue blocks, now labelled `m` in purple): `3m \times 2 = 6m`, `5m \times 1 = 5m`,
  `6m + 5m = 11m` points. Shown: m, 3m, 5m, 6m, 11m.
- L5: `13k = 11m`; `13` with crossed-out "11?" bubble "no 11 inside" → "k is a multiple of 11". Shown: 13k, 11m, 13, 11.
- L6: **required on screen:** `k = 11`, `13 \times 11 = 11 \times m \;\Rightarrow\; m = 13`, then
  `8 \times 11 = 88` with a small green check "same as Solution 1". Shown: 11, 13, 8, 88.
  (The voice doesn't say 39 / 65 here; don't show them on this line.)
- L7: tag "fixed trade (1 out → 2 in)? look for what never changes". Shown: 1, 2.

## traps (5 lines, chapter "Common traps"). Key visual: a test table, one row per choice.
- Table columns: "choice | total ÷ 8 = k | k a multiple of 11?". Rows fill as named.
- L0: all five choice chips line up; each gets `= 8 \times \_` slot (empty for now) and a green "5 : 3 ✓ at start" tag
  over the whole row. Shown: 8, 5, 3.
- L1: red trap card A: `40 = 8 \times 5`. Table row A: 40 | 5 | (pending). Shown: A, 40, 8, 5.
- L2: on card A: `k = 5`, `11x = 16 \times 5 = 80`, `80 \div 11` with a red ✗ "not whole". Table row A gets ✗.
  Shown: 5, 11, 16, 80.
- L3: rows B `64 = 8 \times 8` and C `80 = 8 \times 10` (k = 8, k = 10). Shown: 64, 8, 80, 10.
- L4: row E `96 = 8 \times 12` (k = 12); then ✗ on rows B, C, E together ("8, 10, 12: not multiples of 11"). Row D
  (88 | 11 | ✓) may glow green at the end of L4 (88 is already revealed). Shown: 96, 8, 12, 10, 11.

## variant (2 lines, chapter "Your turn: three for one")
- L0: new card: "A jar: red : blue = 3 : 2. Leo takes out some red and puts in **3 times** as many blue." Small jar figure
  with 3 red + 2 blue marbles; icon row "1 red out → 3 blue in". Shown: 3, 2, 3 (and 1).
- L1: card adds "Now red : blue = 1 : 2. Smallest number of marbles at first?" Shown: 1, 2.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, variant card visible.

## variant-answer (7 lines, chapter "Three for one: the answer")
- L0: legend "red = 3 points, blue = 1 point"; one red out `-3`, three blue in `+1+1+1 = +3`. Shown: 3, 1.
- L1: `3k \times 3 = 9k`, `2k \times 1 = 2k`, `9k + 2k = 11k`. Shown: 3k, 2k, 9k, 11k.
- L2: `1m \times 3 = 3m` (write `m \times 3 = 3m`), `2m \times 1 = 2m`, `3m + 2m = 5m`. Shown: m, 2m, 3m, 5m.
- L3: `11k = 5m`; "11: no 5 inside" → "k is a multiple of 5". Shown: 11k, 5m, 11, 5.
- L4: `k = 5`: `3 \times 5 = 15` red, `2 \times 5 = 10` blue, `15 + 10 = 25` (25 after the short pause), green badge
  **25 marbles**, chime at the END of the line. Shown: 5, 3, 15, 2, 10, 25.
- L5: `5m = 11 \times 5 = 55 \;\Rightarrow\; m = 11`; red `15 \to 11`, `15 - 11 = 4` out. Shown: 5, 11, 55, 15, 4.
- L6: `3 \times 4 = 12` blue in, `10 + 12 = 22`, `11 : 22 = 1 : 2` green check. Shown: 3, 4, 12, 10, 22, 11, 1, 2.

## recap (3 lines, chapter "Recap")
- L0: card "Give the ratio's parts one size, k. Find the smallest k that keeps every count whole." Mini parts bar with
  `k` blocks. Shown: k.
- L1: card "Fixed trade? Look for what never changes." Mini red(2) / blue(1) point badges.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Try a trade of your own!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"Red to Blue: How Many?"** (alt: "Mostly Red → Mostly Blue?").
- Figure: two big boxes side by side, left box mostly red marbles with a `5 : 3` tag, right box mostly blue with a
  `3 : 5` tag, a purple arrow "1 red out, 2 blue in" between them. Never 88, 11, 16, 39/65 or any choice value; no
  captions, no choice row.

## meta.json text
- **title** (58 chars): `AMC 8 Practice: Ratio Word Problem — Maria's Marble Swap`
- **description** line 1: `AMC 8 practice problem on ratios: marbles go from 5:3 red to blue to 3:5 after a trade, solved with a shared multiplier and a clever counting shortcut. (Level 5 of 5)`
  Then:
  `Maria takes some red marbles out of a box and puts in twice as many blue ones, flipping the ratio. What is the smallest number of marbles the box could have held?`
  `Vantee solves it two ways, tests every answer choice, and gives you a three-for-one variant to try.`
  (then the chapter lines from tts.py)
- **pinned_comment**: `A box has red and blue marbles in the ratio 5:3. Maria takes out some red marbles and puts in twice as many blue marbles. Now the ratio of red to blue is 3:5. What is the smallest number of marbles that could have been in the box at first? Comment your answer before you watch the solution!`
