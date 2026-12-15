# Build brief: 2026-12-15-gcd-lcm-hidden-pairs

AMC 10-style explainer, question `amc_practice_amc10_number_theory_template:c3-002` (difficulty 5). Answer **56**
(choice E, index 4). Pairs: (7, 33), (2, 2), (3, 9). Variant answer **12** (pairs (3, 5), (2, 2)).
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides (GCD/LCM in caps, ≤, ·, −, pairs in parentheses).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920x1080 frame (y down).
Stage above y ~ 860. App-first: NO full render, no mp4 (`"mp4": "pending"`).

Bank prompt (verbatim on the question card): "What is the sum of \(a + b\) over all ordered pairs of positive integers
\((a, b)\) with \(a \le b\) that satisfy \[\operatorname{lcm}(a, b) + 6(a + b) = 2ab + 9\gcd(a, b)\,?\]"
Choices: A 40, B 44, C 48, D 52, E 56.

Hook pattern: **trap-first** ("The tempting answer is forty. It's wrong."). No "Hi, I'm Vantee." line (optional; cut for the
60-line budget).
Sign-off: `<SignOff start={at('recap', 1, 0.1)} text="Now go try the variant again without me!" />` on recap L2.
Title: "LCM + GCD Equation: Think It's 40? | AMC 10 Number Theory". **Thumb hook: "Only One Pair?"** (shares no word with
the title).

## Global rules
- Full question card (equation + choice chips A–E) on screen by ~8 s: the card enters on question L1.
- No "56", no ✓ on E, no green answer badge before sol1-stop L4 (chime at the END of L4).
- No running total of a + b anywhere before sol1-stop L4 (it would pass through 40 / 44 / 52). The per-pair sums
  40, 4, 12 appear only on sol1-stop L4, all at once, then "= 56".
- Pair (7, 33) not before sol1-g1 L5; (2, 2) not before sol1-g2 L5; (3, 9) not before sol1-g3 L5 (the question card itself
  shows no pairs). The intro shows only the equation and a struck red "40" chip plus two grey "( ?, ? )" ghost cards.
- Variant: no "12" before variant-answer L4 (chime at END of L4); (3, 5) not before L2, (2, 2) not before L3.
- On-screen words: "GCD", "LCM" in caps; formulas use `\operatorname{lcm}(a,b)` and `\gcd(a,b)`. Never write "SFFT",
  "coprime" or "Simon's" on screen ("no common factor" is the kid wording).
- KaTeX ≥ 48 px everywhere (factor-pair chips included); use `\cdot` for the g·x products; check the longest row ends before x ≈ 1880.
- Colours: g = purple `#7b61ff`, x and y = green `#0cc281`, crossed-out pairs and traps = red `#ef4343`, kept pairs = success `#21c45d`.

## Persistent pieces
- **Key equation box** (built in setup L6, then pinned top-centre for sol1 + sol2, y ~ 110, 56 px, purple outline):
  `(2g-1)\cdot xy = 6x + 6y - 9`.
- **Pairs panel** (right column, x 1380–1860, y 220–760), title "Pairs found". Rows appear as found:
  sol1-g1 L5 `(7, 33)` green ✓; L6 `x, y = 9, 15` red, struck, note "share 3"; sol1-g2 L4 `x, y = 3, 3` red, struck,
  note "share 3" (crossed rows stay as x, y, never converted to a, b); L5–L6 `(2, 2)` green ✓; sol1-g3 L5 `(3, 9)` green ✓.
  Kept rows show the (a, b) pair; crossed rows show the (x, y) pair with a red strike. Small purple tag "g = 1/2/3" left of each row.
- **"Right side" strip** (sol1 scenes, under the key equation, x 220–1300, y ~ 210): for each g a chip
  `g = 1 → 27`, `g = 2 → 9`, `g = 3 → −9`, added at sol1-g1 L4, sol1-g2 L2, sol1-g3 L2. Used by sol1-stop L1.

## Scenes

### intro (chapter "The question")
- Frame 0: the equation `\operatorname{lcm}(a,b) + 6(a+b) = 2ab + 9\gcd(a,b)` big, centre (64 px), a ≤ b chip below.
- L1: a "40" chip slides in, red stamp "✗" on "It's wrong". L2: two grey dashed "( ?, ? )" cards pop beside it.

### question
- L1: full question card (prompt text + display equation) top half; the equation from the intro flies into the card.
- L2: highlight sweep (`Mark`) under each term as read: lcm(a, b), 6(a + b), 2ab, 9·gcd(a, b).
- L3: highlight "sum of a + b". L4–L5: choice chips A 40 · B 44 · C 48 · D 52 · E 56 light in order (row y ~ 760).

### asked
- L1: two small definition cards (no example numbers, none are spoken): "GCD: biggest number dividing both",
  "LCM: smallest number they both divide".
- L2: goal chip: "Find every pair, then add up a + b".

### try1 (pause, hold 5)
- `PauseCard` with `<Countdown seconds={5}>`, question card still visible.

### setup (chapter "Pull out the GCD")
- L1: the equation; `\gcd` and `\operatorname{lcm}` terms glow purple.
- L2: rows `a = g\cdot x`, `b = g\cdot y` (g purple, x/y green).
- L3: note "x, y: no common factor".
- L4: worked example card: `12 = 6\cdot 2`, `18 = 6\cdot 3`, then `\operatorname{lcm}(12,18) = 36 = 6\cdot2\cdot3`.
- L5: `\operatorname{lcm}(a,b) = g\cdot x\cdot y`; then the substituted row
  `gxy + 6g(x+y) = 2g^2xy + 9g`, then each term's g fades (÷ g) to `xy + 6(x+y) = 2gxy + 9`.
  (Show both rows: the voice says "put it all in, and divide every term by g".)
- L6: xy terms travel right-to-left: `(2g-1)\cdot xy = 6x + 6y - 9`, boxed purple = the KEY EQUATION. It then docks top.

### sol1-g1 (chapter "Solution 1: factor for each g")
- L1: purple tag "g = 1", row `xy = 6x + 6y - 9`.
- L2: `xy - 6x - 6y = -9`.
- L3: side card: `(x-6)(y-6) = xy - 6x - 6y + 36` (the matching part underlined in both rows).
- L4: `(x-6)(y-6) = 27`; strip chip "g = 1 → 27".
- L5: factor chip `1 \times 27` → `x = 7,\ y = 33` → pairs panel `(7, 33)` ✓.
- L6: factor chip `3 \times 9` → `x = 9,\ y = 15`, red strike, "both multiples of 3"; panel row struck.
- L7: chips `(-1)(-27)`, `(-3)(-9)` fade in grey and get a red ✗ with "a number goes negative".

### sol1-g2
- L1: tag "g = 2", row `3xy - 6x - 6y = -9`.
- L2: `(3x-6)(3y-6) = 9`; strip chip "g = 2 → 9". (Small grey note "×3, then +36".)
- L3: `3(x-2)\cdot 3(y-2) = 9` → `(x-2)(y-2) = 1`.
- L4: chip `1 \times 1` → `x = y = 3`, red strike "share 3".
- L5: chip `(-1)\times(-1)` glows → `x = y = 1`.
- L6: `a = b = 2`; check row left side `\operatorname{lcm}(2,2) + 6\cdot 4 = 2 + 24 = 26`.
- L7: right side `2\cdot2\cdot2 + 9\cdot 2 = 8 + 18 = 26` ✓; pairs panel `(2, 2)` ✓.

### sol1-g3
- L1: tag "g = 3", row `5xy - 6x - 6y = -9`.
- L2: `(5x-6)(5y-6) = -9`; strip chip "g = 3 → −9" (the minus in red).
- L3: note `5x - 6 < 0 \Rightarrow x = 1` (x ≤ y, so the smaller factor is the negative one).
- L4: `5x - 6 = -1`, `5y - 6 = 9`, `y = 3`.
- L5: `x = 1, y = 3` → `\times 3` → pairs panel `(3, 9)` ✓.

### sol1-stop
- L1: the strip 27, 9, −9 enlarges; "−18" arrows between neighbours.
- L2: a ghost chip "g = 4 → −27" (red); note `(2g-1)x - 6 \ge 7 - 6 = 1`.
- L3: "positive × positive ≠ negative" with a red ✗ over "g ≥ 4".
- L4: pairs panel shows the a + b of each kept pair: 40, 4, 12, then `40 + 4 + 12 = 56`; E chip turns green ✓;
  answer badge "56 (E)"; soft chime at END of the line.

### sol2 (chapter "Solution 2: squeeze it")
- Key equation centre again.
- L1: `6x + 6y - 9 < 12y` with the note "x ≤ y, so 6x ≤ 6y".
- L2: `(2g-1)\cdot x\cdot y < 12y` → (y cancels with a strike) → `(2g-1)\cdot x < 12`, boxed.
- L3: `x = 1`: `(2g-1)\cdot y = 6y - 3`.
- L4: `(7 - 2g)\cdot y = 3` → `7 - 2g = 1` or `3`.
- L5: two cards: `7 - 2g = 1 → g = 3, y = 3 → (3, 9)` and `7 - 2g = 3 → g = 2, y = 1 → (2, 2)`.
- L6: `x \ge 2 \Rightarrow 2g - 1 < 6 \Rightarrow g \le 3`, then a compact table (≥ 48 px, 3 rows, appears row by row in ~2 s):
  `g = 3, x = 2`: y = 3/4 ✗ · `g = 2, x = 2`: no y ✗ · `g = 2, x = 3`: y = 3, share 3 ✗ ·
  `g = 1, x = 2…6`: y ≤ 0 or none ✗ · `g = 1, x = 7…11`: y = 33 ✓ (others not whole, or x = 9, y = 15 share 3).
  Keep this as 3 short rows if space is tight: "g = 3: none", "g = 2: none", "g = 1: only (7, 33)". (verify.py section 4
  has every value.) End with (7, 33) ✓; the three pairs light in the panel; no new total here (it was revealed in sol1-stop).
- L7: chip "Squeeze when one side grows much faster".

### traps (chapter "Common traps")
Four red trap cards, then one note; each card shows its sum:
- L1: A 40 = `7 + 33` ("only g = 1").
- L2: B 44 = `40 + 4` ("stopped at g = 2: right side −9 at g = 3 still works").
- L3: C 48 = `40 + 4 + 4` with the last 4 = `1 + 3` (x + y) struck, corrected to `3 + 9 = 12`.
- L4: D 52 = `40 + 12` ("missed (−1)(−1) → lost (2, 2)").
- L5: grey card `40 + 4 + 12 + 24 = 80` with `(9, 15)` struck: "not a choice"; then "check for a common factor".

### variant (chapter "Your turn: a variant")
- L1: `\operatorname{lcm}(a,b) + 2(a+b) = 2ab + \gcd(a,b)` big. L2: "a ≤ b · sum of a + b".

### try2 (pause, hold 5)
- `PauseCard` `<Countdown seconds={5}>` with the variant equation visible.

### variant-answer (chapter "Variant: the answer")
- L1: `(2g-1)\cdot xy = 2x + 2y - 1` (small grey note "×(2g − 1), then +4" for the next rows).
- L2: `g = 1: (x-2)(y-2) = 3` → `1 \times 3 → (3, 5)` ✓.
- L3: `g = 2: (3x-2)(3y-2) = 1` → `x = y = 1 → (2, 2)` ✓.
- L4: `g \ge 3`: right side `4 - (2g-1) < 0`, factors `\ge 3`; then `8 + 4 = 12`, green badge; chime at END.

### recap (chapter "Recap")
- L1: three step chips: "Pull out the GCD: a = g·x, b = g·y" → "Factor for each g" → "Cross out pairs with a common factor".
- L2: `SignOff` with text "Now go try the variant again without me!".

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 10 Practice". Hook 96 px: "Only One Pair?" with "One Pair?" in red `#ef4343`.
- Figure: the equation `\operatorname{lcm}(a,b) + 6(a+b) = 2ab + 9\gcd(a,b)` big (≥ 72 px, centre-left), under it one green
  card "(7, 33)" and two grey dashed "( ?, ? )" cards. Never 56, no choices, no captions. Check at scale 0.25.
