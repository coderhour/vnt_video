# Build brief: 2026-12-14-multiply-factors-72

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-147` (difficulty 5). Answer **30**
(fourth choice, index 3). Variant (factors of 48 → 2ᵃ × 3ᵇ, a + b) answer **25**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map for the exponent/equation lines. Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins: keep visuals different** (also space them apart when publishing):
- `2026-11-16-divisor-product-n6` (also uses 72, its 12 divisors and 72⁶; its main visual is divisor PAIRS),
- `2026-11-24-pairing` (Core Strategy; example 3 = product of divisors of 144 = 2ˣ·3ʸ),
- `2026-12-01-divisor-product-fourth` (pairing divisors to n⁴).
So this video's main visual is the **4 × 3 factor table** (powers of 2 across, powers of 3 down). The pairing route is the
short Solution 2; draw it as the table with partner cells linked (not as the rainbow arcs / pair list of the older videos).

**No figure.** The bank has no SVG. Nothing is drawn to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "The product of all the positive factors of \(72\) is written as
\(2^a \times 3^b\). What is \(a + b\)?"
Choices (in this order): 5, 12, 15, 30, 60.

Hook pattern: **surprise claim** (assigned; character Marlo): "Marlo multiplied every factor of seventy-two, and found
only twos and threes inside!" True (verify.py). It makes NO size claim (an earlier "over 100 billion" draft was dropped: it
forces a + b ≥ 24 and rules out 5, 12, 15), names no method and rules out no choice. Never show or say the product's size.

## LETTER COLLISION (most important rule)
The puzzle's unknowns are a and b; choices are normally lettered A–E. The narration NEVER says "choice A/B…" (it says
"The choice twelve…").
- Choice chips show the five values **without letters** (no A–E labels anywhere).
- The reveal (sol1-threes L4) highlights the **30** chip by value.
- In equations, a and b are italic in brand secondary `#7b61ff` everywhere.

## TTS notes
- "two to the a, times three to the b": if `--check` hears "A"/"eh" oddly, reword minimally (e.g. "two to the power a") and
  list it. Lines that start "The letter a…" / "The letter b…" are on purpose (no bare letter at a line start).
- Lists of pairs ("One times seventy-two. Two times thirty-six.") must keep every number.

## Global rules
- **Before the pause (intro, question, asked, try1): no table, no list of all factors, no "12 factors", no 72⁶, no 18, no 30
  anywhere.** The intro may show a partial product with an ellipsis: `1 × 2 × 3 × 4 × 6 × … × 72` (never `1 × 2 × 3 × … × 72`,
which reads as 72 factorial; never the product's size or digits).
- Never show 30 or a ✓ on the 30 chip before sol1-threes L4. 18 first appears in sol1-twos L4; 12 (as b) in sol1-threes L2.
- Never show the variant's answer 25 (or 20 and 5 as a and b) before variant-answer L3/L4; the variant and try2 cards show
  only the variant question (no choices). 25 is not one of the main choices.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Never write chained false equations (`6 × 3 = 18 + 12 = 30` is forbidden; use separate rows).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` if any fraction (never `\tfrac`).
- Answer reveals (sol1-threes L4, variant-answer L7): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.
- Colour code used everywhere: **2s = teal `#0cc281`**, **3s = purple `#7b61ff`** (a counts 2s → teal accents, b counts 3s →
  purple accents; the letters a, b themselves stay purple italic as above, with a small teal/purple underline if helpful).

## Shared visual: the factor table
A 4-column × 3-row grid of rounded cells (~170 × 110 px, gap 16 px), centered left-of-center (x ≈ 260–1000, y ≈ 260–640).
Column headers above (teal): `1, 2, 4, 8` with small `2⁰ 2¹ 2² 2³` under each. Row headers left (purple): `× 1, × 3, × 9`
with `3⁰ 3¹ 3²`. Cells:
```
 1   2   4   8
 3   6  12  24
 9  18  36  72
```
Right panel (x ≈ 1080–1860) holds equation rows. Variant table: 5 columns (1, 2, 4, 8, 16) × 2 rows (× 1, × 3):
`1 2 4 8 16 / 3 6 12 24 48`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a big friendly calculator (rounded rect, ~700 × 420, center) with top line `1 × 2 × 3 × 4 × 6 × … × 72`. A name
tag "Marlo" by it. On "only twos and threes inside", the display "cracks open" into a pile of small teal `2` and purple `3`
tiles tumbling out (a deterministic, seeded jumble of ~20 tiles: NOT 18 + 12, don't let anyone count the true numbers; no
digits on the display, no size). Numbers on screen: 72, 2, 3 (and 1, 2, 3, 4, 6 of the ellipsis row).

### question, 4 lines
Calculator (with its 2/3 tiles) shrinks to the top-right corner (scale ~0.4); the full prompt card appears on L1 ("Hi, I'm Vantee.") so the whole
question is on screen by ~5–8 s.
- L2: highlight "product of all the positive factors of 72".
- L3: highlight `2^a × 3^b` and "a + b".
- L4: the five choice chips slide in as each is said: 5, 12, 15, 30, 60 (no letters). **Card + chips must be up by ~8 s.**

### asked, 2 lines
Right panel "What we need", two rows:
- L1: `how many 2s?` (teal) and `how many 3s?` (purple), each with a "?" bubble, around a big blurred "giant product" blob.
- L2: arrows: `a = number of 2s`, `b = number of 3s`, then `a + b`. Numbers: 2, 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-build (chapter "Solution 1: a table of factors"), 6 lines
- L1: row `72 = 8 × 9` then a second row `= 2³ × 3²` (2³ teal, 3² purple). Numbers: 72, 8, 9, 2, 3.
- L2: a "recipe" pill: `factor = (some 2s) × (some 3s)`. Numbers: 72.
- L3: two chip rows: `2s used: 0, 1, 2, 3 → 4 choices` (teal) and `3s used: 0, 1, 2 → 3 choices` (purple).
- L4: the empty grid appears; column headers 1, 2, 4, 8 fade in one by one as said; row headers × 1, × 3, × 9 likewise.
- L5: cells fill row by row exactly as spoken (1, 2, 4, 8 / 3, 6, 12, 24 / 9, 18, 36, 72).
- L6: a brace "4 columns" on top, "3 rows" on the side, then pill `4 × 3 = 12 factors` (first time 12 appears) and a quick
  sparkle over each cell once ("each shows up exactly once").

### sol1-twos, 4 lines
Table stays; right panel builds.
- L1: a teal scanner bar sits on column 1.
- L2: per column, as said: column 1 tagged `0 twos`, column 2 `1 two each` (each of 2, 6, 18 gets a small teal "2" badge),
  column 3 `2 twos each`, column 4 `3 twos each`. Badges appear on the cells of that column only.
- L3: row `(0 + 1 + 2 + 3) × 3` with "× 3" linked to a "3 numbers per column" brace.
- L4: `0 + 1 + 2 + 3 = 6` (if not already shown) then a separate row `6 × 3 = 18`, then `a = 18` in a teal box.

### sol1-threes, 4 lines
- L1: purple scanner on rows: top row `0 threes`, middle row `1 three each`, bottom row `2 threes each` (purple "3" badges).
- L2: row `(0 + 1 + 2) × 4 = 12` with "× 4" linked to "4 numbers per row", then `b = 12` in a purple box.
- L3: row `a + b = 18 + 12` (no total yet).
- L4: reveal: `= 30` lands in green, the 30 chip lights up green with a ✓ (the one strong motion beat). Chime at line end.

### sol2 (chapter "Solution 2: pair them up"), 6 lines
Reuse the table (smaller, left). Partner cells link by **rotating the table 180°**: the partner of a cell is the cell in the
opposite position (1 ↔ 72, 2 ↔ 36, 3 ↔ 24, 4 ↔ 18, 6 ↔ 12, 8 ↔ 9 — check: cell (col i, row j) ↔ (3 − i, 2 − j)).
- L1: a ghost copy of the table rotates 180° and settles over the original; each cell shows "× partner". Number: 72.
- L2–L3: as each pair is said, both cells glow the same colour and a row `1 × 72`, `2 × 36`, … appears on the right
  (six rows: three on L2, three on L3). Each row ends `= 72` only visually as a small grey tag.
- L4: pill `12 factors → 6 pairs`, then row `product = 72⁶`.
- L5: rows `72 = 2³ × 3²` and `72⁶ = 2¹⁸ × 3¹²` (exponents 18 teal, 12 purple).
- L6: small arrows from 18 and 12 back to the Solution 1 boxes; a tip card "Know the factor count? Pair them!".
  (Don't mention perfect squares — not in the narration.)

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, with its value chip on the left:
- L1: chip 12 → "the number of factors, not their product".
- L2: chip 5 → `72 = 2³ × 3²` then separate row `3 + 2 = 5`.
- L3: under it: "just ONE factor; we need all 12 multiplied".
- L4: chip 60 → row `72¹²` with "one 72 per factor".
- L5: rows `72¹² = 2³⁶ × 3²⁴` and `36 + 24 = 60`; then a mini pair icon "2 factors → one 72".
- L6: chip 15 → `12 → 6 → 3` (halving arrows), row `72³`.
- L7: rows `72³ = 2⁹ × 3⁶` and `9 + 6 = 15`; then "6 pairs → 72⁶" in green.

### variant (chapter "Your turn: factors of 48"), 2 lines
Variant card: "Multiply all the positive factors of 48. Write the product as 2ᵃ × 3ᵇ. What is a + b?" No choices.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>` with the variant card.

### variant-answer (chapter "Factors of 48: the answer"), 7 lines
- L1: rows `48 = 16 × 3` and `= 2⁴ × 3`.
- L2: the 5 × 2 variant table builds (headers 1, 2, 4, 8, 16 / × 1, × 3; cells 1 2 4 8 16 / 3 6 12 24 48);
  pill `5 × 2 = 10 factors`.
- L3: row `(0 + 1 + 2 + 3 + 4) × 2` → separate row `10 × 2 = 20`, `a = 20` teal box.
- L4: bottom row glows purple, `b = 5` purple box.
- L5: rows `5 pairs → 48⁵` and `48⁵ = 2²⁰ × 3⁵`.
- L6: row `a + b = 20 + 5`.
- L7: `= 25` lands green. Chime at line end.

### recap (chapter "Recap"), 3 lines
- L1: card "Factors pair up to make the number → product = number^(half the factor count)"; small example `72⁶`.
- L2: mini table icon with a teal down-arrow ("2s: column by column") and purple across-arrow ("3s: row by row").
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Build a factor table for your own age next. Have fun multiplying!" />`

## Thumbnail (`Thumb`, lib/Thumb.tsx ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Only 2s and 3s?"** (shares no word with the title). Figure: the calculator
graphic from the intro, big, top line `1 × 2 × 3 × 4 × 6 × … × 72`, display `= 2ᵃ × 3ᵇ` with a, b in purple and a "?" badge,
a few teal 2 / purple 3 tiles spilling out.
No answer, no table, no choice row, no 12.

## Title + thumb-hook candidates
1. Multiply Every Factor of 72: a + b? | AMC 8 Number Theory (57) — thumb "Only 2s and 3s?"
2. All Factors of 72, Multiplied: a + b? | AMC 8 Number Theory (59) — thumb "Only 2s and 3s?"
3. Product of 72's Factors = 2ᵃ × 3ᵇ | AMC 8 Number Theory (55) — thumb "Find a + b"
4. **72's Factors Multiplied: Find a + b | AMC 8 Number Theory** (57) — thumb "Only 2s and 3s?"  ← picked
5. Every Factor of 72, One Product | AMC 8 Number Theory (53) — thumb "2ᵃ × 3ᵇ = ?"
#4 beat #1: #1 echoes the Pairing video's "Multiply All 15 Divisors of 144?"; #4 leads with the problem's number and still
reads on its own in 40 chars.
Query test: "product of all factors of 72", "AMC 8 multiply all factors", "product of divisors 2^a 3^b" → "factor(s) of 72",
"multiply", "AMC 8", "product", "2ᵃ × 3ᵇ" are all in the title or first description lines.
