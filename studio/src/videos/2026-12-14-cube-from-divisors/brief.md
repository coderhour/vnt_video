# Build brief: 2026-12-14-cube-from-divisors

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-284` (difficulty 5). Answer **9**
(choice C, index 2). Variant (divisors of 48) answer **6**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (topic only): `2026-11-16-divisor-product-n6`, `2026-12-01-divisor-product-fourth`, `2026-11-24-pairing`
(144's divisor product) and `2026-10-30-square-and-cube` (smallest multiplier to a cube). Keep visuals different:** no
plain two-column pair table like those; use the rainbow arcs and the triplet blocks below.

**No figure.** Number theory; nothing is drawn to scale, so no off-scale concern. The bank has no SVG.

Bank prompt (verbatim on the question card): "Let \(P\) be the product of all positive divisors of \(24\). What is the
smallest positive integer \(n\) such that \(nP\) is a perfect cube?"
Choices (in this order, lettered A–E): 3, 6, 9, 18, 24.

Hook pattern: **real-world setup** (one story line with Cyrus, then the question). No size claim, no method named, no
choice ruled out.

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s (by question L2 at the latest).
- Never show 9 as the answer, a ✓ on choice C, "3²", "3⁶", "two more threes", "144³" or "216 = 6³" before sol1-primes L7
  ("Nine!"). The pre-pause scenes (intro, question, asked, try1) must not show 24⁴, the pair list, or any prime factorisation.
- Never show the variant's answer 6, "48²·6", "13824" or "24³" before variant-answer L5 ("Six!"). The variant and try2 cards
  show only the variant question (no choices).
- Shown == said: each line's new numbers are exactly the numbers it speaks.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Write powers as `2^{12}`, `3^{4}`, `24^{4}`.
  One equation per row; never chain (`24^4 = 2^{12}\cdot3^4` is fine; don't append "= …" a third time on the same row
  except the explicit check row below). Use `\cdot` or `\times`, never "mod".
- Colours: prime **2** = Vantee blue (theme primary), prime **3** = orange/amber `#f59e0b`, the multiplier n / added
  blocks = violet `#7b61ff`. Trap cards error red `#ef4343`, correct = success `#21c45d`.
- Answer reveals (sol1-primes L7, variant-answer L5): chime at the END of the line.
- The answer line is its own caption ("Nine!", "Six!"); the lead-in line before it must not show the number.

## Shared visual 1: divisor tiles with rainbow arcs
Eight rounded tiles in one row, centered at y ≈ 420, ~150 px wide, 40 px gaps: 1 2 3 4 6 8 12 24. Pairs are joined by
nested arcs ABOVE the row (outermost 1–24, then 2–12, 3–8, innermost 4–6), each arc labelled "= 24" at its top.

## Shared visual 2: triplet blocks (the cube meter)
Each prime power is a row of small square blocks (~44 px, 8 px gap) in its prime's colour, grouped in **boxes of three**
(a thin outline around every full group of 3). A row whose blocks fill whole boxes gets a green ✓ ("cube-ready").
2¹² = 12 blue blocks in 4 full boxes. 3⁴ = 4 orange blocks: 1 full box + 1 lonely block in a half-empty box with 2
dashed empty slots. Adding n fills slots with violet-outlined blocks.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the eight divisor tiles (visual 1, no arcs) with "×" signs between them, and a big "= P" then a cube icon with a
"?" (a 3D outline cube, no number). A small "Cyrus" name pill with a calculator icon on the left. Numbers on screen:
1, 2, 3, 4, 6, 8, 12, 24 (the line says "twenty-four"; the other divisors may sit faded at 40 % opacity until question L2).

### question, 4 lines
Tiles slide up and shrink (scale 0.55, y ≈ 150). Full prompt card (KaTeX, verbatim) appears on L1 ("Hi, I'm Vantee.").
Choice row A–E (3, 6, 9, 18, 24) appears on L2, under the card. L4 sweeps a highlight across the five chips as they are read.

### asked, 2 lines
L1: "P = (one giant product)" and the goal row `n \cdot P = \square^3` (the square box in violet).
L2: a small 2×2×2 cube of blocks builds next to "8 = 2 × 2 × 2".

### try1 (pause, hold 5), 1 line
Standard pause card, `<Countdown seconds={5}>`, the question + choices visible.

### sol1-pairs (chapter "Solution 1: pair up the divisors"), 5 lines
L1–L2: visual 1, tiles pop in left to right as they're read; "8 divisors" chip on L2.
L3: a "pair them up" pill.
L4: the four arcs draw one by one in sync with the four products (outermost first), each showing "1 × 24", "2 × 12",
"3 × 8", "4 × 6" at the arc top.
L5: each arc label flips to "= 24"; then the row `P = 24^{4}` below the tiles ("four pairs" — four arcs pulse).

### sol1-primes, 9 lines
Right panel equation rows, left panel visual 2.
L1: `24 = 2^{3} \times 3`.
L2: `24^{4} = 2^{12} \times 3^{4}`; the block rows build: 12 blue blocks, 4 orange blocks.
L3: the box outlines appear around groups of three; rule chip "cube ⇔ exponent is a multiple of 3" (write "a multiple of 3").
L4: blue row gets ✓ ("twos done"); orange row's lonely 4th block wobbles, its two empty dashed slots blink.
L5: "next multiple of 3: 6" and two violet 3-blocks slide into the slots; show `3 \times 3` (NOT "= 9" yet).
L6: lead-in: "n = ?" with the violet blocks glowing. No 9.
L7: "n = 9" lands, choice C chip ✓ green; chime at line end.
L8: `9P = 2^{12} \times 3^{6}`.
L9: `= (2^{4} \times 3^{2})^{3}` on a NEW row, then `= 144^{3}` on a third row (three separate rows, never one chain).

### sol2 (chapter "Solution 2: peel off a cube"), 6 lines
L1: `P = 24^{4}`, big.
L2: `24^{4} = 24^{3} \times 24`, the `24^{3}` part in a box that peels off (slides aside) like a sticker.
L3: the peeled `24^{3}` gets a green ✓ "already a cube"; remaining goal row `n \times 24 = \square^{3}`.
L4: `24 = 2^{3} \times 3`, the `2^{3}` gets ✓, the lone 3 is circled in orange; two violet 3s appear next to it.
L5: `9 \times 24 = 216` and `216 = 6^{3}` (two rows); a 6×6×6 cube outline. "Same answer!" pill.
L6: a "When to use it" card: "a big power hides a cube → peel it off".

### traps (chapter "Common traps"), 6 lines
Five choice chips across the top; each trap line turns its chip red with a card underneath.
L1: chip A (3): `3P = 2^{12} \times 3^{5}`, orange row with 5 blocks, 2nd box short by one, red ✗.
L2: chip A again: card "8 pairs?" → `24^{8} = 2^{24} \times 3^{8}` (then needs one more 3 → 3). Show "each pair = 2 divisors"
with two tiles bracketed. Use wording "what you'd get if" (story not in the bank).
L3: chip D (18): `18P = 2^{13} \times 3^{6}`; blue row shows 13 blocks: the 13th sticks out of the full boxes, red ✗.
L4: chip B (6): `6P = 2^{13} \times 3^{5}`, both rows broken, red ✗.
L5: chip E (24): `24P = 24^{5}`.
L6: "5 is not a multiple of 3" → red ✗. Then chip C (9) glows green as the only survivor.

### variant (chapter "Your turn: divisors of 48"), 2 lines
Card: "P = product of all positive divisors of 48. Smallest positive integer n with nP a perfect cube?" No choices,
no divisor list, no factorisation.

### try2 (pause, hold 5), 1 line
Pause card, `<Countdown seconds={5}>`, variant question visible.

### variant-answer (chapter "Divisors of 48: the answer"), 6 lines
L1: ten tiles 1 2 3 4 6 8 12 16 24 48 with five arcs (outermost 1–48 … innermost 6–8); "10 divisors", "5 pairs",
`P = 48^{5}`.
L2: `48^{5} = 48^{3} \times 48^{2}`, peel off `48^{3}` (✓); goal `n \times 48^{2} = \square^{3}`.
L3: `48^{2} = 2^{8} \times 3^{2}`; block rows: 8 blue (2 full boxes + 2 with one empty slot), 2 orange (one empty slot).
L4: each row's empty slot blinks; "n = ?" (no 6, no "2 × 3" result yet).
L5: "n = 6" with a violet 2-block and a violet 3-block filling the slots; chime at line end.
L6: `6 \times 48^{2} = 13824` and `13824 = 24^{3}` (two rows).

### recap (chapter "Recap"), 3 lines
L1: the arcs icon → "product of divisors = a power of the number".
L2: the triplet blocks icon → "top up each exponent to a multiple of 3".
L3: `<SignOff start={at(scene, 2, 0.1)} text="Go build a cube!" />` (sign-off text; the line is "Go pair up the divisors
of your favorite number, and see what cube you can build!").

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"What's Missing?"** (≠ title words). Figure: the eight divisor tiles with the four
rainbow arcs, an "= P" and a 3D cube outline with a violet "?" block where one corner is missing. No 9, no choices, no
factorisation.

## Title + thumb options (picked #1)
1. "Turn 24's Divisor Product Into a Cube | AMC 8 Number Theory" + "What's Missing?" ← picked: names 24 and the cube goal,
   reads on its own in ~38 chars, and search words "divisor product", "cube", "AMC 8 Number Theory" are in it.
2. "24's Divisors Multiplied: Cube Fix? | AMC 8 Number Theory" + "One Number Short?" (runner-up: "Cube Fix?" is vaguer).
3. "All 8 Divisors of 24, Multiplied: Cube? | AMC 8 Number Theory" + "Make It a Cube" (61 chars, over).
4. "Smallest n to Cube 24's Divisor Product | AMC 8 Number Theory" + "Find the Fix" (n-first is dry).
5. "Multiply 24's Divisors, Then Make a Cube | AMC 8 Number Theory" + "Tiny Multiplier?" (over 60).

## TTS notes
- "n times P" and "P is twenty-four to the fourth power": if `--check` hears "pee"/"and" oddly, reword minimally (e.g. "the
  product P") and list it. No line starts with a bare letter.
- "Choice A, three, …" must keep "Choice A".
