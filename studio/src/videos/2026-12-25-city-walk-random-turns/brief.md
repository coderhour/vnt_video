# Builder brief: 2026-12-25-city-walk-random-turns

Question id: `amc_practice_amc10_counting_template:c1-317` (AMC 10, level 4, no figure in the bank)
Prompt: A path from (0,0) to (6,4) is chosen at random. Each step moves 1 unit right or 1 unit up. All such paths are equally likely. A turn is a place where an up step follows a right step or a right step follows an up step. What is the expected number of turns?
Choices: A 12/5, B 108/25, C 24/5, D 16/3, E 48/5. Answer **C = 24/5**. Variant answer **15/4**.
Core trick: add up the chance of a turn (8/15) over the 9 places where two steps meet.

Hook pattern: "real-world setup" (as assigned). 58 lines. App-first: no mp4 (`"mp4": "pending"`). `verify.py` asserts every number.
Near relatives, not duplicates: `2026-12-14-three-turn-paths`, `2026-11-30-five-turn-paths` (count paths with a fixed number of turns),
`2026-12-25-pep-in-pepper` (also adds chances over places, but for a three-letter word).

## Global rules
- Never highlight chip C, or show 24/5 as a result, before `sol1-total` L4. 24/5 may stand as one of five plain choices from `question` L4. No live "average" readout anywhere.
- 8/15 first appears in `sol1-chance` L4 (after 48/90). 72/15 first in `sol1-total` L3.
- 15/4 never before `variant-answer` L3.
- "Checkpoint" = the place where one step meets the next. The start and the end are NOT checkpoints: draw them differently (home pins), never numbered.
- Colors: right step = blue `#3b82f6`, up step = orange `#f59e0b`, turn = purple `#7b61ff` ring, green `#0cc281` = answer, red `#ef4343` = trap cards only.
- Right and up everywhere: y points up in the maths, so on screen up = smaller y. Cards read "→" and "↑", with the word under it when large.
- Fractions in `\dfrac`, digits at least 48 px; stage above y = 860; chimes at the END of the answer line.
- L0 = first line of a scene, as in `at(scene, i)`.

## Shared drawings
- `Map(cols, rows)`: a plain street grid. Big map: 6 × 4 blocks, block 100 px, (0,0) at screen (180, 700), so (x, y) → (180 + 100x, 700 − 100y); (6,4) at (780, 300).
  Corner labels "(0, 0)" below-left and "(6, 4)" above-right. One block is one unit in both directions.
- `Path(word)`: steps drawn one by one from (0,0), blue for R, orange for U; each turn gets a purple ring.
  - P3 = RRRUURRRUU: turns at (3,0), (3,2), (6,2). The default example.
  - P1 = RRRRRRUUUU: one turn at (6,0).
  - P8 = RURURURURR: eight turns at (1,0), (1,1), (2,1), (2,2), (3,2), (3,3), (4,3), (4,4); then two right steps along the top.
- Tiny map: 2 × 1 blocks. Three copies side by side, block 170 px: RRU (turn at (2,0)), RUR (turns at (1,0) and (1,1)), URR (turn at (0,1)).
- `CardRow(word)`: ten cards 120 × 160, centers x = 240 + 160i (i = 0…9), y = 420, "→" blue or "↑" orange. Checkpoints = nine small circles between
  neighboring cards at x = 320 + 160i (i = 0…8), y = 560, numbered 1–9.

## Scenes
**intro** (chapter "The question", 2). Frame 0: big map as streets with a house at (0,0) and a friend's house at (6,4), no route yet. L0: "6 east" along the bottom, "4 north" up the right
side. L1: P3 draws itself, no rings and no count; big "How many turns, on average?".

**question** (6). The full question card is up from the scene's first frame, exact bank text, small map with the unringed P3 beside it. L0 marks "(0,0) to (6,4)" and "at random".
L1 marks "1 unit right or 1 unit up" and "equally likely". L2: two mini corners, right-then-up and up-then-right, each ringed, "turn"; a mark on that sentence.
L3 marks "expected number of turns". L4: chips A `\dfrac{12}{5}`, B `\dfrac{108}{25}`, C `\dfrac{24}{5}`; L5: D `\dfrac{16}{3}`, E `\dfrac{48}{5}`, one row at y about 760.

**asked** (4). L0: name line, map stays. L1: "expected = average over all the paths". L2: P3 redraws, rings 1, 2, 3 land one at a time. L3: P1 with "1 turn", then P8 with "8 turns"
(on a second small map or replacing P3). Do not show an average or a midpoint of 1 and 8.

**try1** pause, `hold: 5`, `<Countdown seconds={5}>`, question and choices visible.

**sol1-tiny** (chapter "Solution 1: Nine Checkpoints", 7). L0: one empty tiny map. L1: the three copies with their paths, rings on the turns, tags "1", "2", "1".
L2: `\dfrac{1+2+1}{3} = \dfrac{4}{3}`. L3: the tiny maps shrink to the left as rows of a table; columns "checkpoint 1", "checkpoint 2" (each row's path as three arrows, the checkpoints between them).
L4: purple ticks: RRU → – ✓; RUR → ✓ ✓; URR → ✓ –. Column 1 `\dfrac{2}{3}`, then column 2 `\dfrac{2}{3}`. L5: `\dfrac23 + \dfrac23 = \dfrac43`, with the same four ticks pulsing
("same 4 turns, counted by column"). L6: plan pill: "chance of a turn at each checkpoint → add".

**sol1-cards** (4). L0: big map with P3; counts "6 right", "4 up", "6 + 4 = 10 steps". L1: sorted cards, 6 blue then 4 orange, on "shuffle" they swap with whole, valid positions into P3's order;
the map path follows. L2: a second shuffle gives another path (use URRURRRUUR); "all 210 orders equally likely" is NOT shown, only "every order equally likely". L3: circles 1–9 pop between the cards, `10 - 1 = 9`.

**sol1-chance** (5). Card row turned face down except where named; cards 1 and 2 enlarged, circle 1 ringed. Two rows on the panel.
L0: two blank slots. L1: slot 1 = "→", pool "6 right + 4 up", `\dfrac{6}{10}`. L2: one right leaves the pool (5 right + 4 up = 9), slot 2 = "↑", `\dfrac{6}{10}\times\dfrac{4}{9} = \dfrac{24}{90}`.
L3: second row, slot 1 "↑", slot 2 "→", pool 6 right + 3 up, `\dfrac{4}{10}\times\dfrac{6}{9} = \dfrac{24}{90}`. L4: `\dfrac{24}{90}+\dfrac{24}{90} = \dfrac{48}{90} = \dfrac{8}{15}`, "÷ 6" on top and bottom.

**sol1-total** (6). L0: face-down row, a frame slides from cards 1–2 to 5–6 to 9–10. L1: `\dfrac{8}{15}` lands under each of the nine circles. L2: circles 1 and 2 linked by a dotted arc,
"can affect each other"; small inset of the tiny-map table with its columns still adding to 4/3, "averages still add". L3: `9 \times \dfrac{8}{15} = \dfrac{72}{15}`.
L4: "÷ 3" top and bottom, `= \dfrac{24}{5}`, chip C green, chime at the line END (the one strong beat). L5: number line 0–9 with a mark just left of 5, labelled `\dfrac{24}{5} < 5`.

**sol2-pair** (chapter "Solution 2: Pair Up the Cards", 5). L0: cards gain numbers →1…→6, ↑1…↑4. L1: any → next to a ↑ gets a purple link. L2: →2 and ↑3 lifted out in purple, "side by side?".
L3: ten empty slots; arcs from slot 1 to the nine others, then `\dfrac{10 \times 9}{2} = 45`. L4: nine short links between neighbor slots light up, `\dfrac{9}{45} = \dfrac{1}{5}`.

**sol2-total** (3). L0: a 6 × 4 table, rows →1…→6, columns ↑1…↑4, 24 cells; `6 \times 4 = 24`. L1: each cell shows `\tfrac15` as a purple dot (key: "each cell adds 1/5"), `24 \times \dfrac15 = \dfrac{24}{5}`,
a check next to Solution 1's 24/5. L2: pill "neighbors in a shuffled row".

**traps** (chapter "Common traps", 5). One red card at a time, its chip at the top left.
- A (L0): `9 \times \dfrac{24}{90} = \dfrac{12}{5}`, "right → up only"; a corner up → right ringed as missed.
- B (L1–L2): L1 `\dfrac{6}{10}\times\dfrac{4}{10}` with the second 10 in red, `9 \times 2 \times \dfrac{24}{100} = \dfrac{108}{25}`; L2 the pool with one card gone, 10 crossed out → 9.
- D (L3): `10 \times \dfrac{8}{15} = \dfrac{16}{3}`; ten cards, nine circles.
- E (L4): `2 \times \dfrac{24}{5} = \dfrac{48}{5} > 9`; nine circles.

**variant** (chapter "Your turn: a variant", 2). A straight string (not a loop) of eight beads, example order red, blue, red, red, red, blue, blue, red. L0: beads drop in. L1: one place where the colors differ is
ringed as an example, without counting the rest; `? = ` stays open.
**try2** pause, `hold: 5`, `<Countdown seconds={5}>`, beads and question visible.

**variant-answer** (4). Beads face down (grey). L0: seven circles between eight beads, `8 - 1 = 7`. L1: `\dfrac58\times\dfrac37 = \dfrac{15}{56}`. L2: `\dfrac38\times\dfrac57 = \dfrac{15}{56}`, then
`\dfrac{30}{56} = \dfrac{15}{28}`. L3: `7 \times \dfrac{15}{28} = \dfrac{15}{4}` green, chime at the line END; small side note "pairs: 5 × 3 × 1/4 = 15/4 ✓" (7 of 28 pairs of places are side by side).

**recap** (chapter "Recap", 3). L0: "chance at each place → add them up", with the nine circles each carrying 8/15. L1: "works even when places affect each other", the dotted arc from `sol1-total`.
L2: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Title and Thumb
Pairs considered (title hook / thumb hook):
1. "Random City Walk: How Many Turns?" / "Zigzag or Straight?" (chosen)
2. "210 Paths: What's the Average Turn Count?" / "Count Them All?"
3. "6 Right, 4 Up, Shuffled: How Twisty?" / "Guess the Corners"
4. "Think It's 16/3? One Corner Too Many" / "Ten or Nine?"
5. "A Random Route to a Friend's House" / "Turn or Go On?"
1 beats 2 because it reads in 33 characters, needs no maths words to make sense, and leaves room for the "AMC 10 Expected Value" search words.

`Thumb` (`ThumbFrame`): chip "AMC 10 Practice". Hook 96 px "Zigzag or Straight?" ("Zigzag" in purple). Figure: the 6 × 4 street map, big, with P8 (zigzag, purple) and P1 (one corner, grey-blue) both going
from house to house. No numbers, no turn count, no choices.
