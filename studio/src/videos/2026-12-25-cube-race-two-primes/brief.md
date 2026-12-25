# Builder brief: 2026-12-25-cube-race-two-primes

Question `amc_practice_amc10_number_theory_template:c4-055` (AMC 10, level 4): How many ordered pairs of primes (p, q) satisfy q^2 − q = p^3 − p?
Choices A 0, B 1, C 2, D 3, E 4. **Answer 1 (B)**, the pair (2, 3). Variant: find every pair of primes with 6(q^2 − q) = p^3 − p → **only (5, 5)**.
Core trick: q(q − 1) = (p − 1)p(p + 1), so the prime q divides one of three consecutive factors and q ≤ p + 1; the left side is then too small unless p = 2.
`verify.py` asserts every number below. Contract: `narration.json` (56 lines, 15 scenes, 7 chapters); line refs are 0-based (L0 = first line). APP-FIRST: meta has `"mp4": "pending"`; do NOT render an mp4.
In `videos/<slug>/meta.json` replace the line `CHAPTERS` with the chapter lines from tts.py.
Hook pattern: **which is bigger / guess first** (as assigned), paid off in sol2-floor. Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.
Duplicate check: no existing or sibling video has this equation or this size-cap idea.

Title + thumb pairs: (1) CHOSEN "Square vs Cube: How Many Prime Pairs? | AMC 10 Number Theory" / **"Bigger: p or q?"**;
(2) "q² − q = p³ − p: Which Primes? | AMC 10 Number Theory" / "Only One Fits?" (hints at the answer); (3) "How Many Primes Fit Both Sides? | AMC 10 Number Theory" / "p or q?";
(4) "Two Primes, One Equation | AMC 10 Number Theory" / "Balance It!"; (5) "Can You Balance These Two Primes? | AMC 10 Algebra" / "Square or Cube?".
(1) beats (2): it says what is counted in plain words, and its thumb asks a guess anyone can make, while (2) needs the exponents read at feed size.

## Global rules
- The first look finds (2, 3) and shows it green as "works". It never says "the only one", and choice B stays neutral, before sol1-compare L6.
- Before sol1-cap L3 never show `q ≤ p + 1`. Before sol2-squeeze L0 never show `q = p + 1`.
- (1, 1), (6, 15), (1, 0) and 210 appear only in traps, each on its own line.
- Never show the variant's answer, 5 × 4 or 8 × 7 before their lines in var-answer.
- Colours: q = purple #7b61ff; p = orange #f59e0b with dark text; the leftover factor p − 1 = pink #ec4899; cap = dashed teal line; right #21c45d; traps and misses #ef4343.
- `≤` is new for some kids: on its first use (sol1-cap L3) show the tag "at most" under it.
- KaTeX ≥ 48 px; stage above y ≈ 860, captions own the bottom; longest row ends before x ≈ 1880. Double the backslashes in JS strings.
- Tiles hold symbols; their sizes mean nothing, so draw all factor tiles the same size (180 × 130).

## Core figure A: the balance (intro, question, asked, try1)
Beam pivot (960, 300), beam from (480, 300) to (1440, 300), always level (the equation says equal). Left pan holds card `q^2 − q`, right pan `p^3 − p`; an "=" on the pivot. Cards 420 × 150, centred at x = 480 and 1440, y = 470.
## Core figure B: factor tiles (sol1 and sol2)
Left row, centred x = 520, y = 330: tiles `q`, `q − 1`. Right row, centred x = 1330, y = 330: tiles `p − 1`, `p`, `p + 1` in number order, touching ("neighbors"). "×" signs between tiles, "=" at x = 860.

## Scenes
**intro** (≤ 8 s, from frame 0). Balance with both cards already there. L1: big `p ? q` below, the "?" flips between < and > once and lands on "?". No verdict.

**question** The full card is up at L0 (by ~8 s): "How many ordered pairs of primes (p, q) satisfy q^2 − q = p^3 − p?" L0 highlight the equation. L1 highlight "ordered pairs of primes". L2 choices A–E, neutral. L3 no change (name line).

**asked** L0 two slots `(p, q)`, "first" and "second". L1 "prime = exactly two factors: 1 and itself"; goal pill "count the pairs that fit".

**try1** PauseCard, `<Countdown seconds={5}>`, question and choices visible.

**test-small** (chapter "First look: test small primes") Table, columns `p`, `p^3 − p` (needed), `q^2 − q` tries.
L0 row p = 2: `8 − 2 = 6`. L1 `q = 3: 9 − 3 = 6`, green check, tag (2, 3). L2 row p = 3: `27 − 3 = 24`. L3 a small number line: `q = 5: 25 − 5 = 20` and `q = 7: 49 − 7 = 42`, with 24 marked in the gap, red "missed"; note "bigger q, bigger result".
L4 row p = 5: `125 − 5 = 120`; `q = 11: 121 − 11 = 110`, `q = 13: 169 − 13 = 156`, 120 marked in the gap, red "missed". L5 pill "1 pair so far", below it p = 7, 11, 13, … running off the bottom, dimmed.

**sol1-factor** (chapter "Solution 1: put a cap on q") Equation `q^2 − q = p^3 − p` on top.
L0 left becomes `q(q − 1)`. L1 right becomes `p(p^2 − 1)`, then `p^2 − 1 = (p − 1)(p + 1)` (both rows stay up). L2 the factors settle into figure B in the order p − 1, p, p + 1; label "3 neighbors". L3 under the tiles `3 × 2 = 6` and `1 × 2 × 3 = 6`, check.

**sol1-cap** Figure B on top.
L0 the q tile glows and an arrow goes to the right row, with "q divides the product". L1 side panel: `6 = 2 × 3`, the 2 slides under the 4 and the 3 under the 3 of `3 × 4 = 12`. Below it write "3 ÷ 6 ✗", "4 ÷ 6 ✗", "12 ÷ 6 = 2 ✓". L2 a solid q block with the tag "prime: no smaller pieces" moves down and rests under ONE neighbor tile; hop it over p − 1, p and p + 1 in turn with "or" between them (we don't know which one). L3 `q ≤ p + 1` with the tag "at most"; dashed cap over the p + 1 tile.

**sol1-compare** Figure B, new row under it.
L0 `q ≤ p + 1` and `q − 1 ≤ p` stacked. L1 `left side ≤ (p + 1) × p`. L2 right side reordered to `(p + 1) × p × (p − 1)`; the two shared factors line up in columns under the left's two, and pink p − 1 stands alone. L3 `p = 5`: `left ≤ 6 × 5 = 30`, `right = 6 × 5 × 4 = 30 × 4 = 120`, red "too big". L4 clear the example; `p − 1 ≤ 1`, then `p ≤ 2`. L5 `p = 2`, `q(q − 1) = 6 = 3 × 2`, `q = 3`. L6 `(2, 3)`, choice B green, Answer badge, chime at line END.

**sol2-floor** (chapter "Solution 2: squeeze q") Figure B returns; the `p ? q` from the intro at the top.
L0 the "?" pulses. L1 "if q = p": the left tiles read `p`, `p − 1`; `left = p(p − 1)`. L2 the right row `p(p − 1) × (p + 1)`; p + 1 pulses, note `p ≥ 2, so p + 1 ≥ 3`, "at least 3 times as big"; red "not equal". L3 the left row shrinks ("smaller q: smaller left side"), then `q > p` in green replaces `p ? q`.

**sol2-squeeze** A number line with four ticks p − 1, p, p + 1, p + 2 at x = 420, 780, 1140, 1500, y = 420.
L0 cap: everything right of p + 1 is shaded out (`q ≤ p + 1`); floor: p and everything left of it is shaded out (`q > p`); q drops on p + 1, `q = p + 1` (the one strong motion beat). L1 tag "two neighbors: one is even", then the pill "even prime: only 2". L2 a line 1, 2, 3: pair (1, 2) crossed out in red with "1 is not prime", pair (2, 3) green; small `6 = 6 ✓`. L3 tip card "trap a number from both sides".

**traps** (chapter "Common traps") Choice row at the top, B green from the start; each other choice turns red on its line. Cards left to right; the pairs pile up, so each card names what it ADDS to (2, 3).
L0 A 0: `p = 2` struck through, with "but p = 2 works". L1 C 2: + (1, 1), `1^2 − 1 = 0`, `1^3 − 1 = 0`, "1 is not prime". L2 D 3: + (6, 15), `15^2 − 15 = 225 − 15 = 210`, `6^3 − 6 = 216 − 6 = 210`. L3 on `5 × 6 × 7`, `15 = 3 × 5`: the 3 goes under the 6 and the 5 under the 5; "cap: 6 + 1 = 7", "15 > 7". L4 E 4: + (1, 0), `0^2 − 0 = 0`, "0 is not prime".

**variant** (chapter "Your turn: a variant") Card "Find every pair of primes (p, q) with 6(q^2 − q) = p^3 − p", all of it at L0; L1 highlights "every pair of primes".
**try2** PauseCard, seconds = 5, variant card visible.

**var-answer** L0 `6q(q − 1) = (p − 1)p(p + 1)`, `q ≤ p + 1`. L1 `6q(q − 1) ≤ 6(p + 1)p`, with `(p − 1)p(p + 1)` lined up under it, then `p − 1 ≤ 6`. L2 `p ≤ 7`; tiles 2, 3, 5, 7.
L3 table: p | p^3 − p | ÷ 6: 2 | 6 | 1; 3 | 24 | 4; 5 | 120 | 20; 7 | 336 | 56; header "q(q − 1) = ?". L4 side list `q = 2: 2 × 1 = 2`, `q = 3: 3 × 2 = 6`; rows 1 and 4 red ✗. L5 `56 = 8 × 7`, "q = 8 is not prime" ✗. L6 `20 = 5 × 4`, `q = 5`, "(5, 5)" green, check `6(25 − 5) = 120 = 125 − 5`, chime at line END.

**recap** L0 the q block under one neighbor tile, `q ≤ p + 1`. L1 an endless dimmed list of primes with a cap line sliding in: two mini rows, `first question: p ≤ 2`, `variant: p ≤ 7`. L2 SignOff.

## Thumb (`ThumbFrame`)
Chip "AMC 10 Practice". Hook "Bigger: p or q?" at 96 px, "q?" in red. Figure: the balance, level, big, with the cards `q² − q` (purple) and `p³ − p` (orange). No factored form, no numbers that fit, no choices, never the answer. Check at scale 0.25.
