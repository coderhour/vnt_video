# Build brief: 2026-11-19-pigeonhole-principle

AMC 8 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-12-complementary-counting`, `2026-11-11-pythagorean-theorem`. No `question_id`: `meta.json` has
`"contest": "AMC 8"`, `"formula": "amc8-pigeonhole"`, `"mp4": "pending"`. Badge (Explainer `badge` prop): `AMC 8 Core Formula`.
`narration.json` (74 lines, ≈ 7:25 before the challenge scenes) and `verify.py` are the contract: do not change maths or meaning
(reword only for TTS, and list it). Line numbers below are 1-based within each scene. Every number appears on the word where it is
SPOKEN, not at the line start. The challenge scenes (`last-answer`, `challenge`) are added later by `challenges.py`; leave room for
them before `summary` (they are inserted just before it).

Answers: Ex1 **11** (no choices), Ex2 **C, 23**, Ex3 **D, 15**. Never show 11 / 23 / 15, the sum boxes, or the number 14 before
the line that says them (the Ex3 boxes are built on screen during ex3-solve L2–L4; the count 14 first appears on L6).

## Colours (one per quantity, whole video, figures AND KaTeX)
- **pigeons / N** (kids, picks, rolls, socks as tokens) = primary green `C.primary` #0cc281 fill, 3 px darker outline #089a66.
- **holes / k** (months, ones-digit boxes, sum boxes, the 14 boxes) = violet `C.violet` #7b61ff: 4 px violet outline, fill `C.violetSoft`.
- **m** (how many we want in one hole) = amber `C.amber` #f59f0a.
- **the "+1" pigeon** (the one that breaks the worst case) = blue `C.blue` #3c83f6 fill (its own outline), and the `+1` in KaTeX.
- Traps / wrong moves red `C.red` #ef4343. Correct answer chip success `C.green` #21c45d. Explained wrong choices turn grey.
- Formula card KaTeX (≥ 96 px on the card, ≥ 72 px elsewhere):
  `{\color{#0cc281}N} = {\color{#7b61ff}k}\,({\color{#f59f0a}m}-1) {\color{#3c83f6}\;+\;1}` with small labels under it:
  "pigeons needed" (green), "holes" (violet), "wanted in one hole" (amber).

## Figure P: the 12 month boxes (intro, says, formula, proof, traps, tips, summary, Thumb) — THE key visual, build it exactly
Screen coordinates (y down). 12 boxes, 2 rows × 6 columns, each 170 × 176 px, rounded 18 px, violet outline.
Box (r, c), r = 0..1, c = 0..5: left = 120 + 186·c, top = 170 + 196·r. So the boxes span x 120..1220, y 170..542.
Month label (48 px, violet, bold) centred at (left + 85, top + 44): row 0 Jan Feb Mar Apr May Jun, row 1 Jul Aug Sep Oct Nov Dec.
Token slots inside a box (kid = circle r 22): slot i = 0, 1, 2 at centre (left + 35 + 50·i, top + 122).
**Queue** (kids waiting): row of tokens at y = 660, centre x = 150 + 58·j (j = 0..12, spans 150..846).
Right panel for KaTeX rows / chips: x 1300..1880, y 170..820.
A kid "taking a seat" = PURE translation from its queue spot to the slot, ~20 frames, ease-out, one kid at a time, the moving kid
gets a brighter tint + 4 px outline while it moves, then settles. Never two tokens in one slot. Never animate a kid through a box it
doesn't land in (path arcs ABOVE the boxes: up to y 130, across, down).

- **intro** (frame 0): Figure P already drawn (no fade-in), 13 green kids in the queue. L1 on "Two of them MUST share":
  12 kids fly in quickly (6 frames apart, one per box, slot 0), the 13th (BLUE, the +1 pigeon) arcs over and drops into Mar slot 1;
  Mar box pulses, chip `13 kids, 12 months` (green / violet words) on the right panel. All inside L1 (≤ 8 s total, keep it snappy).
  L2 "Hi, I'm Vantee." hold the picture. L3 title pill "Pigeonhole principle" at the right panel top.
- **says** L1 small icon row on the right panel: a green circle labelled `pigeon` and a violet box labelled `hole`, then a mini
  picture 3 boxes / 4 dots → one box with 2 (static, small, y 450..600 on the right panel). L2 labels with arrows: "holes" → the
  month boxes, "pigeons" → the kids; the Mar box with 2 kids glows (still from intro).
- **formula** (Figure P fades to 35 %; the formula card big, centred, on a white card x 260..1660, y 220..520):
  L1 card builds: `k` (on "k holes"), then `m` (on "m pigeons"), each with its coloured label.
  L2 the whole card `N = k(m − 1) + 1` (terms appear as spoken: `k`, `(m − 1)`, `+ 1`).
  L3 row under the card: `m = 2:\; N = k\cdot 1 + 1 = k + 1` ("one more than the holes").
  L4 two pills: `every pigeon in exactly one hole` (on "exactly one hole"), then `count the holes` (on "count the holes").
  L5 pill `SOME hole — not a chosen one` (amber outline).
  L6 pill `fewest only if every hole has room for m − 1` (small, under the other pills).
  L7 check row: `k = 12,\; m = 3:\quad 12\cdot 2 + 1 = 25` (25 on "twenty-five kids").
- **proof** (Figure P full again, empty boxes, 13 kids in the queue; right panel shows a counter `kids placed: n` and
  `most in one month: n`):
  - L1 "Spread them out": a small amber label `worst case: spread out` on the right panel.
  - L2 kids 1–12 take Jan → Dec, slot 0, one at a time (~10 frames apart, 20-frame slides; all 12 must land within L2).
    Counter 1 → 12; `most in one month: 1`.
  - L3 kid 13 (BLUE) rises from the queue and hovers above Jan (on "January is taken"), then Feb (on "February"), then sweeps
    quickly along all 12 boxes (on "Every month is taken!"); each box it passes flashes violet with a small `full` badge (no ✓ marks).
  - L4 kid 13 drops into one box (Jun, slot 1); that box pulses amber, `most in one month: 2`; row `12 + 1 = 13` (13 on "Thirteen").
  - L5 RESET: the boxes clear (kids fade out, 10 frames), 25 green kids fill the queue in two rows (y 640 and 700, x = 150 + 58·j,
    j = 0..12 and 0..11). Title chip `aim for three` (amber). On "one to each month": kids deal into slot 0 of Jan → Dec (fast,
    5 frames apart); on "a second round": the next 12 into slot 1 of Jan → Dec.
  - L6 row `12 \times 2 = 24` (24 on "twenty-four"); `most in one month: 2`.
  - L7 kid 25 (BLUE) hovers over the full row 0, then drops into Sep slot 2; Sep pulses amber; `most in one month: 3`;
    row `12\times 2 + 1 = 25`.
  - L8 general row on the right panel: `{\color{#7b61ff}k}\ \text{holes} \times ({\color{#f59f0a}m}-1) = \text{biggest safe crowd}`
    then `+\,{\color{#3c83f6}1} \Rightarrow {\color{#f59f0a}m}\ \text{in some hole}` (on "One more pigeon breaks it").
- **proof-b** L1 tie-back card "The worst case, plus one." with the formula card beside it; soft chime at the end of the line. Hold 1 s.

## Example 1 (no answer choices): ones digits — source c1-841
Question card (top strip y 60..150, 48 px): "Whole numbers are picked from 1 to 30, no repeats. Fewest picks to be sure two have
the same ones digit?" on L1–L2 (show it as soon as it is read).
Figure E1: number tiles 1..30 in a 3 × 10 grid, tile 84 × 84 px, gap 8, top-left (120, 190): tile n at column (n − 1) mod 10,
row ⌊(n − 1)/10⌋ → left = 120 + 92·col, top = 190 + 92·row (spans x 120..1032, y 190..466). So each COLUMN shares a ones digit
(column 0 = 1, 11, 21; column 9 = 10, 20, 30).
Digit boxes (violet, holes): 10 boxes 84 × 110 under the columns, left = 120 + 92·col, top = 560, labelled with the column's ones
digit (1 2 3 4 5 6 7 8 9 0), label 48 px. Right panel x ≥ 1150 for rows.
- L3 "So what are the holes?" violet "?" over the empty box row.
- L4 the 10 digit boxes draw in left to right, digit labels pop; chips `k = 10` (violet) and `m = 2` (amber).
- L5 the 10 tiles 1..10 (row 0) slide down, one at a time, into their boxes (~8 frames apart); chip `worst case: 10 picks`.
- L6 a BLUE "next pick" token: tile 23 lifts out and drops into box 3 beside 3; box 3 pulses; row `10\cdot 1 + 1 = 11`
  (11 on "eleven picks!"), green answer chip `11`. Chime at line end.

## Example 2: dice sums — source c1-863 (answer C, 23)
- **ex2** question card (centre, 52 px, white card x 160..1760, y 180..560): L2 "Two dice are rolled again and again, and the sum
  is written down each time." L3 "What is the fewest rolls needed to be sure some sum is written at least 3 times?"
  L4 choices row (each ≥ 56 px, appear as read): (A) 12 (B) 22 (C) 23 (D) 24 (E) 34. Two small die icons (showing 3 and 5) at
  the card's top-right as decoration only. NO sum boxes, no 6 × 6 grid before the pause.
- **try2** pause card, question + choices still visible, `<Countdown seconds={5}>`.
- **ex2-solve** (question shrinks to the top strip y 50..140 with the choices row on its right):
  - L1 a 6 × 6 outcome grid on the left: cell 70 px, top-left (120, 200) (spans 120..540, 200..620), first die across (1..6 labels
    above), second die down (labels left), each cell shows its SUM at 48 px. Label `36 ways` with a red strike-through on "not the thirty-six ways".
  - L2 corner cells glow: (1,1) with `1 + 1 = 2` and (6,6) with `6 + 6 = 12` (rows UNDER the grid at x 120, y 640 and 710;
    they stay there, clear of the sum boxes drawn in L3).
  - L3 the anti-diagonals (equal sums) light up one by one, and each collapses into a violet SUM BOX on a row:
    11 boxes, 100 × 230 px, gap 14, left = 560 + 114·i (i = 0..10, sums 2..12), top = 220, sum label 48 px at the box bottom
    (y 420). Spans x 560..1800. Chips `k = 11` (violet), `m = 3` (amber) under the boxes at y 520 ("Eleven holes, and m is three").
    Fade the 6 × 6 grid to 25 % once the boxes are up.
  - L4 roll tokens (green, r 18) stack in each box from the bottom: slot s = 0, 1, 2 at y = 380 − 50·s, x = box centre.
    Two tokens per box, box by box left to right (3 frames apart: 22 tokens, done by ~70 % of L4). Row `11 \times 2 = 22`
    at (560, 600), 22 on "twenty-two rolls"; small `no sum has 3 yet` chip.
  - L5 a BLUE roll token drops into the "7" box, slot 2; box pulses amber; row `11\times 2 + 1 = 23`; choice C turns green,
    answer chip `C  23`. Strong beat (shotcraft reveal card), chime at END of the line.
- **ex2-check** each wrong choice greys with a one-row note on the right panel (one at a time, on its line):
  L1 B 22: `22 = \text{worst case}` (all 11 boxes at 2 glow). L2 A 12: `11 + 1 = 12 \Rightarrow \text{twice}`.
  (Fade the 6 × 6 grid out completely at the start of ex2-check.)
  L3 D 24: a 12th ghost box labelled `1` appears at the left end (left = 446, dashed, red) with `12 \times 2 = 24`, then a red ✗ on the ghost:
  `\text{no sum of } 1`. L4 E 34: `11 \times 3 + 1 = 34 \Rightarrow \text{four times}`.

## Example 3: one number twice another — source c1-874 (answer D, 15)
- **ex3** question card (as ex2): L1–L2 "Different whole numbers are chosen from 1 to 20. What is the fewest numbers that must be
  chosen to be sure that one of them is exactly twice another?" L3 choices (A) 11 (B) 13 (C) 14 (D) 15 (E) 16.
  Under the card, a plain strip of tiles 1..20 (no grouping, no colours): tile 76 px, gap 10, left = 105 + 86·(n − 1), top = 620.
- **try3** pause card with the card, choices and the strip.
- **ex3-solve** (question to the top strip; the 1..20 strip moves to y 640):
  Boxes (violet). **Pair boxes**, 6, each 240 × 140, left = 115 + 290·i (i = 0..5), top = 180 (spans 115..1805, 180..320); two tile
  slots per box at centres (left + 70, top + 80) and (left + 170, top + 80), small `×2` arrow between them.
  Order: {1, 2}, {3, 6}, {4, 8}, {5, 10}, {7, 14}, {9, 18}.
  **Single boxes**, 8, each 150 × 140, left = 220 + 190·j (j = 0..7), top = 380 (spans 220..1700, 380..520); one slot at the centre.
  Order: 11, 12, 13, 15, 16, 17, 19, 20.
  - L1 pill `two in one box ⇒ a number and its double`.
  - L2 pair boxes 1–3 draw; tiles 1 & 2, then 3 & 6, then 4 & 8 lift out of the strip and slide in (one pair at a time, on the
    words). L3 pairs 4–6 (5 & 10, 7 & 14, 9 & 18); chip `6 pairs`.
  - L4 the 8 leftover tiles in the strip glow and slide into the single boxes one at a time (read order).
  - L5 small notes over the singles: `×2 > 20` (on "past twenty"); then three faint arrows from 12, 16, 20 up to 6, 8, 10 in their
    pair boxes (on "halves like six, eight and ten are taken").
  - L6 (the strip is empty now; remove it) row `6 + 8 = 14` boxes (at y 600, left), chips `k = 14` (violet), `m = 2` (amber).
  - L7 row `14 \cdot 1 + 1 = 15` (15 on "fifteen picks"); then a quick demo: a BLUE ring on the pair box {1, 2} with both tiles
    lit and `2 = 2 \times 1`.
- **ex3-worst** (same boxes): L1 chip `worst case: one per box`. L2 the picks get a green fill one at a time: 1, 3, 4, 5, 7, 9
  (the SMALL member of each pair), then all 8 singles; the other six tiles (2, 6, 8, 10, 14, 18) fade to 30 %. Counter `14 picks`.
  L3 row `\text{no } x \text{ and } 2x` with a green ✓; then a BLUE 15th pick (tile 6 lights up in box {3, 6}) → `6 = 2 \times 3`;
  choice D turns green, answer chip `D  15`. Strong beat, chime at END of the line. Hold 1.5 s.
- Ex3 has no right panel (the pair boxes reach x 1805): from ex3-solve L6 on, every row and chip lives in y 560–840 only.
- **ex3-check** (below the boxes, y 560–840, one at a time):
  L1 A, B, C grey: `11,\ 13,\ 14 < 15` with the 14-pick safe set still lit.
  L2 red trap row: a chain `1 \to 2 \to 4 \to 8 \to 16` (×2 arrows), and `10 \text{ chains} + 1 = 11` (red).
  L3 red ✗ on the chain with `1,\ 4:\ 4 \ne 2\times 1`. L4 E 16 grey: `16 > 15`, "enough, not the fewest".

## Traps (red cards, one per trap, each card 3 rows max)
- L1–2 Trap 1 "stopping at the worst case": mini Figure P (scale 0.6, top-left (120, 200)) with 12 kids one per month;
  `12 \text{ kids} \to \text{all different}` red ✗ on "one short"; then a green pill `worst case + 1`.
- L3–5 Trap 2 "the wrong holes": the 6 × 6 grid again (cell 70, top-left (120, 200)); L4 red row
  `36\times 2 + 1 = 73` (73 on "seventy-three"); L5 cells (1,4) and (2,3) circled, both show 5: `1 + 4 = 2 + 3 = 5`.
  Then the 11 sum boxes (small) with a green ✓. Source of the 36-landings story: our own (what you'd get if…).
- L6–9 Trap 3 "wanting one chosen hole" (source c1-971, used only as a trap card): drawer card with sock icons: 7 red
  (draw them rose #e8607e so they don't read as trap red), 5 blue (C.blue), 3 green (C.primary) — L6.
  L7 row `3 + 1 = 4` with "some colour" ✓ (any colour pair).
  L8 the 7 red and 3 green socks slide into a "hand" area one colour group at a time; amber label `worst case`.
  L9 row `7 + 3 = 10`, then two blue socks join: `10 + 2 = 12`; red `4` struck through.

## Pro tips
- L1 Figure P (small) with 25 kids dealt 2 per month + 1; row `\dfrac{25}{12} = 2\tfrac{1}{12}` (KaTeX `\dfrac`, ≥ 48 px digits).
- L2 row `\lceil 2\tfrac{1}{12} \rceil = 3` with a small "round UP" arrow (amber); then `\dfrac{24}{12} = 2` exactly, chip
  `promise: 2` (2 per month really can happen: show 24 kids 2 per month).
- L3 pill: `"to be sure" · "must" ⇒ build the worst case first`.

## Summary (the screenshot frame: clean, readable alone)
- L1 formula card `N = k(m − 1) + 1` big + line "fill every hole to m − 1, then add one", Figure P small beside it (the intro's 13).
- L2 three one-line reminders (icons + text, appear as read): `ones digits: 10·1 + 1 = 11`, `dice sums: 11·2 + 1 = 23`,
  `doubles: 14 boxes → 15`.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`ThumbFrame`, chip "AMC 8 Formula")
Hook (96 px): "Why Two MUST Share" (or "13 Kids, 12 Months"). Figure P big: 12 kids one per month + the BLUE 13th dropping into a
box with a motion arc. No example answers (11 / 23 / 15), no formula letters needed.

## SFX
Soft chime at the END of each answer line (ex1 L6, ex2-solve L5, ex3-worst L3) and proof L4 / L7 (quieter); quiet tick per pause
second. Optional very soft "pop" when the +1 token lands. Nothing else.

## Things not to get wrong
- Every animated filling is a REAL state: never more than m − 1 in a box before the +1 token lands, never a token in a slot that
  doesn't exist.
- The proof's 12-kid deal and the 25-kid deal must match the numbers said (12, 24, 25) — counters on screen.
- Ex3 boxes must be exactly the 6 pairs + 8 singles above (verify.py `PAIRS`, `SINGLES`, `SAFE`).
- Pre-pause screens show only the question card, choices and decoration (dice icons, the plain 1..20 strip).
