# Builder brief: 2026-12-21-three-power-polynomial

Question `amc_practice_amc10_mock_test_template:c4-056`: P(x) degree <= 5, P(k) = 3^k for k = 0..5. P(6)? Answer **665 (B)**.
Choices: A 664, B 665, C 697, D 728, E 729. Variant: Q degree <= 3, Q(k) = 4^k for k = 0..3, Q(4) = **175**.
Hook pattern: trap-first (729). `verify.py` asserts every number below. 59 lines. Sign-off "You've got this. See you at the next one!"
Related (not a duplicate): `2026-12-15-pattern-breaks-at-8` (P(k) = 1/k, also has a difference table: draw ours fresh, same style is fine).

## Title / thumb
- Title: `1, 3, 9, 27, 81, 243… Then? | AMC 10 Polynomial Problem` (55 chars).
- Pairs considered: (1) "Matches 3ᵏ Six Times. What's Next? | AMC 10 Algebra" / "Think it's 729?"; (2) "Six Powers of 3, One Polynomial | AMC 10 Polynomial Problem" / "Not 729!"; (3) "The Polynomial That Copies 3ᵏ, Then Slips | AMC 10 Algebra" / "729? Look again"; (4, chosen) the sequence title / "Think it's 729?"; (5) "Why P(6) Isn't 3⁶ | AMC 10 Polynomial" (gives the trap away). Chosen: the problem's own numbers make the curiosity gap and "Polynomial Problem" matches searches; (1) says 3ᵏ, which reads worse in the feed.
- Thumb hook: **"Think it's 729?"** (729 in red `#ef4343`), chip "AMC 10 Practice".
- Thumb figure: a row of 7 rounded boxes `1 3 9 27 81 243 ?` (the `?` box dashed, purple `#7b61ff`), with small labels
  k = 0 … 6 under them, and `P(6) = ?` beside / under the `?` box. Optionally the faint difference-table triangle below
  (rows 1–2 only, no row 5, no 32/665). NEVER 665 or 64 on the thumb.

## Global rules
- Never show 665 before `sol1-extend` line 5 (1-based; "Two hundred forty-three plus four hundred twenty-two…"). The build-back
  chain appears: 32 on line 1, 80 and 152 on line 2, 260 on line 3, 422 on line 4, 665 on line 5. B highlight on line 6 (chime at its END).
- Never show 64 (as the gap) before `sol1-why` line 2. Never show 96 before `sol1-why` line 2.
- Never show 175 before `variant-sol` line 2 ("So Q of four is one hundred seventy-five"); 81 first on line 1.
- Spoken numbers on screen at the same moment, e.g. "three to the k" = `3^k`, "k choose j" = `\binom{k}{j}`.
- Keep stage above y ≈ 860. KaTeX ≥ 48 px, `\dfrac` for fractions.

## Difference table geometry (sol1, reused in sol1-why and variant check)
Stage 1920×1080. Row r (0…5) at y = 190 + 105·r (row 0 y=190, row 5 y=715). Entry i of row r at
x = 230 + 100·r + 200·i (each entry centred between its two parents). Row 0: x = 230, 430, …, 1230 for 1, 3, 9, 27, 81, 243;
k labels (k = 0…6, small grey 36–40 px OK as non-math labels, or 48 px) above row 0 at y = 130. Extension column (k = 6): row 0 at x = 1430,
row 1 x = 1330, row 2 1230, row 3 1130, row 4 1030, row 5 930 (row 5 new entry is "32" in purple, dashed box).
Short grey connector strokes from each pair to the difference below (V shape). Row labels on the left "row 1"… at x ≈ 90 are optional.
Right side x ≥ 1560 free for a note card (e.g. "× 2 each row", "degree drops by 1").

## Scenes
- **intro** (figure from frame 0): row of boxes `1 3 9 27 81 243 ?` (k = 0…5, 6) centred; big red "729?" next to the `?` box
  with a red strike on line 1 ("It's wrong"). Line 2: six green ticks pop under the six known boxes, a grey "?" stays on the 7th.
- **question**: question card (KaTeX): "P(x) has degree at most 5. P(k) = 3^k for k = 0,1,2,3,4,5. What is P(6)?"
  with the boxes row kept small above. Lines 4–5: choice row A 664 · B 665 · C 697 · D 728 · E 729 (no highlight). Line 6 name line.
- **asked**: line 1: points k=0…5 → values highlighted one by one in the box row (1, 3, 9, 27, 81, 243). Line 2: two side-by-side
  chips "P(x): polynomial, degree ≤ 5" (green) vs "3^x: not a polynomial" (red outline); the `?` box at k=6 pulses.
- **try1**: PauseCard countdown 5, question card visible.
- **sol1-idea**: line 1 title pill "Difference table". Line 2: row 0 drawn; one demo subtraction animates (3 − 1 = 2 drawn as
  the first entry of row 1 with its V connectors). Line 3: note "each row: degree − 1". Line 4: note "degree ≤ 5 ⇒ row 5 constant",
  row-5 slot outlined (empty).
- **sol1-table**: line 1 row 1 fills: 2, 6, 18, 54, 162. Line 2 row 2: 4, 12, 36, 108. Line 3: "× 2" arrows from row 1 to row 2
  entries (and a side note "each row = row above × 2"). Line 4: rows 3 (8, 24, 72) and 4 (16, 48). Line 5: row 5 "32" boxed green,
  label "constant".
- **sol1-extend** (lines 1-based): line 1: purple 32 appears in the k=6 slot of row 5 (x=930). Then each line adds upward, with an
  addition tag per new entry: line 2 "48 + 32 = 80" (row 4, x=1030) and "72 + 80 = 152" (row 3, x=1130); line 3
  "108 + 152 = 260" (row 2, x=1230); line 4 "162 + 260 = 422" (row 1, x=1330); line 5 "243 + 422 = 665" (row 0, x=1430);
  line 6 "P(6) = 665" answer badge + choice B green, chime at the END of line 6. Put the addition tags as a stacked list in the
  right panel (x 1560–1880, one row per sum, 48 px), not beside the entries, so nothing overlaps the k=6 column; highlight the
  two entries being added (and the new one) in the table while its tag appears.
- **sol1-why**: keep the table; line 1: a second, ghost table label "real 3^k: 3^6 = 729" (top right). Line 2: in row 5, show
  "96" (red, next to / above the purple 32) with "3^k would need 96". Line 3: a "+64" red tag travels up the k=6 column from row 5 to row 0
  (step by step, row by row, never tweening through other numbers). Line 4: at row 0: "729 = 665 + 64" (729 red, 665 green).
- **sol2-split**: line 1: `3 = 1 + 2`. Line 2: `3^k = (1+2)(1+2)\cdots(1+2)` (k brackets, brace "k times"). Line 3: brackets each
  light up "1" or "2" (show one example pick, e.g. for k = 6: 2,1,2,1,1,1). Line 4: `\binom{k}{j}\cdot 2^j` with labels "pick j twos" /
  "each worth 2^j". Line 5: Pascal row 6: 1 6 15 20 15 6 1. Line 6: under each, the term 1, 12, 60, 160, 240, 192, 64 (×2^j shown small:
  1·1, 6·2, 15·4, 20·8, 15·16, 6·32, 1·64). Line 7: sum = 729; the last term "1 · 2^6 = 64" boxed purple.
- **sol2-poly**: line 1: `\binom{k}{j}` = polynomial in k of degree j. Line 2: `\binom{k}{2} = \dfrac{k(k-1)}{2}` (degree 2).
  Line 3: `P(x) = 1 + 2\binom{x}{1} + 4\binom{x}{2} + 8\binom{x}{3} + 16\binom{x}{4} + 32\binom{x}{5}` (split into 2 rows if > 1880 px)
  with "degree 5" tag. Line 4: dropped term `64\binom{k}{6}` in grey, with "= 0 for k = 0…5" (small table of k = 0..5 all zeros OK).
  Line 5: six green ticks "matches 3^k". Line 6: note "one polynomial of degree ≤ 5 through 6 points ⇒ this is P". Line 7:
  `P(6) = 729 - 64\binom{6}{6} = 729 - 64 = 665`. Line 8: "Same answer!" B green; side tip "base = 1 + something".
- **traps** (chapter): four red-tagged cards, one per line, each with its sum:
  E `729 = 3^6` "trusting the pattern"; D `729 - 1 = 728` "missing term taken as 1, not 64"; C `729 - 32 = 697`
  "subtracted 2^5, not 2^6"; A `729 - 64 - 1 = 664` "dropped the 1 term too". Correct `729 - 64 = 665` stays as a small green reference.
- **variant**: card: "Q(x) degree ≤ 3, Q(k) = 4^k for k = 0,1,2,3. Q(4) = ?" with boxes `1 4 16 64 ?`.
- **try2**: PauseCard 5 s, variant card visible.
- **variant-sol**: line 1: `4 = 1 + 3`, missing term `3^4 = 81`. Line 2: `256 - 81 = 175` (Q(4) = 175, green). Line 3: small difference
  table (same geometry rule, 4 columns): row0 1 4 16 64; row1 3 12 48; row2 9 36; row3 27. Line 4: extension 27 (purple) → 63 → 111 → 175,
  one per word group; tick "matches".
- **recap**: line 1: key card "copying a power? split the base: 3 = 1 + 2". Line 2: `P(6) = 3^6 - 2^6`, "drop only the top term".
  Line 3: `<SignOff start={at('recap', 2, 0.1)} text="You've got this!" />`.
