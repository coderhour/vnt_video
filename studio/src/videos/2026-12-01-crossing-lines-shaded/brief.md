# Build brief: 2026-12-01-crossing-lines-shaded

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-721` (difficulty 5, concept geometry). Answer **23**
(third choice, index 2). Variant (same picture, [BPF] = 2, [BPC] = 4, [CPE] = 5) answer **25** (x = 10, y = 15).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with a `captions` map for the point names (AFP, BPC…) and fractions.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "In triangle \(ABC\), segments \(BE\) and \(CF\) meet at \(P\). Triangles
\(BPF\), \(BPC\) and \(CPE\) have areas \(2\), \(6\) and \(9\). What is the area of the shaded region \(AFPE\)?"
Choices (in this order, letters A–E): 17, 20, 23, 27, 40. The puzzle's points are A–F, so show the choice chips by value
only (no A–E letters on the chips) and never say "choice C".

Hook pattern: **real-world setup / person** ("Ravi knows three of this triangle's four pieces. Can you find the shaded
one?"). One line, 14 words. No size claim, no method, no choice ruled out. Ravi is just a name in the caption; no
character art needed (optionally a small "Ravi's triangle" tag above the figure).

## Timing rule
The figure is on screen from frame 0. The full question card AND the choice row must be on screen by ~8 s (question L2
starts ~5 s: bring the card in on question L1/L2, chips on L4 at the latest, but the card itself by 8 s).

## Global rules
- Never show 23, a ✓ on the 23 chip, x = 8, y = 15, "1 : 3" or "3 : 2" before their lines (1 : 3 first in sol1-ratio1 L2,
  3 : 2 in sol1-ratio2 L2, y = 15 and x = 8 in sol1-solve L2, 23 in sol1-solve L4).
- sol1-solve L3 ("…eight plus fifteen, which makes…") shows `8 + 15 =` with an EMPTY answer box; 23 fills it only on L4.
  Same for variant-answer L5 / L6 (25).
- Never show the variant's answer 25, x = 10, y = 15 or its ratios before variant-answer. variant / try2 show only the
  variant figure (labels 2, 4, 5) and "AFPE = ?" (no choices).
- Pre-pause scenes (intro, question, asked, try1): no line AP, no x / y, no ratio, no number other than 2, 6, 9 and the
  five choices.
- Shown == said: the numbers listed per line are the full set of NEW numbers on that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions with `\dfrac` (never `\tfrac`) or "1/3".
  Never chain equations on one row: `2y = 3(x + 2)` and `2y = 3x + 6` are two rows.
- Trap cards use error red `#ef4343`; the correct answer success `#21c45d`. x in primary `#0cc281`, y in secondary
  `#7b61ff` everywhere (the two halves of the shaded piece are tinted the same colours once AP is drawn).
- Answer reveals (sol1-solve L4, variant-answer L6): chime at the END of the reveal line, one strong motion beat.

## The figure (OFF-SCALE on purpose — do not use the bank SVG, it is drawn to scale)
Figure-local coordinates (px, y down; place the figure at scale ~1 with its own origin, e.g. translate(120, 200) in the
question layout, scale ~0.75 when sharing the stage with equations):
- A (300, 0), B (0, 520), C (820, 520)
- F (126, 301.6) on AB (0.58 of the way from A), E (586, 286) on AC (0.55 from A)
- P (361.4, 375.7) = BE ∩ CF (computed in verify.py; recompute if you move anything)
Labels: A above the apex, B and C below-outside, F left of AB, E right of AC, P just below the crossing.
Area labels at region centroids: "2" in BPF ≈ (162, 400), "6" in BPC ≈ (394, 472), "9" in CPE ≈ (589, 394) — 48 px+.
Shaded AFPE: light grey fill (`#d8dde3`) with a dark outline; it gets a "?" at ≈ (343, 241).
verify.py checks: measured with any label (2, 6, 9 or their sum 17) as a ruler, the drawn shaded area lands nearest 17 or
20, never 23; drawn FP : PC ≈ 0.51 (true 1/3). The angles at A, B, C are all acute and no segment is parallel to
another, so nothing accidental. Keep these proportions; the figure is explicitly NOT to scale (add a small grey "not to
scale" note bottom-right of the figure).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the figure, big, centre stage, labels 2, 6, 9 in place, shaded piece with a pulsing "?". On "four pieces" the
four regions flash one after another (BPF, BPC, CPE, then the shaded one). Numbers: none spoken besides "three", "four"
(no digits drawn for those: the caption carries them).

### question, 4 lines
Figure slides left (scale ~0.75); prompt card on the right from L1.
- L2: BE and CF traced in brand purple, then P pulses. Highlight "BE and CF meet at P" in the card.
- L3: BPF, BPC, CPE tint one at a time as named, with their labels 2, 6, 9 bouncing. Numbers: 2, 6, 9.
- L4: shaded AFPE outline pulses; the five choice chips slide in, one per value as said: 17, 20, 23, 27, 40.

### asked, 2 lines
"What we know / want" panel.
- L1: the three known regions get a soft check tick; the shaded piece gets "want" + "?" tag. No numbers.
- L2: small "?" tags slide along AB at F and along AC at E ("position unknown"). No numbers.

### try1 (pause, hold 5)
PauseCard over the figure + card + chips; `<Countdown seconds={5}>`.

### sol1-split (chapter "Solution 1: draw A P"), 2 lines
- L1: dashed line A→P draws in (strong but short beat). The shaded piece splits into two triangles.
- L2: AFP tints green with label "x" at ≈ (262, 226); APE tints purple with "y" at ≈ (416, 220). Equation panel
  (right) row: `shaded = x + y`.

### sol1-ratio1, 4 lines
- L1: highlight triangles BPF and BPC (others dim); from B draw the dashed height to line FC (foot on line FC extended if
  needed) — one shared height. Label "same height". No numbers.
- L2: bases FP and PC highlighted on segment FC (thick, two colours). Row: `FP : PC = 2 : 6` then a second row
  `FP : PC = 1 : 3`. Numbers: 2, 6, 1, 3.
- L3: now highlight triangles AFP and APC (APC = APE + CPE, outline it as one triangle); from A a dashed height to line FC.
  No new numbers.
- L4: rows `AFP = 1/3 · APC` (use `\dfrac{1}{3}`), `APC = y + 9`, then the boxed equation `3x = y + 9`.
  Numbers: 1/3, 9, 3.

### sol1-ratio2, 4 lines
- L1: highlight CPE and CPB; dashed height from C to line BE. No numbers.
- L2: bases EP and PB on BE. Rows `EP : PB = 9 : 6`, then `EP : PB = 3 : 2`. Numbers: 9, 6, 3, 2.
- L3: highlight APE and APB (APB = AFP + BPF, outline as one triangle). Rows `APE = \dfrac{3}{2} · APB`, `APB = x + 2`.
  Numbers: 3/2, 2.
- L4: rows `2y = 3(x + 2)` then (next row) `2y = 3x + 6`, boxed. Numbers: 2, 3, 6.

### sol1-solve, 4 lines (hold 1.0)
Equation panel centre, figure small on the left.
- L1: the two boxed equations side by side; `3x` in the second slides out and `y + 9` slides in: row `2y = y + 9 + 6`.
  Numbers: 9, 3, 6.
- L2: row `y = 15` (the y region label becomes 15), then row `3x = 15 + 9` and next row `3x = 24`, then `x = 8` (x label
  becomes 8). Numbers: 15, 24, 8, 9, 3.
- L3: row `8 + 15 = ▢` (empty box). Numbers: 8, 15.
- L4: box fills with 23, the shaded piece glows green, the 23 chip turns green with ✓. Chime at line end.

### sol2 (chapter "Solution 2: one unknown"), 7 lines
Fresh figure copy (AP drawn, labels x, y back as letters, numbers 2, 6, 9).
- L1: whole shaded piece gets the label "S". Row `S = x + y`. No numbers.
- L2: outline triangle AFC (AFP + APC). Rows `AFC = x + (y + 9)` and `AFC = S + 9`. Numbers: 9.
- L3: AFC splits 1 : 3 (AFP one part, APC three parts: tick marks). Row `x = \dfrac{S + 9}{4}`. Numbers: 1, 3 (and the 4
  in the denominator = "one quarter").
- L4: outline triangle ABE (APE + APB). Rows `ABE = S + 2`, `y = \dfrac{3(S + 2)}{5}`. Numbers: 2, 3, 5.
- L5: row `\dfrac{S + 9}{4} + \dfrac{3(S + 2)}{5} = S`, then a "× 20" tag. Numbers: 20.
- L6: rows `5S + 45 + 12S + 24 = 20S` then `3S = 69`. Numbers: 5, 45, 12, 24, 20, 3, 69.
- L7: row `S = 23` (green). Then a "When to use it" pill: "One equation instead of two". Numbers: 23, 1, 2.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, others dimmed. Figure small on the left.
- L1–L2 (17): row `2 + 6 + 9 = 17`; the three known regions flash; L2: they are outlined, the shaded piece is not
  ("not the shaded piece" tag). Numbers L1: 2, 6, 9, 17.
- L3–L4 (20): L3 draw segment FE, tint triangle AFE red-ish outline, small triangle FPE highlighted.
  L4: rows `FP : PC = 1 : 3`, `FPE = \dfrac{1}{3} · 9`, next row `FPE = 3`;
  then `23 − 3 = 20` (that is AFE; a true equation, no strike — strike the "20 = shaded?" label instead).
  Numbers L4: 1/3, 3, 23, 20.
- L5–L6 (27): "Test S = 27": rows `x = \dfrac{27 + 9}{4}` then `x = 9`; L6: rows `y = 27 − 9`, `y = 18`,
  `APB = 9 + 2`, `APB = 11`; then `18 : 11 ≠ 3 : 2` in red. Numbers L5: 27, 36, 4, 9. L6: 18, 11, 3, 2.
- L7 (40): the whole triangle outlined; row `23 + 17 = 40` labelled "whole triangle ABC", tag "we want only the shaded
  part". Numbers: 23, 17, 40.

### variant (chapter "Your turn: new areas"), 2 lines
Same figure (same off-scale coordinates), labels changed to 2, 4, 5 (BPF, BPC, CPE), shaded "?". L1: labels pop in as
said. L2: "AFPE = ?". Numbers: 2, 4, 5. No choices.

### try2 (pause, hold 5)
PauseCard over the variant figure. Countdown 5.

### variant-answer (chapter "New areas: the answer"), 6 lines
AP drawn, x / y labels.
- L1: rows `FP : PC = 2 : 4`, next row `FP : PC = 1 : 2`; boxed `2x = y + 5`. Numbers: 2, 4, 1, 5.
- L2: `EP : PB = 5 : 4`; rows `4y = 5(x + 2)` and `4y = 5x + 10`. Numbers: 5, 4, 2, 10.
- L3: rows `y = 2x − 5`, then `8x − 20 = 5x + 10`. Numbers: 2, 5, 8, 20, 10.
- L4: rows `3x = 30`, `x = 10`, `y = 20 − 5`, `y = 15`. Numbers: 3, 30, 10, 20, 5, 15.
- L5: row `10 + 15 = ▢`. Numbers: 10, 15.
- L6: box fills 25, chime at line end.

### recap (chapter "Recap"), 3 lines
- L1: figure, AP drawn from A (the "far corner") to the crossing P, glowing.
- L2: two mini-cards: "same height → base ratio = area ratio"; "2 ratios → 2 equations". Numbers: 2.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Next time two lines cross in a triangle, hunt for shared heights. Catch you at the next crossing!" />`

## Thumb (`<slug>-thumb`, SKILL §7)
`ThumbFrame`, chip "AMC 8 Practice", hook **"What's Left?"** (96 px), the off-scale figure big with labels 2, 6, 9 and a
big "?" on the shaded piece. No answer, no choices, no captions.

## Title options (title | thumb hook)
1. Areas 2, 6, 9: Find the Shaded Piece | AMC 8 Geometry — "What's Left?"  ← picked
2. Two Crossing Lines, Areas 2, 6, 9: Shaded? | AMC 8 Geometry — "Find the 4th Piece"
3. Know 3 Pieces, Find the 4th | AMC 8 Geometry — "2, 6, 9… ?"
4. Triangle Cut Into 2, 6, 9: Area of AFPE? | AMC 8 Geometry — "Shaded = ?"
5. Find the Shaded Quadrilateral: 2, 6, 9 | AMC 8 Area Problem — "Only 3 Clues"
Picked 1 over 2: the three numbers lead in under 40 chars and "Shaded Piece" matches the search words; 2 runs long.
Queries: "AMC 8 triangle area ratio problem", "triangle areas 2 6 9 shaded quadrilateral", "AMC 8 geometry crossing cevians".
