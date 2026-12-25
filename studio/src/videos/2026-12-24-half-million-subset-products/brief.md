# Builder brief: 2026-12-24-half-million-subset-products

Question `amc_practice_amc10_algebra_template:c6-069` (AMC 10, level 4, algebra). Answer **19/21 = choice B** (index 1).
Variant (1/k for every nonempty subset of {2, …, 9}): **4**.
Choices on screen, in order: A 10/21, B 19/21, C 19/20, D 20/21, E 40/21 (`\dfrac`).
Contract: `narration.json` (58 lines, `caption_digits: true` + `captions` map; if TTS forces a reword of a line, update its `captions` key too)
and `verify.py` (full enumeration of all 524,287 subsets, both solutions, every wrong choice, the variant).
Line numbers below are 0-based within the scene, like `at(scene, i)`. Coordinates are px on 1920×1080, y down.
Hook pattern: **trap-first** (assigned, fits). Sign-off: "Keep exploring!" (recap L2).

Title: "Add 524,287 Subset Products? No Way! | AMC 10 Algebra" · **Thumb hook: "Think It's 40/21?"**
Pairs considered: (1) chosen; (2) "Half a Million Products, One Sum | AMC 10 Algebra" + "Think It's 40/21?" (runner-up: no "subset");
(3) "Every Subset of 2 to 20, Multiplied | AMC 10 Algebra" + "Add Them All?"; (4) "Sum of Products Over All Subsets | AMC 10 Algebra" + "40/21? Nope!" (dry);
(5) "The Subset Sum That Collapses | AMC 10 Algebra" + "Half a Million?" (hints the method). (1) won: exact true number, a dare, and the search word "subset".
meta.json's description has a `CHAPTERS` placeholder line: replace it with tts.py's chapter lines.

Related, not a duplicate: `2026-12-14-eighteen-brackets-product` multiplies a similar bracket chain that is GIVEN. Here the new idea is
turning a sum over subsets into brackets, plus the empty set. Don't reuse its tally board, square dot grids or bracket track.
No bank figure; nothing is to scale.

## Look (one mapping all video long)
- **Number tile**: rounded square 104 px, number 52 px. Under it its **fraction card** (white, purple `#7b61ff` outline, `\dfrac` ≥ 48 px).
- "In the subset" = green `#0cc281` fill; "left out" = grey outline, 40% opacity. Traps red `#ef4343`; correct `#21c45d`.
- **Main strip** (intro, question, asked): tiles 2, 3, 4, 5, "⋯", 19, 20, centers x = 420, 600, 780, 960, 1140, 1320, 1500, y = 300.
- **Subset row**: a chip with its tiles, "→", its product. Always show the subset beside its product.
- KaTeX rows ≥ 56 px, stage above y ≈ 860, longest row ends before x ≈ 1880. Numbers ≥ 48 px.

## Global rules
- Before sol1-pattern L3, 19/21 appears only as a plain choice chip; never highlight B before that line's end.
- 40/21 is allowed from frame 0 (it is the hook). Don't say WHY it is wrong, and show no "empty set", ∅ or "− 1" goal, before sol2-brackets L4.
  (The question's own "k² − 1" is fine.) Never mark any other choice wrong before traps.
- No brackets `(1 + …)` before sol2-brackets L0. No general formula (n − 1)/(n + 1) on screen: it isn't spoken. Use "one below / one above" tags.
- sol1's pattern is a guess, so label it "pattern" and not "proof" until sol2.
- Every `=` in a row must be true. Never write a running `40/21 = 19/21`; write `\dfrac{40}{21} - \dfrac{21}{21} = \dfrac{19}{21}`.
- Variant working and answer (3/2 × 4/3 chain, 10/2, 5, 4 as a total) never before variant-answer.
- Chimes on sol1-pattern L3 (soft), sol2-chain L8, variant-answer L3, at line END. Quiet tick per countdown second.

## Scenes
**intro** (chapter "The question", 2 lines, ≤ 8 s). Frame 0: main strip with numbers, big `\dfrac{40}{21}` card at (960, 580).
L0: on "It's wrong" a red ✗ stamps on the 40/21 card. L1: pill "524,287 products" (spoken "over half a million"), with small product
chips raining into a pile; keep the pile below the strip and off the text.

**question** (7). Full card AND the A–E choice row up at the start of L0 (choices dimmed until voiced): "For each nonempty subset S of {2, 3, 4, …, 20}, let p(S) be the
product of the numbers 1/(k² − 1) for all k in S. What is the sum of p(S) over all nonempty subsets S?" Strip under the card at y = 560,
choice row at y = 780.
L0: highlight {2, 3, 4, …, 20}; three sample tiles pop green. L1: `k \to \dfrac{1}{k^2 - 1}` lit. L2: highlight "product". L3: highlight "sum … over all nonempty subsets".
L4 "Hi, I'm Vantee.": no change. L5: chips A, B, C light. L6: chips D, E light. No red or green on any chip.

**asked** (2). L0: tiles 2 and 3 green, others grey. Rows `2^2 - 1 = 4 - 1 = 3`, then `2 \to \dfrac13`.
L1: `3 \to \dfrac{1}{3^2 - 1} = \dfrac18`; then the subset row {2, 3} → `\dfrac13 \times \dfrac18 = \dfrac1{24}`. On its last words, a "grand total = ?" box
appears and the 1/24 drops in as one of many.

**try1** pause, `hold: 5`, `<Countdown seconds={5}>`, question and choices still visible.

**sol1-small** (chapter "Solution 1: start tiny", 5). Left: the current list as tiles. Center: subset rows (x ≈ 700). Right: a "totals" column
(x ≈ 1560) that stays through sol1: "list ends at 2 / 3 / 4", one total each.
- L0: main strip folds down to the single tile 2. L1: row {2} → 1/3; total 1/3 lands in the column.
- L2: tile 3 slides in; rows {2}, {3}, {2, 3} appear on their words. L3: products 1/3, 1/8, 1/24 on their words, then
  `\dfrac{8}{24} + \dfrac{3}{24} + \dfrac{1}{24} = \dfrac{8+3+1}{24}` (the three products morph to twenty-fourths).
- L4: `= \dfrac{12}{24} = \dfrac12`; 1/2 lands in the column.

**sol1-grow** (5). Three boxes, which are the three groups of subsets after 4 joins: "old subsets" (3 chips), "4 alone" (1 chip), "4 + an old subset" (3 chips).
- L0: tile 4 slides in with `\dfrac1{15}`; box 1 shows chips {2}, {3}, {2, 3} and total 1/2. L1: box 2: {4}, 1/15; box 3: a tile 4 clips onto a COPY of each
  old chip: {2, 4}, {3, 4}, {2, 3, 4}.
- L2: box 3: `\left(\dfrac13 + \dfrac18 + \dfrac1{24}\right) \times \dfrac1{15}`, then `\dfrac12 \times \dfrac1{15} = \dfrac1{30}`.
- L3: `\dfrac12 + \dfrac1{15} + \dfrac1{30} = \dfrac{15 + 2 + 1}{30}`. L4: `= \dfrac{18}{30} = \dfrac35`; 3/5 lands in the column.

**sol1-pattern** (5). The totals column moves to center as three big columns: "ends at 2": 1/3, "ends at 3": 1/2, "ends at 4": 3/5.
- L0: 1/2 morphs to 2/4 with "×2" tags. L1: "+1" arrows between the tops (green) and between the bottoms (purple).
- L2: on the "ends at 4" column, tags "one below 4" at the 3 and "one above 4" at the 5. (Same tags may ghost under 2 and 3.)
- L3: "⋯" then column "ends at 20": top 19, bottom 21 land on their words; chip B green. The aha beat.
- L4: a "pattern spotted, not proved yet" pill next to 19/21, arrow to "Solution 2".

**sol2-brackets** (chapter "Solution 2: multiply brackets", 5).
- L0: `\left(1 + \dfrac13\right)\left(1 + \dfrac18\right)`, tile 2 above the first bracket, tile 3 above the second.
- L1: the pick rings land on the 1 and the fraction of each bracket in turn. L2: picking 1/3 turns tile 2 green; picking 1 greys it out.
- L3: 3 rows build as rings move: (1/3, 1) → {2} → 1/3; (1, 1/8) → {3} → 1/8; (1/3, 1/8) → {2, 3} → 1/24.
- L4: 4th row (1, 1) → { } → 1, tagged "empty set", red outline: the key visual, one strong beat. Keep these 4 rows for the traps scene.

**sol2-chain** (10).
- L0: `\left(1 + \dfrac13\right)\left(1 + \dfrac18\right)\left(1 + \dfrac1{15}\right)\cdots\left(1 + \dfrac1{399}\right) - 1` (399 = 20² − 1, shown but not spoken: small "20" tile above it).
  The "− 1" is red-outlined and STAYS on screen, dimmed at the right edge, until L8.
- L1: `1 + \dfrac13 = \dfrac43`, then 9/8, 16/15 under brackets 2 and 3.
- L2: tops morph: 4 = 2×2, 9 = 3×3, 16 = 4×4. L3: bottoms morph: 3 = 1×3, 8 = 2×4, 15 = 3×5; tiny number line showing 3 between 2 and 4.
- L4: `\dfrac{3 \times 3}{2 \times 4} = \dfrac32 \times \dfrac34`. The left factor drops to row 1, the right factor to row 2; the others follow.
- L5: row 1 (y ≈ 420): `\dfrac21 \times \dfrac32 \times \dfrac43 \times \cdots \times \dfrac{20}{19}`; strike each top with the NEXT bottom, in matching colors (the 1 stays as a harmless 1), → `= 20`.
- L6: row 2 (y ≈ 620): `\dfrac23 \times \dfrac34 \times \dfrac45 \times \cdots \times \dfrac{20}{21}`; strike each bottom with the NEXT top → `= \dfrac2{21}`.
  Strike every cancelled number, including the ones the "⋯" hides (cancel the "⋯" too).
- L7: `20 \times \dfrac2{21} = \dfrac{40}{21}`; amber "not done yet" pill; the dimmed "− 1" pulses. No chime here.
- L8: `\dfrac{40}{21} - \dfrac{21}{21} = \dfrac{19}{21}`, chip B green, chime at line END.
- L9: two pills: "tiny list: find the pattern" / "brackets: prove it".

**traps** (chapter "Common traps", 6). Five choice chips on top, B already green; red cards below.
- L0 (E): `\dfrac{40}{21} = 1 + \dfrac{19}{21}`, the 1 tagged "empty set" with the (1, 1) row from sol2. ✗ on E.
- L1: cards C and D side by side, and a "list with only 2: total 1/3" reference card in green between them.
- L2 (C): "last number on the bottom": `\dfrac{19}{20}` ↔ `\dfrac12`, beside `\dfrac13`; `\dfrac12 \ne \dfrac13`; ✗.
- L3 (D): "last number on top": `\dfrac{20}{21}` ↔ `\dfrac23`; `\dfrac23 \ne \dfrac13`; ✗.
- L4 (A): `\dfrac{10}{21} < \dfrac12`, bar cut into 21 parts with 10 filled and a half line at 10.5 parts (to scale).
- L5: the {2, 3} total 1/2 fills the bar to the half line, then tiny extra pieces are added past it with "+" tags (label "more", stop short of naming a value); ✗ on A.

**variant** (chapter "Your turn: a variant", 2). Tiles 2 … 9 (centers x = 540 + 120(n − 2), y = 300) with fraction cards. L0: `k \to \dfrac1k`, cards 1/2 … 1/9.
L1: card "sum of the products over all nonempty subsets of {2, 3, …, 9} = ?". **try2** pause `hold: 5`, `<Countdown seconds={5}>`, card visible.

**variant-answer** (4). L0: `\left(1 + \dfrac12\right)\left(1 + \dfrac13\right)\cdots\left(1 + \dfrac19\right)`. L1: `\dfrac32 \times \dfrac43 \times \cdots \times \dfrac{10}9`.
L2: strikes; leftovers top 10, bottom 2: `\dfrac{10}{2} = 5`. L3: `5 - 1 = 4`, "empty set" tag on the 1, chime at line END.

**recap** (chapter "Recap", 3). L0: tiles drop into brackets `(1 + a)(1 + b)(1 + c)` one per tile. L1: "− 1" lands, tagged "empty set".
L2: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: "Think It's 40/21?" with "40/21?" in red (stacked `\dfrac` is fine if readable at scale 0.25).
Figure: tiles 2, 3, 4, "⋯", 20 in one big row, with cards 1/3, 1/8, 1/15 under the first three; 2 and 4 lit green, joined by a loop.
No answer, no choice row, no "empty set", no ✗.
