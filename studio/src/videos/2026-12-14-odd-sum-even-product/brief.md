# Build brief: 2026-12-14-odd-sum-even-product

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-862` (difficulty 5). Answer **3/8**
(Choice C, index 2). Variant (four dice, product even AND sum even) answer **7/16**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-18-dice-sum-divides-product`** (two dice, sum divides product, also a "which is more likely" opener).
Same topic only (different method). Keep visuals different: that video used a 6×6 grid / list by sums. Here: NO 6×6 grid;
use parity "coin" dice and an 8-pattern table. Publish spacing: keep them apart.

**No bank figure.** Visuals = dice (drawn as rounded squares with pips), parity patterns (O/E tiles), fraction rows.
No lengths, nothing to scale. The 8-pattern table is a counting display, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "Kim rolls three standard dice. What is the probability that the product of
the three numbers is even and their sum is odd?"
Choices (in this order): A \(\dfrac{1}{8}\), B \(\dfrac{1}{4}\), C \(\dfrac{3}{8}\), D \(\dfrac{1}{2}\), E \(\dfrac{7}{8}\).

Hook pattern: **guess-first / which is bigger**: "Guess now: will Kim roll an odd sum more often, or an even product?"
It compares two OTHER events (P(odd sum)=1/2, P(even product)=7/8); it says nothing about the asked probability's size
and rules out no choice. The guess is answered in sol1-guess (even product wins).

## Colors
- ODD = secondary violet `#7b61ff` (O tiles, odd pips highlighted), EVEN = primary green `#0cc281` (E tiles).
- Trap cards red `#ef4343`; the correct 3/8 chip success `#21c45d`.
- Dice: white rounded squares, dark `#333333` pips, ~150 px for the big ones, ~90 px in rows.

## Global rules
- Never show 3/8, a ✓ on the C chip, "3 patterns" (as a result), 81, or 81/216 before sol1-both L5 ("Three over eight!").
  In sol1-both L3 the three one-odd patterns may highlight one by one, but no "3" counter until L4.
- In intro / question / asked / try1: no 7/8 or 1/2 as results, no O/E pattern table, no "exactly one odd".
- Never show the variant answer 7/16, "1 + 6", "7 patterns" or 8/16 − 1/16 before variant-answer L5. The variant and try2
  cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Fractions with `\dfrac`, digits ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row.
  Never chain equations (`1/2 = 4/8 − 1/8 = 3/8` is forbidden on one row as a chain of different steps: write
  `\dfrac12 = \dfrac48` then `\dfrac48 - \dfrac18 = \dfrac38` as two rows).
- Answer reveals (sol1-both L5, variant-answer L5): chime at the END of the line.
- Choice chips keep letters A–E here (no letter collision: no variables in the problem).

## Shared visual: parity table
An 8-row (or 2×4 grid) table of patterns of three tiles, each tile "O" (violet) or "E" (green), in this order:
EEE, EEO, EOE, OEE, EOO, OEO, OOE, OOO (grouped by number of odd dice: 0 | 1 | 2 | 3). Group labels under/next to each
group: "0 odd", "1 odd", "2 odd", "3 odd" (shown only from the line that uses them, see scenes). Place as a 4-column grid
(one column per group, 1/3/3/1 rows) centered left (x 120–1100, y 180–760), equations on the right (x 1180–1860).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: three big dice tumbling into place center stage (faces 2, 5, 6 — a neutral roll; not a winning-only hint), with
two cards left/right: violet "odd sum?" and green "even product?", and a "Guess now!" pill between them on "Guess now".
Numbers on screen: 2, 5, 6 as pips only (no digits). No choices yet.

### question, 4 lines
Dice shrink to top (y ≈ 150, scale 0.6); full prompt card under them on L1 ("Hi, I'm Vantee.") so the full question is
on screen by ~5–8 s.
- L2: highlight "three standard dice".
- L3: highlight "product … even" (green) and "sum is odd" (violet).
- L4: choice chips A–E slide in one per value as said: 1/8, 1/4, 3/8, 1/2, 7/8 (no highlight). Must be up by ~8 s.

### asked, 2 lines
Right panel "What we need".
- L1: two rows with check boxes: "product EVEN" (green) and "sum ODD" (violet), joined by a big "AND". Numbers: none.
- L2: a strip of the six faces 1–6 (small dice or numbers); 1, 3, 5 light up violet, 2, 4, 6 green. Numbers: 1, 6, 3, 1, 3, 5.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-patterns (chapter "Solution 1: odd or even patterns"), 3 lines
- L1: the three dice; each die's face morphs into a tile "O" or "E" (only odd/even matters). Numbers: none.
- L2: one die flips like a coin between O and E; under it `P(\text{odd}) = \dfrac{3}{6} = \dfrac{1}{2}` — say-match:
  show "3 odd faces, 3 even faces" then `\dfrac12`. Numbers: 3, 3, 1/2.
- L3: the parity table builds (all 8 patterns, no group labels yet), counter row `2 × 2 × 2 = 8`. Numbers: 2, 2, 2, 8.

### sol1-guess, 5 lines (answers the hook)
Table stays left. Right side shows the hook's two cards again.
- L1: green "even product?" card: rule "at least one E". Numbers: 1 (the word "one").
- L2: OOO row flashes and greys out; the other 7 get a green glow. Row `\text{even product} = \dfrac{7}{8}`. Numbers: 1, 7, 8.
- L3: violet "odd sum?" card: tiny row `odd + odd = even` with two O tiles pairing into an E (cancelling animation).
- L4: highlight the "1 odd" group (3 rows) and the "3 odd" group (OOO) in violet; group labels "1 odd", "3 odd" appear.
  Row `\text{odd sum} = \dfrac{4}{8}`. Numbers: 1, 3, 4, 8.
- L5: the two cards side by side: `\dfrac78` (green, crown/winner badge) vs `\dfrac12` (violet). Numbers: 7/8, 1/2.

### sol1-both, 5 lines
- L1: "BOTH" banner; the 4 odd-sum patterns stay lit (1-odd group + OOO). Numbers: 1, 3.
- L2: OOO gets a red cross (product odd). Numbers: none.
- L3: the three 1-odd patterns (OEE, EOE, EEO) highlight in turn; arrows "1st", "2nd", "3rd" die point at the O tile.
- L4: counter "3 out of 8" appears. Numbers: 3, 8.
- L5: big reveal `\dfrac{3}{8}` (success green), choice chip C gets ✓. Chime at end of line.

### sol1-check, 5 lines
Table fades; three big dice in a row (first die violet outline, others green outline).
- L1: row `6 × 6 × 6 = 216`. Numbers: 6, 6, 6, 216.
- L2: first die shows faces 1, 3, 5 fanned; the other two show 2, 4, 6 fanned. Numbers: 3 (spoken "three odd", "three even").
- L3: row `3 × 3 × 3 = 27`; then the violet outline jumps die 1 → die 2 → die 3. Numbers: 3, 3, 3, 27, 3.
- L4: row `3 × 27 = 81`, then `\dfrac{81}{216}`. Numbers: 3, 27, 81, 216.
- L5: row `\dfrac{81}{216} = \dfrac{3}{8}` with a small "÷ 27" on top and bottom; "It matches!" ✓. Numbers: 27, 81, 216, 3/8.

### sol2 (chapter "Solution 2: take away one case"), 5 lines
A bar of 8 equal cells = all rolls.
- L1: 4 of 8 cells fill violet (odd sum), label `\dfrac12`. Numbers: 1/2.
- L2: inside the violet part, 1 cell gets a red stripe "odd product". Numbers: none.
- L3: row `\dfrac12 × \dfrac12 × \dfrac12 = \dfrac18`; that red cell labelled `\dfrac18`. Numbers: 1/2 ×3, 1/8.
- L4: two rows: `\dfrac12 = \dfrac48`, then `\dfrac48 - \dfrac18 = \dfrac38`; red cell slides out of the bar. Numbers: 1/2, 4/8, 4, 1, 3/8.
- L5: a "When to use it" card: "the two rules clash in just one small case". Numbers: one.

### traps (chapter "Common traps"), 5 lines
Choice chips row on top; one red trap card per line, chip highlighted.
- L1: chip E 7/8: card "only the even product; sum ignored" (mini 7-of-8 glow). Numbers: 7/8.
- L2: chip D 1/2: card "only the odd sum; product ignored". Numbers: 1/2.
- L3: chip A 1/8: OOO tile row: "sum odd ✓, product odd ✗". Numbers: 1/8.
- L4: chip B 1/4: four equal boxes "0 odd | 1 odd | 2 odd | 3 odd", one box picked → `\dfrac14`. (Story is NOT in the
  bank's choice notes, so the line says "what you'd get if"; keep the card text in that conditional, e.g. "if 0, 1, 2, 3
  odd were equally likely".) Numbers: 1/4, 0, 1, 2, 3.
- L5: the four boxes resize to their true weights 1 : 3 : 3 : 1 (pattern tiles inside: 1, 3, 3, 1 rows); "1 odd" box
  shows its 3 patterns, "0 odd" its 1. Numbers: 3, 1 (and the 1/3/3/1 weights drawn as tiles, only 3 and 1 written).

### variant (chapter "Your turn: a variant"), 2 lines
- L1: a fourth die rolls in next to Kim's three. Numbers: 4 (spoken "fourth").
- L2: variant card: "Kim rolls four standard dice. What is the probability that the product of the four numbers is even
  and their sum is even?" Highlight "product even" green, "sum is even" green-outlined. No choices.

### try2 (pause, hold 5)
PauseCard + countdown 5, variant card visible.

### variant-answer, 6 lines
- L1: row `2^4 = 16` patterns (show a compact 16-pattern grid grouped 1 | 4 | 6 | 4 | 1 by odd count, labels hidden
  until used). Numbers: 2, 4, 16.
- L2: groups "0 odd", "2 odd", "4 odd" light up; "4 odd" (OOOO) gets a red cross. Numbers: 0, 2, 4.
- L3: "0 odd" = 1 pattern; "2 odd": list the 6 pairs of dice (1&2, 1&3, 1&4, 2&3, 2&4, 3&4) as the 6 patterns light.
  Numbers: 1, 2, 4, 6.
- L4: row `\dfrac{1 + 6}{16}` (no result yet). Numbers: 1, 6, 16.
- L5: reveal `\dfrac{7}{16}` green. Chime at end.
- L6: two rows: `\dfrac12 = \dfrac{8}{16}` and `\dfrac{8}{16} - \dfrac{1}{16} = \dfrac{7}{16}`. Numbers: 1/2, 1/16 (8/16 shown as
  the converted form; acceptable as the equal of 1/2 written next to it).

### recap (chapter "Recap"), 3 lines
- L1: big card "Sort by how many dice are odd": the 1 | 3 | 3 | 1 grouped table, small.
- L2: two arrows from the "odd count" to "sum odd?" and "product even?". Numbers: one.
- L3: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next roll!" />`.
  Sign-off line exactly: "Roll three dice tonight and sort the odds from the evens. See you at the next roll!"

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 8 Practice")
Hook (96 px): **"Both at Once?"** (no title words). Figure: three big dice (faces 3, 4, 6, pips) with a green "×" badge
reading "even?" and a violet "+" badge reading "odd?". No answer, no choices, no fraction.

## Title / thumb pairs (picked #1)
1. "3 Dice: Even Product AND Odd Sum? | AMC 8 Probability" / "Both at Once?"  ← picked
2. "Kim's 3 Dice: Even Product, Odd Sum? | AMC 8 Probability" / "Guess First!"
3. "Odd Sum or Even Product? Now Both | AMC 8 Probability" / "Roll Three"
4. "Even Product, Odd Sum: 3 Dice Odds | AMC 8 Probability" / "Can You Guess?"
5. "Three Dice, Two Rules: What's the Chance? | AMC 8 Probability" / "Odd + Even?"
#1 beats #2: shorter, the "AND" carries the twist (both at once), and "3 Dice" leads for search; "Kim's" adds nothing.
Query test: "AMC 8 dice probability", "three dice product even sum odd", "AMC 8 odd even probability" → Dice, Even,
Product, Odd, Sum, Probability all in the title.
