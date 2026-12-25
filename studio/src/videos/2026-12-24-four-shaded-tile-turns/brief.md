# Builder brief: 2026-12-24-four-shaded-tile-turns

Question `amc_practice_amc10_counting_template:c1-658` (AMC 10, level 4, counting, no bank figure).
"Four of the nine squares in a 3×3 grid are shaded. Two shadings count as the same if one can be turned to match the other. (Flipping over is not allowed.) How many different shadings are there?"
Choices A 23 / B 31 / C 33 / **D 34** (correct_index 3) / E 126.
Contract: `narration.json` (59 lines) + `verify.py` (asserts every number and every drawn family). Variant: three shaded squares → **22**.
Hook pattern: **real-world setup** (assigned; fits: a tile painted on the front can be turned but not flipped). Sign-off: `SignOff text="See you at the next one!"`.

## Packaging
Title (53 chars): **Shade 4 of 9 Squares: It's Not 126! | AMC 10 Counting**. **Thumb hook: "Same Tile?"** (shares no word with the title).
Pairs considered: (1, chosen) "Shade 4 of 9 Squares: It's Not 126!" / "Same Tile?"; (2) "How Many Truly Different Tiles?" / "Just Turned?"; (3) "Turn the Tile: Why 126 Is Too Many" / "Count It Once!";
(4) "126 ÷ 4 Gives Half a Tile?!" / "Something's Off"; (5) "One Tile, Four Looks: How Many Designs?" / "Not 126?".
(1) beats (4): it states the whole puzzle in 7 words, while (4) needs the solution to make sense.
Thumb (`<slug>-thumb`, ThumbFrame): chip "AMC 10 Practice"; lines "Same", "Tile?" at 96 px ("Tile?" red #ef4343). Figure: two big tiles, cell 88 (264 px each), one above the other or on a diagonal inside the 660×660 right area:
{1,2,3,4} and its quarter turn {2,3,6,9}, with one thick orange curved clockwise arrow between them. No numbers at all (no 34, no 126), no choices.

## Figure: the tile (one shared `Tile` component)
- Cells are numbered 1–9 row by row (1 2 3 / 4 5 6 / 7 8 9). A look = the set of shaded cells. Numbers are for this brief only: do not print them on the tile.
- Big tile: centre (480, 460), cell 140, so x 270–690, y 250–670. Shaded = violet #7b61ff, blank = white, dark 4 px grid lines, 8 px outer border.
- **Turn marker:** a small orange dot just outside the top-left corner of the big tile, turning with it, so a turn is visible even when the look does not change. Side tag "the dot tracks the turn, it is not part of the tile" the first time (sol1-family).
- All turns are clockwise and drawn as a rigid rotation of the whole tile about its centre: cell map 1→3→9→7→1, 2→6→8→4→2, 5 stays. Never morph or cross-fade cells to show a turn.
- Mini tile: cell 44 (132 px); medium tile: cell 60 (180 px). Right panel for rows: x 900–1860, y 110–830.
- Families to draw (all checked):
  - Family of four F4: {1,2,3,4} → {2,3,6,9} → {6,7,8,9} → {1,4,7,8} → home.
  - Families of one: K = {1,3,7,9} (corners); M = {2,4,6,8} (edge middles).
  - Families of two: P = {1,2,8,9} ↔ {3,4,6,7}; Q = {1,4,6,9} ↔ {2,3,7,8}.
- Colours: corner cells outlined orange, edge-middle cells outlined blue, centre grey, only where the script talks about them. Red only for traps, green #21c45d only for the answer.

## Scenes (line indices 0-based)
- **intro** (0–1): line 0: big tile from frame 0, blank for about 6 frames, then cells 1,2,3,4 get painted one by one; a shop shelf line under it. Line 1: the tile makes one quarter turn; text "same tile!" then "How many designs?".
- **question** (0–5): question card on the right from line 0 with the full bank wording; the tile stays left. Line 0: underline "Four of the nine squares". Line 1: tile {1,2,3,4} turns to {2,3,6,9}; highlight "turned to match". Line 2: highlight "Flipping over is not allowed" and show a small crossed-out flip icon; then highlight the goal.
  Lines 3–4: choices A 23, B 31, C 33, D 34, E 126 in one row, all neutral, each appearing on its own word. Line 5 = shared name line.
- **asked** (0–1): line 0: two definition chips, "look = what you see right now", "design = a look with all its turns". Line 1: the four F4 looks as medium tiles in a row with turn arrows between them, one bracket under them "1 design". Goal chip "How many designs?".
- **try1**: pause card, `<Countdown seconds={5}>`, question card visible.
- **sol1-looks** (0–2): line 0: tile pinned with four corner screws, tag "no turning yet". Line 1: 9 × 8 × 7 × 6, each factor landing as one more cell is shaded. Line 2: \dfrac{9·8·7·6}{4·3·2·1} = \dfrac{3024}{24} = 126, chip "126 looks". Note "4·3·2·1 = 24 orders for the same four squares".
- **sol1-family** (0–3): line 0: F4 tile turns four times; each new look drops into a slot on the right (4 slots, the fourth turn returns to the first slot, which pulses "home"). Line 1: "4 looks" bracket, then 126 ÷ 4 = ? Line 2: = 31½ with the ½ in red, half a tile next to it; chip "some families are smaller". Line 3: magnifying glass or chip "Which looks don't change?".
- **sol1-quarter** (0–4): big blank tile. Line 0: orange arrows 1→3→9→7→1. Line 1: blue arrows 2→6→8→4→2, centre glows "stays put". Line 2: two rows on the right: "4 corners: all or none", "4 edges: all or none". Line 3: K, then M appear; small check rows 4 + 0 + 0 = 4 and 0 + 4 + 0 = 4 (corners + edges + centre).
  Line 4: K then M make a quarter turn (the dot moves, the look does not); chip "2 looks → 2 designs".
- **sol1-half** (0–4): line 0: four double arrows through the centre, each pair in its own colour: 1–9, 3–7, 2–8, 4–6. Line 1: partner cells shade together; centre gets a grey ✗ with "2 + 2 = 4, the centre would make it odd".
  Line 2: \dfrac{4·3}{2} = 6 pairs of pairs; six medium tiles in a 3×2 block: K, M, P (2 looks), Q (2 looks). Line 3: K and M grey out with tag "already counted"; the other four stay bright. Line 4: arrow "quarter turn" P ↔ its partner, Q ↔ its partner; two brackets; chip "4 looks → 2 designs".
- **sol1-finish** (0–4): line 0: 126 − 6 = 120. Line 1: row "quarter + quarter = half"; small logic row "quarter keeps the look → half keeps it too", crossed out for these 120. Line 2: 120 ÷ 4 = 30 beside one F4 family. Line 3: table "families of 4: 30 / families of 2: 2 / families of 1: 2", then 30 + 2 + 2 = 34 (34 lands on the spoken word). Line 4: Answer badge, choice D green, chime at the END of the line.
- **sol2-ticks** (0–2): empty table. Row headers = mini tiles, four columns "stay put", "quarter", "half", "three-quarter" with turn icons (0, ¼, ½, ¾). Line 0: rows, then column frame. Line 1: each column header lights on its word. Line 2: demo on P's first look: tick at "stay put", then a turn shows no tick at "quarter".
- **sol2-four** (0–2): line 0: the four F4 rows, ticks only in "stay put", bracket "4 ticks". Line 1: the two P rows, ticks in "stay put" and "half", bracket "4 ticks". Line 2: the K row, four ticks, bracket "4 ticks"; then the big rule card "every design = exactly 4 ticks".
  Use three separate table blocks (swap or stack at row height ≤ 90), rather than seven tall rows.
- **sol2-count** (0–4): one summary table, four columns with totals. Line 0: 126. Line 1: 2 (K, M minis under it), then 6 (six minis). Line 2: 2, with an icon showing ¾ clockwise = ¼ counter-clockwise. Line 3: 126 + 2 + 6 + 2 = 136, then 136 ÷ 4 = 34, chime at END. Line 4: tip card "Families getting messy? Count ticks."; small grey note "This is called Burnside's lemma".
- **traps** (0–4), one red card at a time:
  - line 0, E 126: "126 looks, 0 turns used"; the four F4 looks with "counted 4 times".
  - line 1, B 31: 126 ÷ 4 = 31½, ½ struck out → 31; note "the half means smaller families".
  - line 2, C 33: (126 + 6) ÷ 4 = 132 ÷ 4 = 33, with the two missing "2 + 2" ticks in red.
  - line 3, A 23: flips merge mirror twins; row (136 + 48) ÷ 8 = 184 ÷ 8 = 23, note "4 flips × 12 ticks = 48".
  - line 4: {1,2,3,4} and its left-right mirror {1,2,3,6} side by side with a dashed mirror line; the first one turns through all four looks and never matches; chip "2 designs". Leave it unlabelled as to choice.
- **variant** (0–1): card "Three of the nine squares are shaded. Turns count as the same. Flips are not allowed. How many different shadings?" Tile example {1,2,6} on the left, "THREE" emphasised.
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible, the four empty tick columns as a hint (no numbers).
- **variant-sol** (0–3): the four-column totals table again. Line 0: \dfrac{9·8·7}{3·2·1} = \dfrac{504}{6} = 84 in "stay put". Line 1: corners 0 or 4, edges 0 or 4, centre 0 or 1: possible totals 0, 1, 4, 5, 8, 9, "3" crossed out; 0 lands in BOTH "quarter" and "three-quarter". Line 2: four mini tiles {1,5,9}, {3,5,7}, {2,5,8}, {4,5,6}; 4 in "half". Line 3: 84 + 0 + 4 + 0 = 88, 88 ÷ 4 = 22, chime at END.
- **recap** (0–2): line 0: three-step card "1. each turn: count unchanged looks, 2. add, 3. ÷ number of turns". Line 1: "stay put" column glows. Line 2: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Global rules
- Before sol1-finish line 3, 34 appears only in the neutral choices row; no highlight on D before line 4. No running total of designs before that line (the chips "2 designs" and "2 more designs" are fine, never 32 or 4 added up).
- 22, 84 and 88 never appear before variant-sol; 22 only on line 3.
- No tick totals (136) before sol2-count line 3.
- "Look" and "design" are used exactly as defined in `asked`; never label 126 "designs".
- Every tile on screen in the main problem has exactly four shaded cells (three in the variant), except while it is being painted or blank for the arrows. Never show a mirrored tile outside traps lines 3–4.
- Every number the voice says is on screen at that moment. Maths ≥ 48 px. Stage above y ≈ 860.
- Chapters: The question / Solution 1: sort into families / Solution 2: count the ticks / Common traps / Your turn: a variant / Recap. Put their times at the CHAPTERS line in meta.json.
