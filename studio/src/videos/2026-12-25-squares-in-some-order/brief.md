# Brief: 2026-12-25-squares-in-some-order

Question `amc_practice_amc10_mixed_template:c4-104` (AMC 10, level 4): Real numbers a < b < c form an arithmetic sequence with a + b + c = 3. The
numbers a², b² and c², in some order, form a geometric sequence. What is the sum of all possible values of a?
Choices (A) −1 − √2 (B) −2 (C) 1 − √2 (D) 4 (E) 5 + √2. Answer **A, −1 − √2** (all 6 orders solved exactly + a numeric scan in `verify.py`; correct_index 0).
Core trick: a = 1 − d, b = 1, c = 1 + d; "some order" = try each square as the geometric middle term.
Variant: a + b + c = −3 → **−5 − √2** (a = −1 − √2 or −4).
Hook: "which is bigger / guess first" (as assigned; the guess is which squares can be the middle term). Sign-off: "You have got this!".
60 narration lines. App-first (`"mp4": "pending"`).

Fixed colours all video: a = purple `#7b61ff`, b = green `#0cc281`, c = amber `#e08a00`, step d arcs grey `#666`, text `#333`, traps red `#ef4343`.
A "square tile" = 180 px rounded tile with a², b² or c² in its colour. The "middle test" = three slots in a row, `end · MIDDLE · end`, the middle slot
outlined thick; swapping cases slides the tiles between slots (no invalid in-between state is labelled).
Lines are L0, L1, … inside each scene. All maths ≥ 48 px, `\dfrac` for fractions, everything above y ≈ 860.

Number line (used in s1-setup, s1-a, s1-c, variant-sol): y = 620, unit 150 px, zero at x = 860, ticks −5…6 (x = 110 … 1760), zero tick taller and labelled 0.
- d = 3: a = −2 (560), b = 1 (1010), c = 4 (1460). d = √2: a ≈ −0.414 (798), b (1010), c ≈ 2.414 (1222).
- Generic d for s1-setup and s1-c: d = 1.7 (a = −0.7 → 755, c = 2.7 → 1265), points labelled only 1 − d, 1, 1 + d, never with decimals or tick highlights.
- Variant: d = 3: a = −4 (260), b = −1 (710), c = 2 (1160). d = √2: a ≈ −2.414 (498), c ≈ 0.414 (922). Generic d = 1.7: a = −2.7 (455), c = 0.7 (965).

## Global rules
- Never show "c² can't be the middle", or mark a² / b² as working, before their lines (b²: s1-b L5, a²: s1-a L7, c²: s1-c L1).
- Never show d = √2 before s1-b L4, d = 3 or a = −2 before s1-a L6; the trio −2, 1, 4 not before s1-a L7. Choice rows stay neutral until s1-answer.
- Never show −1 − √2 as the answer before s1-answer L0. Never show the variant's −1 − √2, −4 or −5 − √2 before their lines.
- (1 − d)² always has its brackets; the voice says "the square of one minus d" for it, and "one minus d squared" always means 1 − d².
- In a "middle test" row write the middle on the left: `middle × middle = end × end`.

## Scenes
**intro** (L0–1): from frame 0 the three tiles a², b², c² above three empty slots, `× r` arcs between the slots. L1: the middle slot glows with a big "?";
all three tiles bob equally (no hint).

**question** (L0–4): the full question card is up from L0 (it must be on screen by about 8 s). L1: highlight "a < b < c" and "arithmetic sequence".
L2: highlight "a + b + c = 3", then "a², b², c²", "in some order", "geometric sequence". L3: highlight "sum of all possible values of a". L4: choice row A–E, neutral, each lit as read.

**asked** (L0–2): L0: 1, 3, 5 with arcs `+2`, `+2`. L1: 1, 3, 9 with arcs `×3`, `×3`. L2: the three square tiles with "in some order" underlined, middle slot "?".

**try1** (pause, hold 5): question + choices, `<Countdown seconds={5}>`.

**s1-setup** (chapter "Test each middle"):
- L0: number line, b dot lands; row `a + b + c = 3`, then `b = 3 ÷ 3 = 1`. Small reason: "a and c are equally far from b".
- L1: two equal arcs labelled d from 1 to each side; labels `a = 1 − d`, `c = 1 + d`. L2: chip `d > 0` (stays top-right until s1-answer).

**s1-rule**: L0: tiles 1, 3, 9; `1 × 9 = 9`, `3 × 3 = 9`. L1: slots `m ÷ r`, `m`, `m × r`; `(m ÷ r) × (m × r) = m × m`, both r's struck.
- L2: rule card `middle × middle = end × end` (kept small top-left through s1-c); then the three tiles a², b², c² line up as cases 1, 2, 3 (order b², a², c²).

**s1-b** (b² in the middle slot, a² and c² at the ends). Equation rows on the right, one per line:
- L0: `b² × b² = a² × c²`, `1 × 1 = a² × c²`. L1: `(a × c)² = 1`, `a × c = 1  or  a × c = −1`.
- L2: `a × c = (1 − d)(1 + d) = 1 + d − d − d² = 1 − d²` (the +d and −d are both struck).
- L3: left branch `1 − d² = 1 → d = 0`, red cross, tied to the `d > 0` chip.
- L4: right branch `1 − d² = −1 → d² = 2 → d = √2`. (−√2 is out: d > 0, small note.)
- L5: `a = 1 − √2`, gold "value 1" chip, kept on screen to s1-answer.

**s1-a** (a² slides into the middle slot, b² and c² at the ends):
- L0: `a² × a² = b² × c² = 1 × c²`. L1: `a² = c  or  a² = −c`. L2: the `−c` branch struck: "a² ≥ 0, but −c < 0" (c = 1 + d > 1).
- L3: `(1 − d)² = 1 + d`. L4: `1 − 2d + d² = 1 + d`. L5: under it `−1` and `+2d` on both sides in grey, then `d² = 3d`.
- L6: `÷ d` (d ≠ 0): `d = 3`, `a = 1 − 3 = −2`, gold "value 2" chip.
- L7: number line with −2, 1, 4 (arcs +3, +3), squares 4, 1, 16 drop below, then slide into 1, 4, 16 with arcs `×4`, `×4`, green tick.

**s1-c** (c² in the middle slot): L0: number line, generic d; distance bars from 0 to 1 − d and from 0 to 1 + d; the second is longer; also b's bar (length 1).
`c² > a²`, `c² > b²`. L1: `c² × c² > a² × b²`, red cross on the middle slot. Tick a² and b², cross c².

**s1-answer**: L0: `(1 − √2) + (−2) = −1 − √2` in `Answer`; chip A goes green, chime at the END of L0. L1: the intro's three tiles: b² ✓, a² ✓, c² ✗. Hold 1.5.

**s2-size** (chapter "Drop the squares"):
- L0: number line idea: `size of a = |a|`, distance bars; row "size = distance from 0". L1: squares 1, 4, 16 (`×4`) above sizes 1, 2, 4 (`×2`), linked by square-root arrows.
- L2: "if a ≥ 0": 0 ≤ a < 1 < c, order a, 1, c; `1 × 1 = a × c`. L3: `a × c = 1 − d² < 1`, red cross; chip `a < 0`.

**s2-solve**:
- L0: `a = −n` (n > 0); `a + c = 3 − 1 = 2`; `c = n + 2`. L1: size tiles n (purple), 1 (green), n + 2 (amber, tallest); n + 2 crossed out of the middle slot.
- L2: n in the middle: `n² = 1 × (n + 2)`, `n² − n − 2 = 0`, `(n − 2)(n + 1) = 0`, `n = 2` (n = −1 struck: n > 0).
- L3: 1 in the middle: `n × (n + 2) = 1`, `n² + 2n = 1`. L4: `n² + 2n + 1 = 2`, `(n + 1)² = 2`, `n = √2 − 1` (n + 1 > 0, so only +√2).
- L5: `n = 2 → a = −2`; `n = √2 − 1 → a = 1 − √2`; two gold chips, then a small "sum = −1 − √2 ✓".

**s2-when** (L0): two method cards: "Test with d" / "Sizes: smaller algebra" (the second lit).

**traps** (chapter "Common traps"): choice row on top, one red card per wrong choice.
- L0, B: middle a² ✓, middle b² "not tried": `−2` only. L1, C: middle b² ✓, middle a² "not tried": `1 − √2` only.
- L2, D: `(−2) + 4 + (1 − √2) + (1 + √2) = 4`; the terms 4 (d = −3) and 1 + √2 (d = −√2) in red; example trio 4, 1, −2 with down arrows, "breaks a < b < c".
- L3, E: `4 + (1 + √2) = 5 + √2`, labelled "values of c".

**variant** (chapter "Your turn: a variant", L0): the question card with a + b + c = −3, the −3 highlighted.
**try2** (pause, hold 5): variant card visible, `<Countdown seconds={5}>`.
**variant-sol**: L0: `b = −3 ÷ 3 = −1`, `a = −1 − d`, `c = −1 + d`, number line with generic d. L1: distance bars, a's is longest; a² crossed out of the middle.
- L2: `1 × 1 = a² × c²`, `a × c = (−1 − d)(−1 + d) = 1 − d² = −1`, `d = √2`, `a = −1 − √2`.
- L3: `c² × c² = 1 × a²`, `c² = −a` (a < 0), `(d − 1)² = 1 + d`, `d² = 3d`, `d = 3`, `a = −4`; tiny check −4, −1, 2 → 1, 4, 16.
- L4: `(−1 − √2) + (−4) = −5 − √2` (green, chime at line end); the trio −2, 1, 4 mirrors across zero to −4, −1, 2. Hold 1.5.

**recap** (chapter "Recap", hold 2): L0: three slots, the tiles take turns in the middle. L1: chips `d > 0 ✓`, `a < b < c ✓`. L2: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Just One Order?"** ("One" in red: stopping at one order is the trap). Figure: tiles a², b², c² (about 200 px, fixed colours)
with curved swap arrows, above three slots whose centre slot holds a big "?". No ticks or crosses, no −1 − √2, no choice row. No words shared with the title.

## Title choice (5 pairs considered)
1. "a², b², c²: Which Goes in the Middle? | AMC 10 Sequences" / "Just One Order?"  ← chosen
2. "Add to 3, Square, Reorder: Find a | AMC 10 Sequences" / "Just One Order?"
3. "Think a = −2 Is All? Check Again | AMC 10 Sequences" / "One More Hides?"
4. "Equal Steps, Then Equal Ratios | AMC 10 Algebra" / "Squares, Shuffled"
5. "3 Squares, No Order Given | AMC 10 Algebra" / "Who's in the Middle?"
#1 beat #2: it is a question a viewer can guess at once, and it matches the spoken hook.
