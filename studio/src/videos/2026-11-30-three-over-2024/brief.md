# Builder brief: 2026-11-30-three-over-2024

Question `amc_practice_amc10_number_theory_template:c4-095` (AMC 10, level 5). Answer **32 (choice C)**. Variant (1/m + 1/n = 3/20) answer **8**.
60 narration lines, `caption_digits: true` plus a `captions` map for the expression lines. verify.py passes
(`python3 studio/src/videos/2026-11-30-three-over-2024/verify.py`).
Hook pattern: which is bigger / guess first ("more than thirty ways, or fewer?"). Sign-off: "Keep exploring!" -> `<SignOff text="Keep exploring!" />` on the last recap line.
Related older video: `2026-11-16-unit-fractions-sixth` (AMC 8, 1/a + 1/b = 1/6, same rectangle picture). Not a duplicate: this one is ordered pairs,
numerator 3, and the core step is the remainder-mod-3 filter on the divisors. Reuse its rectangle visual style if handy.
No geometry figure: the recurring "figure" is the equation card `\dfrac1m + \dfrac1n = \dfrac{3}{2024}` (m in primary #0cc281, n in secondary #7b61ff).
Colours: primary #0cc281, secondary #7b61ff, error #ef4343, success #21c45d, text #333. All math >= 48 px; use `\dfrac`.

## Title / thumb
- Title: "1/m + 1/n = 3/2024: How Many Pairs? | AMC 10 Number Theory" (58 chars).
- Thumb hook (96 px): **"More Than 30 Ways?"** (no word shared with the title). Chip "AMC 10 Practice".
- Thumb figure: big KaTeX `\dfrac{3}{2024} = \dfrac1{\color{#0cc281}m} + \dfrac1{\color{#7b61ff}n}` on the left/centre, and on the right the
  small schematic rectangle from sol1-rect (bottom + left strips shaded, corner square labelled `2024^2`, unshaded corner plain). No answer, no choices, no 32.
- Other pairs considered: "Split 3/2024 Into Two Unit Fractions" / "Over 30 Ways?"; "63 Divisors, but Only Some Work" (gives the method away);
  "Think It's 63 Pairs?" (trap-first, but the assigned hook is guess-first); "3/2024 as Two Unit Fractions". The chosen one wins because the
  equation itself is what people type ("1/m + 1/n = 3/2024", "how many pairs") and the thumb's "30 ways" matches the spoken guess-first hook.

## Scenes

**intro** (chapter "The question", 2 lines, ≤ 8 s). Frame 0: big card `\dfrac{3}{2024} = \dfrac{1}{\square} + \dfrac{1}{\square}`.
L0: the two boxes pulse (primary, secondary). L1: two pills side by side, "more than 30?" and "fewer?", plus a small "guess now" tag. Do NOT pick one.

**question** (4 lines). Full question card by ~8 s: "How many ordered pairs (m, n) of positive integers satisfy `\dfrac1m+\dfrac1n=\dfrac3{2024}`?"
L1 Hi line: card already visible. L3: `Choices` row (A) 16 (B) 31 (C) 32 (D) 63 (E) 64. Keep the card compact at the top for later scenes.

**asked** (1 line). Mark-sweep "ordered". Side note with generic letters only: `(m, n)` and `(n, m)` with a swap arrow, "2 pairs" (no numbers: none are spoken).

**try1** pause, hold 5, `<Countdown seconds={5}>`, question card visible.

**sol1-limit** (chapter "Solution 1: the rectangle trick", 2 lines). L0: row `\dfrac{3}{2024} < \dfrac{1}{674}` (true: 3/2024 = 1/674.67; show only what is spoken). L1: row `m \ge 675,\; n \ge 675` (success colour).

**sol1-clear** (3 lines). Equation rows, one idea per row:
L0: `\dfrac1m+\dfrac1n=\dfrac3{2024}` with a `\times\, 2024mn` tag. L1: `2024n + 2024m = 3mn` (show which term came from which fraction with matching colours).
L2: `\times 3`: `3m \cdot 3n = 2024\cdot 3m + 2024\cdot 3n`. Keep 3m in primary and 3n in secondary.

**sol1-rect** (6 lines). Schematic rectangle, AREA-TRUE (so the "unshaded = corner" claim looks right). Screen px, y down, stage left half:
- outer rectangle x 160→910 (width 750, label "3m" above), y 180→680 (height 500, label "3n" on the left). L0 draws it; tag `area = 3m · 3n`.
- L1: bottom strip x 160→910, y 380→680 (300 tall), fill primary 30%, label "2024" on its height, tag `2024 · 3m`.
- L2: left strip x 160→460, y 180→680 (300 wide), fill secondary 30%, tag `2024 · 3n`.
- L3: overlap corner x 160→460, y 380→680 (300×300) turns darker/hatched; text "counted twice". Show `2024·3m + 2024·3n = 3m·3n` = whole area.
- L4: unshaded top-right x 460→910 (450), y 180→380 (200) glows; its area 450×200 = 90000 = 300², same as the corner (that's why these numbers).
  Pulse corner and unshaded region together with a "=" between labels `2024^2`.
- L5: side labels on the unshaded part: top "3m − 2024", right "3n − 2024"; big row `(3m-2024)(3n-2024)=2024^2` (answer-style beat, no chime).
- Small "not to scale" note in grey under the figure.

**sol1-remainder** (8 lines). Right panel: a small table with columns `first factor`, `3m`, `m`.
- L0: `(3m-2024)(3n-2024)=2024^2` at top, "every pair?" question tag.
- L1: row `1` → `3m = 2025` → `m = 675` ✓. L2: `n`: `3n = 2024^2 + 2024` → `n = 2024 \times 675` ✓ (green check).
- L3: row `2` → `3m = 2026` → `2026 \div 3` not whole ✗ (red).
- L4: `2024 = 3 \times 675 - 1`. L5: `3m - 2024 = 3(m - 675) + 1` → "remainder 1" chip.
- L6: `2024 \to` rem 2, `2024^2 \to 2 \times 2 = 4 \to` rem 1. Then `1 \times ? \to 1 \Rightarrow ? \to 1` (partner also rem 1).
- L7: tag "good factor = remainder 1 → one ordered pair".

**sol1-count** (8 lines). L0: `2024^2 = 2^6 \times 11^2 \times 23^2` (you may show `2024 = 2^3\times11\times23` above it in smaller grey).
L1: three chips `2 \to 2`, `11 \to 2`, `23 \to 2` (remainders). L2: `2 \times 2 = 4 \to 1`. Optional pattern strip: 1 prime → rem 2, 2 → rem 1, 3 → rem 2, 4 → rem 1.
L3: rule card "remainder 1 ⇔ EVEN number of these primes (with repeats)".
L4: 3×3 grid, rows = power of 11 (0,1,2), cols = power of 23 (0,1,2); cell colour by (b+c) even (green: (0,0),(0,2),(1,1),(2,0),(2,2)) or odd (purple: 4 cells).
  Labels "5 even", "4 odd".
L5: row of 7 chips for the power of 2: 0..6; even 0,2,4,6 green, odd 1,3,5 purple; "4 even, 3 odd".
L6: `\text{even} + \text{even}: 4 \times 5 = 20` and `\text{odd} + \text{odd}: 3 \times 4 = 12` (arrows from the chip row and the grid).
L7: `20 + 12 = 32` answer reveal (Answer, chime at the END of the line), choice C highlighted.

**sol2** (chapter "Solution 2: flip and pair", 7 lines). A 7-column × 9-row grid of all 63 divisors: columns = power of 2 (0..6), rows = the 9 (11,23)
combos, the 5 even combos on top, the 4 odd below. Cell green if total even, else light grey/purple.
- L0: grid draws in; `7 \times 3 \times 3 = 63`.
- L1: brackets join columns 0–1, 2–3, 4–5. L2: in one bracket, show a cell and its neighbour across the bracket flip colour (one good, one bad).
- L3: `6 \times 9 = 54`, half `= 27` (the three brackets' green cells pulse; no running total of 32 anywhere).
- L4: column 6 highlighted alone; L5: its 5 green cells pulse, `27 + 5 = 32`, and the hook pill "more than 30?" gets a check. (No other numbers here: everything on screen must be spoken.)
- L6: card "long casework → pair things up".

**traps** (chapter "Common traps", 7 lines). One red trap card per choice, each with its sum:
- A 16: `32 \div 2 = 16` "unordered". Next line: `m = n \Rightarrow 3m - 2024 = 2024`, but `2024 \to` rem 2 ✗, so no pair is its own flip.
- B 31: `32 - 1 = 31`, the dropped "giant pair" `m > 1\,000\,000,\; n = 675` (m is 2024 × 675; show only "over 1,000,000" since that is what is spoken), ✓ "still a positive integer, still counts".
- D 63: `7 \times 3 \times 3 = 63` "every divisor", with the `2 → 3m = 2026` ✗ example.
- E 64: `32 \times 2 = 64` "double counting order"; next line a green note "each good factor = 1 ORDERED pair".

**variant** (chapter "Your turn: three over twenty", 2 lines). Card `\dfrac1m+\dfrac1n=\dfrac{3}{20}`. **try2** pause hold 5, countdown 5, card visible.

**variant-answer** (chapter "Three over twenty: the answer", 6 lines).
L0: `\dfrac16 > \dfrac{3}{20}` so `m, n \ge 7`. L1: `(3m-20)(3n-20) = 400`. L2: `20 \to` rem 2, need factors rem 1.
L3: `400 = 2^4 \times 5^2`, `5 \to` rem 2. L4: `3 \times 2 = 6`, `2 \times 1 = 2`, `6 + 2 = 8` (even powers of 2: 0,2,4; odd: 1,3; powers of 5 even: 0,2; odd: 1).
Answer 8 (chime at line end). L5: `\dfrac17 + \dfrac1{140} = \dfrac{21}{140} = \dfrac{3}{20}` ✓.
(All 8 pairs if you want a side list: (7,140) (8,40) (10,20) (12,15) and their flips.)

**recap** (chapter "Recap", 2 lines). L0: three-step strip: "clear fractions" → "rectangle: (3m−2024)(3n−2024) = 2024²" → "remainders pick the pairs".
L1: `<SignOff text="Keep exploring!" />`.
