# Builder brief: 2026-12-25-four-bags-reds-again

Question `amc_practice_amc10_counting_template:c3-008` (AMC 10-style, level 4, conditional probability).
Prompt: "Four bags are numbered 1, 2, 3, 4. Bag k contains k red marbles and 4 − k blue marbles. One of the four bags is chosen uniformly at random. Two marbles are drawn from the chosen bag one at a time with replacement, and both are red. Next, two marbles are drawn from the same bag without replacement. What is the probability that both of these new marbles are also red?"
Choices A 5/12 | B 7/12 | C 41/60 | D 127/180 | E 59/80. Answer **D, 127/180**.
Core trick: two reds (with replacement) weight bag k by k²; then average the without-replacement chance with those weights (Bayes).
Variant: three bags of three marbles with 1, 2, 3 reds, ONE red seen and put back, then two draws without replacement → **11/18**. `verify.py` lists every equally likely story and asserts all numbers here.
L0 = first line of a scene. Hook pattern: **trap-first** (assigned). Sign-off: "You have got this!"
Related, not duplicates: `2026-11-19-red-marble-which-bag` (two bags, one draw), `2026-12-24-three-heads-which-coin` (coins, same kind of clue). Here the clue is drawn WITH replacement and the question is WITHOUT.

Title: "2 Reds From a Mystery Bag: 2 More? | AMC 10 Probability" (55 chars). **Thumb hook: "Think it's 5/12?"**
Pairs considered: "2 Reds From a Mystery Bag: 2 More?" + "Think it's 5/12?" (chosen: it states the whole puzzle, and the thumb adds a wrong value to argue with); "Red, Red… Red, Red?" + "Use the clue" (runner-up: catchy, but no bag, so the puzzle isn't clear); "4 Bags, 4 Red Draws" + "What are the odds?" (reads as four draws from the start); "Think It's 5/12? Look Again" + "Which bag?" (names no object; close to the older bag video's title); "Marbles Back In, Then Not" + "Spot the switch" (unclear alone).
meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py. App-first: no mp4.

## Global rules
- Never highlight choice D or show 127 or 127/180 as a result before `sol1-answer`: 127 on L3 (end of the line), 127/180 and the badge on L4. The plain choices row on the question card is fine, and so is 180 alone on `sol1-answer` L0.
- 30 not before `sol1-clue` L7. 1, 4, 9, 16 only as each line speaks them (L4, L5, L6). Red-pair counts 0, 1, 3, 6 only from `sol1-pairs` L2.
- The mystery bag stays grey with "?" everywhere; never show which bag it is.
- Variant: 6 ways, 18, 11 and 11/18 only in `variant-answer` on their lines. No choices for the variant.
- "with replacement": the drawn marble visibly goes back before the next draw, and also after the second one. A bag in the clue stage always ends with all its marbles. In the last stage the marble stays out.
- Red marbles `#ef4343`, blue marbles `#3b82f6`. Since red is the marble colour, trap cards use a red border plus a cross icon, not red fills. "Fits the clue" highlight = green `#0cc281`; weights/bags accent = purple `#7b61ff`.
- Fractions with `\dfrac`, digits ≥ 48 px, one idea per row. Stage above y = 860. No `Math.random()`; ways and pairs are listed in a fixed order.

## Figures (reuse one component each)
**Bag(k, n)**: rounded sack 300 wide × 260 tall with its number on a tag above; marbles r = 38 in a 2 × 2 block at offsets (±55, ±50), filled reading order, reds first: bag 1 R B B B, bag 2 R R B B, bag 3 R R R B, bag 4 R R R R. Four bags at x = 330, 750, 1170, 1590.
**Mystery bag**: the same sack, solid grey, big "?".
**Way grid(k)**: 4 × 4 cells, 40 px each (160 × 160), rows = first draw, columns = second draw, marble dots R/B along both edges. A cell is green when row and column are both red, so the green block is exactly the k × k top-left square. This is the key visual.
**Pair block(k)**: the bag's four marbles at the corners of a 170 px square with all 6 joining segments. A segment is red-bold when both ends are red, else light grey. Order in `sol1-pairs` L1: 3 segments from marble 1 (top-left), then 2 new from marble 2 (top-right), then 1 from marble 3 (bottom-left) to marble 4. The two diagonals cross at the centre: draw no dot there, or it looks like a fifth marble.
**Ledger**: one row per bag (y = 230, 370, 510, 650; total at 790): bag tag x 200, ways x 520, `×` x 700, red pairs x 860, `=` x 1010, good stories x 1190.

## Scenes
**intro** (from frame 0): the mystery bag centre-left, two red marbles beside it. L0 a card `\dfrac{5}{12}` with a cross on "wrong". L1 the two reds pulse, tag "clue".
**question**: full card with the exact prompt and the choices row at once; the four bags small beside or below it. L0 four bags. L1 each bag's reds glow in turn (1, 2, 3, 4). L2 grey bag; draw red, back in, draw red, back in; Mark "with replacement". L3 Mark "without replacement"; two empty dashed marble slots outside the bag. L4 Mark "both of these new marbles are also red", "?" on the slots. L5–L6 the choices as spoken.
**asked**: L0 name line, no wordmark. L1 "bag 1? 2? 3? 4?" around the grey bag, then "R, R = clue". L2 goal chip `R R → ? ?`, tag "same bag".
**try1**: pause card, question visible, `<Countdown seconds={5}>`.

**sol1-clue**: L0 the four bags with a "count" header. L1 one empty way grid: 4 rows, then 4 columns; a marble goes back in. L2 all four grids, `4 \times 4 = 16` over each, tag "all equally likely". L3 header "keep red, red": other cells wait at 25 %, but light the green cells only on the next lines. L4 grid 1, `1 \times 1 = 1`. L5 grid 2, `2 \times 2 = 4`. L6 grid 3 `3 \times 3 = 9`, then grid 4 `4 \times 4 = 16`. L7 `1 + 4 + 9 + 16 = 30`, "ways that fit the clue".
**sol1-pairs**: L0 four neutral marbles as a square. L1 the segments draw 3, 2, 1: `3 + 2 + 1 = 6`. L2 the four pair blocks; block 1 gets `0`. L3 block 2 `1`, block 3 `3`, block 4 `6`, on the words.
**sol1-answer**: ledger with the ways 1, 4, 9, 16 (green) and red pairs 0, 1, 3, 6. L0 `30 \times 6 = 180`, with one way branching into 6 pair twigs; tag "all equally likely". L1 `1 \times 0 = 0`. L2 `4 \times 1 = 4`, `9 \times 3 = 27`. L3 `16 \times 6 = 96`, then `0 + 4 + 27 + 96 = 127`. L4 `\dfrac{127}{180}`, badge "D", chime at the END of the line: the strong motion beat.

**sol2-bets**: L0 the grey bag over the four bags. L1 `\dfrac14 \times \dfrac14 = \dfrac{1}{16}`. L2 `\dfrac{4}{16}, \dfrac{9}{16}, \dfrac{16}{16}` in their columns (small working `\dfrac24 \times \dfrac24` etc.). L3 the tops glow; four purple bars to scale (30 px per part: 30, 120, 270, 480 px); `1 + 4 + 9 + 16 = 30`. L4 `\dfrac{16}{30}` on bag 4's bar, tag "favorite, not certain"; also put `\dfrac{1}{30}, \dfrac{4}{30}, \dfrac{9}{30}` on the other bars (needed for the next scene).
**sol2-average**: L0 second column "two new reds": `0, \dfrac16, \dfrac36, \dfrac66` (small pair blocks as the source). L1 `\dfrac{1}{30} \times 0 = 0`, `\dfrac{4}{30} \times \dfrac16 = \dfrac{4}{180}`. L2 `\dfrac{9}{30} \times \dfrac36 = \dfrac{27}{180}`, `\dfrac{16}{30} \times \dfrac66 = \dfrac{96}{180}`. L3 `\dfrac{4 + 27 + 96}{180} = \dfrac{127}{180}`, check, chime at line end. L4 tip chips "small numbers → count stories", "too many stories → weigh the bags".
**traps**: one card at a time.
A (L0–L1): four equal bars; `\dfrac{0 + 1 + 3 + 6}{4 \times 6} = \dfrac{10}{24} = \dfrac{5}{12}`; the R R clue crossed out.
B (L2–L3): bars 1, 2, 3, 4, `1 + 2 + 3 + 4 = 10`; then `\dfrac{1 \times 0 + 2 \times 1 + 3 \times 3 + 4 \times 6}{10 \times 6}`, next row `\dfrac{0 + 2 + 9 + 24}{60} = \dfrac{35}{60} = \dfrac{7}{12}`; tag "clue = only one R".
C (L4): the ledger with bag 2's row crossed out, `0 + 27 + 96 = 123`, `\dfrac{123}{180} = \dfrac{41}{60}`.
E (L5–L6): a marble going back in at the end, crossed out. L5 `\dfrac{1 + 16 + 81 + 256}{30 \times 16} = \dfrac{354}{480} = \dfrac{59}{80}`. L6 bag 3: `\dfrac34 \times \dfrac34 = \dfrac{9}{16}` against `\dfrac36 = \dfrac{8}{16}`.
**variant**: three bags of three (marbles r 42 in a triangle: one above two), reds 1, 2, 3, at x = 480, 960, 1440. Card text: "Three bags hold 3 marbles each, with 1, 2 and 3 red. Pick a bag at random and draw one marble. It is red. Put it back. Then draw two marbles from the same bag without replacement. What is the probability that both are red?" L1 grey bag, one R out and back in. L2 two dashed slots.
**try2**: pause card, variant card visible, `<Countdown seconds={5}>`.
**variant-answer**: L0 each red marble in each bag gets a green ring, one ring = one way; `1 + 2 + 3 = 6`. L1 triangle of 3 marbles with 3 segments; `6 \times 3 = 18`. L2 red pairs `0, 1, 3`. L3 `1 \times 0 = 0`, `2 \times 1 = 2`, `3 \times 3 = 9`, `0 + 2 + 9 = 11`. L4 `\dfrac{11}{18}`, chime at line end.
**recap**: L0 four equal bars grow to 1, 4, 9, 16 as R R appears. L1 two steps: "keep what fits the clue" → "count the ones you want". L2 `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook "Think it's 5/12?" at 96 px in 2 lines ("Think it's" / "5/12?"), "5/12?" in red `#ef4343`. Figure: the big grey "?" bag (about 380 px) with two red marbles beside it and two dashed "?" slots below them. No other fractions, no choices.
