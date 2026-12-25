# Builder brief: 2026-12-25-lcm-60-90-180-triples

Question `amc_practice_amc10_mixed_template:c4-031` (AMC 10, level 4).
Prompt: How many ordered triples (a, b, c) of positive integers satisfy lcm(a, b) = 60, lcm(b, c) = 90 and lcm(c, a) = 180?
Choices A 27, B 36, C 48, D 64, E 81. **Answer 36 (B).**
Core trick: go prime by prime; a clue with FEWER of a prime locks the number outside that clue.
Variant: lcm(a, b) = 36, lcm(b, c) = 12, lcm(c, a) = 36 → **21**.
Nearest existing video (not a duplicate): `2026-12-01-lcm-72-triples` (all three LCMs equal, so no number is ever locked). Here the new idea is the lock: give the locking moments in `sol1-twos` and `sol1-threes` the most care.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. `verify.py` asserts every number below.
Hook pattern: **guess first** (as assigned): "one of them MUST be a multiple of 4, guess which"; paid off in `sol1-twos[3]`. Sign-off "You have got this!".
Captions are overridden in `narration.json` (`captions`); if you reword a line, reword its caption key too.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py. Line refs are `scene[line]`, 0-based.

## Title + thumb hook pairs
1. **"3 Hidden Numbers, 3 LCM Clues | AMC 10 Number Theory" + "Who's Locked?"** (chosen)
2. "LCMs 60, 90, 180: How Many Triples? | AMC 10 Number Theory" + "Guess the Corners"
3. "One of These Must Be a Multiple of 4 | AMC 10 LCM Problem" + "a, b or c?"
4. "60, 90, 180: Find a, b and c | AMC 10 Number Theory" + "Think It's 27?"
5. "Two Primes Lock, One Doesn't | AMC 10 Number Theory" + "Spot the Picky Clue"
Pair 1 beats the runner-up (2): it reads as a puzzle on its own, keeps the search words, and is not a near copy of the sibling title "LCM 360, GCD 1: How Many Triples?".

## Global rules
- Prime colours: twos green `#0cc281`, threes purple `#7b61ff`, fives orange `#f59e0b`. Good `#21c45d`, bad `#ef4343`.
- **Never mark a, or show any lock, before `sol1-twos[2]`. Never show "a is a multiple of 4" before `sol1-twos[3]`.** The figure treats a, b and c alike until then (same size, same colour, "?").
- **Never show 36 as the answer (or B highlighted) before `sol1-answer[1]`.** The plain choice row is fine. Never show the grid total 36 before `sol2-grid[5]`, or the variant's 21 before `variant-a[5]`.
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. In JS strings double the KaTeX backslashes.

## Main figure: the clue triangle (left half)
- Three round nodes, radius 75: **a** (480, 230), **b** (220, 690), **c** (740, 690). Three straight edges between them.
- An LCM pill (130 × 70) sits at the middle of each edge: ab **60** (350, 460), bc **90** (480, 690), ca **180** (610, 460). A small tag "LCM" may sit in the middle of the triangle (480, 560).
- Token slots for prime chips (radius 28) beside each node: a (590, 190), (660, 190); b (185, 800), (255, 800); c (705, 800), (775, 800).
- In a prime scene each pill shows that prime's chips instead of the number (twos: ab `2 2`, bc `2`, ca `2 2`), with the small number kept beside it. A pill turns green with ✓ when its clue is met.
- Lock = a small padlock on the node's edge. Chips appear one whole chip at a time.
- Right panel: x 960–1860, for equations and the three-way lists.
- For ways, show counts in the order (a, b, c), e.g. (2, 1, 0) = "a has two, b has one, c has none". Header row: a b c.

## Scenes
**intro** (≤ 8 s). Frame 0: the clue triangle, centred or large, nodes "?" with small letters a, b, c, pills 60, 90, 180.
- line 1: tag "multiple of 4 = ?" ; the three nodes pulse in turn, equally.

**question**: the FULL question card (text, the three LCM equations, choice row) is up from line 0, small triangle beside it.
- line 0 marks "ordered triples" and "positive integers" ; line 1 marks lcm(a, b) = 60 then lcm(b, c) = 90 ; line 2 lcm(c, a) = 180 ; line 3 lights each choice as read ; line 4 nothing new.

**asked**
- line 0: small example off to the side, NOT with the question's numbers: lcm(4, 6) = 12, with multiples 4, 8, 12 and 6, 12. No link to a, b or c.
- line 1: three empty tick boxes, one per clue ; goal pill "How many (a, b, c)?".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-split** (chapter): triangle left, factor table right.
- line 0: header. line 1: 60 = 2² · 3 · 5 ; 90 = 2 · 3² · 5, with chips (2 2 3 5 ; 2 3 3 5).
- line 2: 180 = 2² · 3² · 5 (2 2 3 3 5).
- line 3: small example "2 2" next to "2" → LCM keeps "2 2" ; then the table's columns get three headers: 2s, 3s, 5s.

**sol1-twos**: pills show the twos.
- line 0: the bc pill (`2`) glows, tag "picky".
- line 1: b and c get "at most one" (one dashed chip slot each) ; a second chip tried on b bounces off in red.
- line 2: the ab pill (`2 2`) glows ; b crossed as the source ; two green chips land on a, the padlock snaps shut. Aha beat.
- line 3: 2 × 2 = 4 ; tag on a "multiple of 4" ; echo the intro guess.
- line 4: the ca pill turns ✓ (the ab pill is already ✓).
- line 5: right panel, one after another: (2, 1, 0), (2, 0, 1), (2, 1, 1), each shown by chips on b / c. Then badge "2s: 3 ways".

**sol1-threes**: same layout, purple. Pills ab `3`, bc `3 3`, ca `3 3`. The a and b slots are "at most one".
- line 0: ab glows "picky". line 1: bc glows, two chips land on c, padlock on c ; bc and ca ✓.
- line 2: (1, 0, 2), (0, 1, 2), (1, 1, 2). Badge "3s: 3 ways", next to "2s: 3 ways".

**sol1-fives**: orange. All pills show one `5`, no padlock anywhere.
- line 0: the three pills pulse together, "all the same".
- line 1: a and b empty → the ab pill turns red "no 5" ✗.
- line 2: (1, 1, 1) ; then (0, 1, 1), (1, 0, 1), (1, 1, 0) ; 1 + 3 = 4. Badge "5s: 4 ways".

**sol1-answer**
- line 0: the three badges line up, × signs between them.
- line 1: 3 × 3 × 4 = 36, chip **36 · B**, light confetti, chime at the END of the line.
- line 2: triangle with a = 12, b = 30, c = 45 ; lcm(12, 30) = 60 ✓, lcm(30, 45) = 90 ✓, lcm(45, 12) = 180 ✓. (Chips: 12 = 2 2 3 ; 30 = 2 3 5 ; 45 = 3 3 5.)

**sol2-lists** (chapter): three rows, one per letter.
- line 1: a: 4, 12, 20, 60 (reason "divides 60, multiple of 4").
- line 2: c: 9, 18, 45, 90 (reason "divides 90, multiple of 9 = 3 × 3").
- line 3: b: 60 and 90 → 30 = 2 · 3 · 5 ; 1, 2, 3, 5, 6, 10, 15, 30 (8 divisors).

**sol2-grid**: 4 × 4 grid, cells 170 × 110, top-left corner (280, 260), so it spans x 280–960, y 260–700. Column labels c = 9, 18, 45, 90 above, row labels a = 4, 12, 20, 60 to the left, row totals in a fifth column (x 1000–1140). Right panel x 1200–1860.

| a \ c | 9 | 18 | 45 | 90 | row |
|---|---|---|---|---|---|
| 4 | 0 | 0 | 1 | 2 | 3 |
| 12 | 0 | 0 | 2 | 4 | 6 |
| 20 | 1 | 2 | 2 | 4 | 9 |
| 60 | 2 | 4 | 4 | 8 | 18 |

- line 0: empty grid. line 1: box (60, 90) = 8, the eight divisors of 30 in the panel, all lit.
- line 2: box (20, 90) = 4 ; panel: "20 has no 3" ; 1, 2, 5, 10 fade, 3, 6, 15, 30 stay.
- line 3: box (20, 45) = 2 ; panel: "20 has no 3, 45 has no 2" ; 8 → 4 → 2 ; only 6 and 30 stay.
- line 4: the four boxes a ∈ {4, 12}, c ∈ {9, 18} turn red with 0 ; panel "lcm(c, a) = 180 needs a 5".
- line 5: the other boxes fill, each with small chips of the primes b must bring:
  (4, 45) 2 3 5 → 1 ; (4, 90) 3 5 → 2 ; (12, 45) 2 5 → 2 ; (12, 90) 5 → 4 ; (20, 9) 2 3 5 → 1 ; (20, 18) 3 5 → 2 ; (60, 9) 2 5 → 2 ; (60, 18) 5 → 4 ; (60, 45) 2 → 4.
  Then the row totals, 3 + 6 + 9 + 18 = 36, chime at the END.
- line 6: tip card "Short lists → grid. Long lists → prime by prime."

**traps** (chapter): choice row on top from the first frame, B green. One card per line.
- line 0, A 27: 3 × 3 × 3 ; ✗ the fives pattern (1, 1, 1) is missing → 4, not 3.
- line 1, C 48: 4 × 3 × 4 ; ✗ the first 4 is a locked prime, it has 3 ways.
- line 2, D 64: 4 × 4 × 4 ; ✗ padlocks on a (twos) and c (threes).
- line 3, E 81: 60 = 2 · 2 · 3 · 5 → 3 × 3 × 3 × 3 = 81.
- line 4: the two 2s merge into one block 2² tagged "one prime".

**variant-q** (chapter): clue triangle with pills ab 36, bc 12, ca 36. line 1 adds the ca clue and "How many (a, b, c)?".

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**
- line 0: 36 = 2² · 3² ; 12 = 2² · 3.
- line 1: threes on the pills (ab `3 3`, bc `3`, ca `3 3`) ; bc "picky" ; two chips land on a, padlock.
- line 2: (2, 1, 0), (2, 0, 1), (2, 1, 1) ; badge "3s: 3 ways".
- line 3: twos: every pill `2 2` ; no padlock.
- line 4: (2, 2, 2) ; then who falls short (a, b or c) × its count (0 or 1): 3 × 2 = 6.
- line 5: 1 + 6 = 7 ; 3 × 7 = 21, chime at the END. No choice letter here.

**recap** (chapter)
- line 0: triangle with pills "more", "fewer" (bc), "more" ; padlock on a, the node opposite the "fewer" edge.
- line 1: triangle with three equal pills, one node dimmed "at most one short" ; then 3 × 3 × 4.
- line 2: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", hook "Who's" / "**Locked?**" (second line purple, 96 px).
Figure, big, on the right: the clue triangle with "?" nodes (small letters a, b, c), pills 60, 90, 180, and one padlock in the MIDDLE of the triangle with a "?" on it, on no node. No choice row, no 36.
