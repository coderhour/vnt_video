# Builder brief: 2026-12-01-squares-minus-products

Question `amc_practice_amc10_algebra_template:c2-056` (AMC 10, level 5). Answer **C = 97/12**. Variant answer **5**.
60 narration lines, `caption_digits: true`. Hook pattern: real-world setup (a safe with three secret numbers).
`verify.py` asserts everything below. Pure algebra: no geometry figure; the "figure" is a safe with three dials + the three clue cards.

## Colour code (use everywhere)
- Clue 1 `x² − yz = 3`: primary green `#0cc281`; clue 2 `y² − zx = 4`: secondary purple `#7b61ff`; clue 3 `z² − xy = 5`: amber `#f59e0b`.
- S = x + y + z: a boxed purple chip "S" once it is named. P (sum of squares) green chip, Q (xy + yz + zx) purple-outline chip.
- Traps red `#ef4343`, correct `#21c45d`.

## Scenes
**intro** (frame 0): a simple safe drawing (rounded rectangle, round handle) with three dials labelled x, y, z showing "?" ; three clue cards slide in beside it (the three equations, KaTeX ≥ 56 px). L1: cards appear one by one. L2: a code slot on the safe reads `x² + y² + z² = ?`.
**question**: safe shrinks to top-left; full question card: "Real numbers x, y, z satisfy" + the three equations stacked (each lights up on L2/L3/L4 = clue one/two/three), then "What is x² + y² + z²?" (L5) and the choice row A 1/4, B 47/12, C 97/12, D 25/3, E 49/4 (`\dfrac`, ≥ 48 px) revealed on L5–L7. Full question must be on screen by ~8–10 s (put the equations up at the start of the scene, highlight per line).
**asked**: in clue 1, underline `x²` ("one number squared") and `yz` ("the other two multiplied"); then a goal box `x² + y² + z² = ?`.
**try1**: pause card, `<Countdown seconds={5}>`, question still visible.

**sol1-subtract** (chapter "Solution 1: subtract the clues"):
- L1: clue 1 and clue 2 cards stack, a big "−" between them.
- L2: row `x² − y² + zx − yz = 3 − 4 = −1`.
- L3: `x² − y²` morphs to `(x − y)(x + y)`.
- L4: `zx − yz` morphs to `z(x − y)`; both `(x − y)` glow.
- L5: row `(x − y)(x + y + z) = −1`; then `x + y + z` gets boxed and labelled **S** (chip `S = x + y + z` parks top-right for the rest of solution 1). Row becomes `(x − y)·S = −1`.
- L6: second row `(y − z)·S = 4 − 5 = −1` (purple/amber).
- L7: third row `(z − x)·S = 5 − 3 = 2` (amber/green). Keep all three rows as a stacked "difference" panel.
**sol1-sum**:
- L1: three clue cards add: `x² + y² + z² − xy − yz − zx` (left side).
- L2: `= 3 + 4 + 5 = 12`.
- L3: identity row `x² + y² + z² − xy − yz − zx = \dfrac12[(x−y)² + (y−z)² + (z−x)²]`.
- L4: expansion row: `(x−y)² + (y−z)² + (z−x)² = 2x² + 2y² + 2z² − 2xy − 2yz − 2zx`; highlight the 2x², 2y², 2z² ("each square appears twice").
- L5: highlight the −2xy, −2yz, −2zx; then show "÷ 2" arrow back to the left side.
- L6: from the difference panel: `x − y = −\dfrac1S`, `y − z = −\dfrac1S`, `z − x = \dfrac2S`.
- L7: `\dfrac{1}{S²} + \dfrac{1}{S²} + \dfrac{4}{S²} = \dfrac{6}{S²}`.
- L8: `\dfrac12 · \dfrac6{S²} = \dfrac3{S²} = 12` → `S² = \dfrac14` (green pulse, a small motion beat; NOT the final answer, no chime).
**sol1-numbers**:
- L1: `S = \dfrac12` or `S = −\dfrac12`; circle `\dfrac12`.
- L2: `(x − y)·\dfrac12 = −1  ⇒  x − y = −2`.
- L3: `y − z = −2`; number line (−3 … 3, tick every 1, sixths implied) with y, then x = y − 2 two units left, z = y + 2 two units right, "+2" step arrows x→y→z. Draw this only with the line's words (positions are placeholders until L4: show y at the middle with no value).
- L4: `x + y + z = 3y = \dfrac12  ⇒  y = \dfrac16`.
- L5: x = −11/6 (≈ −1.83), y = 1/6 (≈ 0.17), z = 13/6 (≈ 2.17) land on the number line at their true positions (exact: x = −1.8333, y = 0.1667, z = 2.1667; spacing exactly 2). Labels `−\dfrac{11}6`, `\dfrac16`, `\dfrac{13}6`.
- L6: check: `x² − yz = \dfrac{121}{36} − \dfrac{13}{36} = \dfrac{108}{36} = 3` ✓ (green check on clue 1). (yz = 1/6 · 13/6 = 13/36.)
- L7: `x² + y² + z² = \dfrac{121 + 1 + 169}{36}`.
- L8: `= \dfrac{291}{36} = \dfrac{97}{12}` → choice C highlighted, Answer reveal + chime at END of the line (the one strong motion beat).
- L9: second number line or flip: `−\dfrac12` gives (11/6, −1/6, −13/6): mirror the three dots across 0; squares unchanged label.

**sol2** (chapter "Solution 2: two facts, no numbers"):
- L1: wipe the numbers away; just two chips.
- L2: define `P = x² + y² + z²` and `Q = xy + yz + zx`.
- L3: Fact 1 card: `P − Q = 12` ("from adding the clues").
- L4: Fact 2 card: `S² = (x+y+z)² = P + 2Q`, then `P + 2Q = \dfrac14`.
- L5: `2(P − Q) = 24` stacked over `P + 2Q = \dfrac14`, a "+" and the −2Q / +2Q struck (both struck), sum row `3P`.
- L6: `3P = 24 + \dfrac14 = \dfrac{97}4` → `P = \dfrac{97}{12}` (choice C chip, softer second reveal).
- L7: small "pick this when…" card: "asked for a total → don't find each number".

**traps** (one red card per wrong choice, with the sum shown):
- L1: A `\dfrac14` card: `= S² = (x+y+z)²` ≠ `x² + y² + z²`.
- L2: B `\dfrac{47}{12}` card: `Q = P − 12 = \dfrac{97}{12} − \dfrac{144}{12} = −\dfrac{47}{12}`; the minus sign circled red ("sign dropped"). (The voice says "Q is MINUS forty-seven over twelve": show the Q row.)
- L3: E `\dfrac{49}4` card: `12 + \dfrac14 = \dfrac{49}4`.
- L4: under it: `P = 12 + Q`, with `Q` crossed and `S²` written in its place (red "mix-up" tag).
- L5: D `\dfrac{25}3` card: "if S² = 1 (not 1/4)".
- L6: `3P = 24 + 1 = 25 ⇒ P = \dfrac{25}3`.

**variant** (chapter "Your turn: a new safe"): safe icon again with new clue cards `x² − yz = 1`, `y² − zx = 2`, `z² − xy = 4`; L2: goal `x² + y² + z² = ?`. **try2**: Countdown 5.
**variant-answer**:
- L1: `P − Q = 1 + 2 + 4 = 7`.
- L2: `(x−y)S = −1`, `(y−z)S = −2`, `(z−x)S = 3`.
- L3: `\dfrac12 · \dfrac{1 + 4 + 9}{S²} = \dfrac{7}{S²} = 7 ⇒ S² = 1` (show 14 explicitly: `1 + 4 + 9 = 14`).
- L4: `3P = 2·7 + 1 = 15 ⇒ P = 5` (answer chip, chime at end of line).
- L5: number line dots at −1, 0, 2; `1 + 0 + 4 = 5` ✓. (S = 1: x = y − 1, z = y + 2, 3y + 1 = 1, y = 0.)
**recap**: L1 key-idea card: "Shared factor x + y + z? Find the sum first." L2: two arrows: "each number" / "combine two facts". L3: `<SignOff text="Happy solving!" />`.

## Thumb (`Thumb` on ThumbFrame)
- Chip "AMC 10 Practice". Hook (96 px): **"Crack This Safe?"** (no word shared with the title "x² − yz = 3: Find x² + y² + z² | AMC 10 Algebra").
- Figure: the safe with three dials x, y, z and the three clue equations big beside it (`x² − yz = 3`, `y² − zx = 4`, `z² − xy = 5`, colour-coded). No answer, no choices.
- Title runner-up: "Think It's 1/4? Three Clues, One Sum | AMC 10 Algebra" — the chosen title wins because the equation itself is what people search for (query test: "x^2 - yz = 3", "AMC 10 system of equations", "sum of squares x y z").
