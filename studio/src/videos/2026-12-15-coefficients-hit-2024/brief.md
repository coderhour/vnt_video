# Builder brief: 2026-12-15-coefficients-hit-2024

Question `amc_practice_amc10_algebra_template:c2-031` (AMC 10, level 5): how many polynomials P(x) with every
coefficient 0, 1 or 2 have P(2) = 2024? Choices A 33, B 45, C 46, D 47, E 1013. **Answer 46 (choice C)**, bank
correct_index 2 is right (brute force over all 3^11 coefficient lists in `verify.py`). 60 lines, ~6–6.5 min.
Hook pattern: **real-world setup** (doubling coins, at most two of each = the same count). Sign-off "See you at the next one!".
App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4 (user: no mp4 yet, vnt app only).

Title: "P(2) = 2024 Using Only 0, 1, 2? | AMC 10 Polynomials" (52 chars). **Thumb hook: "How Many Ways?"** (no word shared with the title).
Pairs considered: (1) chosen / "How Many Ways?"; (2) "P(2) = 2024, Coefficients Only 0, 1, 2 | AMC 10 Algebra" / "Count Them All?";
(3) "Pay 2024 With Doubling Coins, Two Each | AMC 10 Algebra" / "Only 0, 1, 2?"; (4) "Think It's 1013? Polynomials With
P(2) = 2024 | AMC 10" / "Halve It!"; (5) "How Many Polynomials Hit 2024? | AMC 10 Algebra Counting" / "Only 0, 1, 2".
(1) beat (2): shorter, the "only 0, 1, 2?" puzzle reads in the first ~30 chars, and "Polynomials" is the search word parents type;
the coin picture goes on the thumb so title and thumb say the same promise in different words. 1013 is only tempting to a misreader, so (4) was dropped.

## Global rules
- Never show 46 (or the tally 46) before sol1-ladder last line ("Last, one is odd…"). The question card shows choice 46 as one of five chips only.
- Never show 11 as the variant answer before variant-answer line 3; the walk pairs appear one per digit, in sync with line 3.
- The ladder's final row "0 : 46" appears only on the last ladder line. Do not animate a counter through 33/45/47.
- Tally colours: LEFT column (bigger number) = primary green `#0cc281`, RIGHT column (smaller number) = secondary purple `#7b61ff`.
  Use the same two colours for the (L, R) pairs in sol2 / traps / variant so the kid sees "same tallies".
- Coefficient lists are always written high power first on screen when shown as polynomials (x² , 2x, x + 2).
- Binary strings: monospace-ish Nunito digits ≥ 64 px with even spacing, each digit in its own cell so a highlight box can sit on one digit.
- Spoken "ways of n" = on screen `ways(n)` (KaTeX `\text{ways}(n)`), never h(n).

## Scenes

**intro** (chapter "The question", ≤ 8 s). Figure from frame 0: a row of 11 coins (circles r ≈ 52, gold `#f5c242` fill, dark text)
labelled 1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024 (cents), centred, y ≈ 380, spacing ≈ 160 px (x from ≈ 160 to ≈ 1760).
Line 0: coins pop in left to right (fast, 0.6 s total), a "×2" small arrow between the first three. Line 1: under each coin a
small stack slot "0, 1 or 2" (draw two ghost coin outlines under each coin = max 2 each); big "= 2024 ¢ ?" at right/below (y ≈ 620, 80 px).
Do NOT show any specific way of paying yet.

**question**. Full question card by line 0 (≈ 8 s): "How many polynomials P(x) with every coefficient 0, 1 or 2 satisfy
P(2) = 2024?" (KaTeX, ≥ 48 px) and choice chips A 33, B 45, C 46, D 47, E 1013 in one row (no highlight on any). Coins shrink to a
strip at top. Line 1 highlight "every coefficient 0, 1 or 2" (Mark sweep); line 2 highlight "P(2) = 2024"; line 3 the chips pulse
in turn as read. Line 4 "Hi, I'm Vantee." nothing new.

**asked**. Line 0: example polynomial template `a_{10}x^{10} + … + a_2x^2 + a_1x + a_0` morphs at x = 2 into
`a_{10}·2^{10} + … + a_2·4 + a_1·2 + a_0`. Line 1: each `a_k` sits above the matching coin (2^k): "how many of that coin", chip
"0, 1 or 2". Line 2: goal pill "count the lists of a's that make 2024".

**try1** pause, hold 5, `<Countdown seconds={5}>`; question card + chips stay visible.

**sol1-small** (chapter "Solution 1: peel and halve"). Line 0: target "P(2) = 4". Line 1: three rows appear one at a time, in sync
with "x squared", "two x", "x plus two": `x^2` (one 4-coin), `2x` (two 2-coins), `x + 2` (one 2-coin + two 1-coins), each with its
coin picture and "= 4" (1·4 = 4; 2·2 = 4; 2 + 2 = 4). Then "3 ways" badge. (verify: brute(4) has exactly these 3.)

**sol1-peel**. Line 0: big `P(x) = a_k x^k + … + a_1 x + a_0`, highlight `a_0` (the constant). Line 1: morph to
`P(x) = a_0 + x·Q(x)`, with `Q(x) = a_k x^{k-1} + … + a_1` written under it (its coefficients are the same 0/1/2 list, shifted).
Line 2: at x = 2: `P(2) = a_0 + 2·Q(2)`; tag "2·Q(2) is even" → `a_0` even → chips "0" and "2" (green), "1" crossed out (red).
Line 3: branch left: `a_0 = 0 → 2·Q(2) = 2024 → Q(2) = 1012`. Line 4: branch right: `a_0 = 2 → 2·Q(2) = 2022 → Q(2) = 1011`.
Draw it as a little tree: 2024 on top, two arrows down to 1012 (label "+0") and 1011 (label "+2"). Line 5: "same puzzle, half size"
(a small arrow looping back). Line 6: side example in a muted box: "odd target → a_0 = 1 → one branch" (no specific number needed).

**sol1-rule**. Three KaTeX rows, one per line 0–2:
`ways(n)` definition; `n even: ways(n) = ways(n/2) + ways(n/2 − 1)`; `n odd: ways(n) = ways((n−1)/2)`.
Line 3: `ways(0) = 1` ("everything left is 0"). Keep these 4 rows as a small panel at top-right during the ladder (≥ 40 px ok there? NO:
keep ≥ 48 px; if it does not fit, drop the panel during the ladder).

**sol1-ladder** (the main visual). A table, rows top to bottom, two columns: LEFT = bigger number, RIGHT = smaller number, each cell
"number" with a tally chip "×t" next to it. Row y start ≈ 170, row pitch ≈ 58 px (11 rows + final row fit above y ≈ 860 → if not,
scroll the table up as rows are added, keeping the newest 8 rows visible). Columns: left number x ≈ 560, left chip x ≈ 720; right number
x ≈ 1000, right chip x ≈ 1160. Right side x ≈ 1300–1860: the two rule cards (from line 5/6) and a parity badge.
Row data (verified in verify.py):
| row | left : tally | right : tally | bigger even/odd → rule |
|---|---|---|---|
| 0 | 2024 : 1 | — | even |
| 1 | 1012 : 1 | 1011 : 1 | even |
| 2 | 506 : 1 | 505 : 2 | even |
| 3 | 253 : 1 | 252 : 3 | odd |
| 4 | 126 : 4 | 125 : 3 | even |
| 5 | 63 : 4 | 62 : 7 | odd |
| 6 | 31 : 11 | 30 : 7 | odd |
| 7 | 15 : 18 | 14 : 7 | odd |
| 8 | 7 : 25 | 6 : 7 | odd |
| 9 | 3 : 32 | 2 : 7 | odd |
| 10 | 1 : 39 | 0 : 7 | odd |
| 11 | 0 : **46** | | — |
Lines: L0 row 0. L1 row 1 with two arrows from 2024 (labels "+0" → 1012, "+2" → 1011). L2 arrows 1012 → 506 and 1012 → 505.
L3 arrow 1011 → 505 (only one, label "+1"), 505's chip ticks 1 → 2 (show "1 + 1"). L4 bracket each row's pair with "neighbors"
(n, n − 1); arrows from both 506 and 505 fan into 253/252 as a ghost preview only (no tallies). L5 rule card A (green border):
"bigger even → add LEFT into RIGHT" with a curved arrow left chip → right chip. L6 rule card B: "bigger odd → add RIGHT into LEFT".
L7 row 3 (506 even: arrow left→right, 1 + 2 = 3). L8 row 4 (253 odd: right→left, 1 + 3 = 4). L9 rows 5 and 6. L10 rows 7 and 8.
L11 rows 9 and 10. Each new row: show the small sum on the moving chip ("4 + 3 = 7", "4 + 7 = 11", "11 + 7 = 18", "18 + 7 = 25",
"25 + 7 = 32", "32 + 7 = 39"). Parity badge next to each left number: "even" / "odd" (2024, 1012, 506, 126 even; 253, 63, 31, 15, 7, 3, 1 odd).
L12 row 11: 1 is odd → 39 + 7 = 46; 0 : 46 lands with the Answer chime at END of the line, answer badge "46 (C)" in empty space right.
Note: 0 in row 10 is "done" (ways(0) = 1); do not draw it splitting.

**sol2** (chapter "Solution 2: the binary walk"). L0 replay the ladder's left column only with parity badges (compact). L1 show
2024 → 1012 → 506 → 253 → … with "÷2, round down" and the same numbers in binary dropping their last digit (2024 = 11111101000,
1012 = 1111110100, 506 = 111111010, 253 = 11111101: show just the first 2–3 to make the point). L2–L3: the 11 binary digits
`1 1 1 1 1 1 0 1 0 0 0` in cells, x ≈ 300–1620, y ≈ 300; an arrow "read from the right ←". Map each digit to its even/odd badge
(0 = even, 1 = odd). L4: start pair (1, 0) under the rightmost digit position (just right of it). L5: two rule chips "0: left → right",
"1: right → left" (same colours/arrows as the ladder's rule cards). L6: walk right to left, one pair under each digit:
(1,1) (1,2) (1,3) (4,3) (4,7) (11,7) (18,7) (25,7) (32,7) (39,7) (46,7) — the last left number 46 circled green (it was already
revealed in sol1, fine). Put a tiny "= ladder" tag linking a couple of pairs to the ladder rows. L7: "huge targets: 1,000,000 → 20 binary digits"
(1,000,000 has 20 binary digits, checked in verify.py).

**traps** (chapter "Common traps"). One card per line, red `#ef4343` header with the choice:
- L0–L1 card "A 33": `P(2) = 2025` → 2025 odd → `a_0 = 1` → `Q(2) = 1012`; mini binary walk of 1012 = `1111110100`:
  pairs (1,1) (1,2) (3,2) (3,5) (8,5) (13,5) (18,5) (23,5) (28,5) (33,5) → "33" (that's ways(2025), not ways(2024)).
- L2 card "B 45": 46 − 1 = 45; show the plain binary polynomial `x^{10}+x^9+x^8+x^7+x^6+x^5+x^3` (= 1024+512+256+128+64+32+8 = 2024)
  struck out (it IS one of the 46; dropping it gives 45). Check that sum: 1024+512+256+128+64+32+8 = 2024 ✓.
- L3 card "D 47": 46 + 1 = 47; show `P(x) = 2024` with "2024 > 2" in red (not allowed).
- L4 card "E 1013": "coefficients 0–3 → 1013 ways" (verified by brute force); then "ours: 0, 1, 2" green. Finish with C 46 green.

**variant** (chapter "Your turn: P(2) = 40"). Card "Coefficients 0, 1 or 2. P(2) = 40. How many?" **try2**: pause, hold 5,
`<Countdown seconds={5}>`, card visible.

**variant-answer**. L0: 40 = `101000` (cells). L1: start (1, 0), arrow "read from the right", highlight digits 0,0,0,1,0,1 one by one.
L2: pairs under each digit in sync: (1,1) (1,2) (1,3) (4,3) (4,7) (11,7). L3: left 11 circled, Answer chime at line end.
(Optional check row: two of the 11, `x^5 + x^3` and `2x^4 + x^3`, both = 40.)

**recap** (chapter "Recap"). L0 "Peel the constant (even/odd), then halve" with the 2024 → 1012/1011 mini tree. L1 binary cells +
one (L, R) pair with the two rule arrows. L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "How Many Ways?" at 96 px. Figure: the doubling coin row (1, 2, 4, 8, 16, …, 1024, gold coins, big;
two rows of 6 + 5 if one row is too small at phone size) each with a "×0/1/2" tag, and a big "= 2024" on the right. No 46, no choices,
no polynomial text (the title carries the polynomial words).

## Spoken vs shown notes
- caption_digits is on; `captions` overrides cover the math lines. Choice letters: only "Choice A" is spoken; chips show letters A–E.
- "ways of one less than that" = `ways(n/2 − 1)`.
