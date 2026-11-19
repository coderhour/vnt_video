# Build brief: 2026-11-19-laws-of-exponents

AMC 8 Core Formulas series (read `.claude/skills/math-formula/SKILL.md` AND `.claude/skills/math-explainer/SKILL.md` steps 4–8).
Model videos: `2026-11-12-units-digits`, `2026-11-12-difference-of-squares` (scene split into s1..s4 + parts.tsx).
App-first: `meta.json` has `"mp4": "pending"`. No `question_id`: `"contest": "AMC 8"`, `"formula": "amc8-exponents"`.
Badge (Explainer `badge` prop): `AMC 8 Core Formula`.
`narration.json` (73 lines) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list
every reworded line). The challenge scenes (last video's challenge / your challenge) are added later by `challenges.py`;
don't write them. Line numbers below are 1-based within each scene (`at()` is 0-based).

## Colours (one per quantity, whole video, figures AND KaTeX)
- **base a** = blue `C.blue` #3c83f6 in KaTeX too (`{\color{#3c83f6}a}`), matching the tiles (numbers playing the base,
  2, 3, 5, 20 …, stay ink); **a-tiles** = blue tint `rgba(60,131,246,0.18)`,
  3 px `C.blue` outline, a KaTeX `a` (56 px) in the centre. Number tiles in proof5 / hook carry a `2` instead.
- **b** (rule four only) = pink `#d6458c` (define locally, it is not in `theme.ts`): b-tiles tint `rgba(214,69,140,0.16)`,
  3 px pink outline. KaTeX `{\color{#d6458c}b}`.
- **exponent m** = violet `C.violet` #7b61ff, **exponent n** = amber `C.amber` #f59f0a, in the formula card, rows and the
  braces that count tiles (`{\color{#7b61ff}m}`, `{\color{#f59f0a}n}`). In proof1–3 the first count (3, 5, 2) is violet and the
  second (4, 3, 3) is amber, matching m and n. `m + n`, `m − n`, `mn` = the two coloured letters with an ink sign.
- Success / ✓ / answer chips `C.green`; traps and struck moves `C.red`.
- In Example 3 the bank's a, b, c are renamed **x, y, z** (ink, no colour), so they never clash with the formula's a, b.

## Tile geometry (proof1–4, hook, Thumb, short) — build it exactly
Screen px. Tile = 80 × 80, corner radius 12. Tiles in a row sit at **x = X0 + 115·k** (k = 0, 1, …), so the gap is 35 px,
and a 36 px ink `×` sits centred in each gap (it rides with the tile to its left). Default X0 = 100. Left stage = x 60..960,
right panel (KaTeX rows, one idea per row) = x 1020..1860. Stage stays above y ≈ 840 (captions).
Each tile has its own outline; a tile that is moving gets a 1.15 × brighter tint and a soft shadow, then settles.
One move at a time, ~35 frames each (ease in-out). Braces under/over a group: 4 px, label above/below at 52 px.

## Scenes

**intro** (frame 0, no fade): big centred row `2^3 \times 2^2 = 2^6 \;?` (≥ 120 px, the `?` red), y ≈ 360.
L1 on "two to the sixth" the `2^6 ?` pulses once. L2 ("Hi, I'm Vantee.") the row shrinks to the top (y ≈ 180, 84 px).
No answer yet.

**hook**:
- L1 under the row, tiles carrying `2` (blue tint): **three tiles** at y = 420, X0 = 160 (k = 0..2) with a violet brace
  under them `2^3`, then **two tiles** at y = 420, X0 = 640 (k = 0..1) with an amber brace `2^2`. Pop in one by one, timed to
  "two times two times two, then two times two".
- L2 the two tiles slide left to k = 3, 4 of the first row (X0 = 160 → x = 505, 620), one move. Both braces fade; a green
  brace under all five: `5`. The top row's `2^6 ?` crosses out red and a green `2^5` appears beside it (chime at line END).
- L3 small row under the tiles `2^3 \times 2^2 = 2^{3+2} = 2^5` (64 px), chip "count the copies". Fade out.

**says** — the formula card, built one rule per line, ≥ 72 px, left-aligned rows at x = 200, y = 150 + 110·i (i = 0..5).
Each row: number badge (①–⑤) + KaTeX + a 40 px grey tag on the right.
- L1 title chip "Laws of Exponents" + chip "shows up on the AMC 8" (top right). Definition row (smaller, 60 px, above
  the card or as row 0): `a^{\color{#7b61ff}m} = \underbrace{a \cdot a \cdots a}_{m \text{ copies}}` with violet `m` under it.
- L2 row 1 `a^m \cdot a^n = a^{m+n}`, tag "multiply → add".
- L3 row 2 `\dfrac{a^m}{a^n} = a^{m-n}`, tag "divide → subtract".
- L4 row 3 `(a^m)^n = a^{mn}`, tag "power of a power".
- L5 row 4 `(ab)^n = a^n b^n`, tag "power of a product".
- L6 row 5 `a^0 = 1 \qquad a^{-n} = \dfrac{1}{a^n}`, tag "a ≠ 0".
- L7 rows 1 and 2 get a pill "same base"; row 4 a pill "backwards: same exponent" (aⁿbⁿ → (ab)ⁿ).
- L8 check panel (right of the card or replacing the tags): `(2^2)^3 = 4^3 = 64` then `2^{2 \times 3} = 2^6 = 64` ✓.
  Make sure the card plus check fit (shrink the card to ~64 px here if needed, digits ≥ 48 px).

**proof1** (rule one; right panel rows):
- L1 three a-tiles at y = 300, X0 = 100 (x = 100, 215, 330), pop in one at a time; violet brace under them `a^3`.
- L2 four a-tiles appear at y = 540, X0 = 445 (x = 445, 560, 675, 790), right under the empty slots, amber brace under
  them `a^4`; then the group of four slides straight UP as ONE move to y = 300 (k = 3..6 of the first row; the `×` in the gap
  at x ≈ 427 appears as they land). Moving straight up, it never crosses the first three tiles.
- L3 green brace over all seven `a^7`; braces below stay: violet `3`, amber `4`. Right panel rows: `a^3 \cdot a^4 = a^{3+4} = a^7`,
  then on "Any m tiles and n tiles" `a^m \cdot a^n = a^{m+n}` ✓ (96 px).

**proof2** (rule two):
- L1 fraction: top row 5 a-tiles at y = 230, X0 = 120 (k = 0..4, violet brace above `5`); fraction bar 6 px ink at y = 355 from
  x = 100 to 720; bottom row 3 a-tiles at y = 400, X0 = 120 (k = 0..2, amber brace below `3`). Right panel `\dfrac{a^5}{a^3}`.
- L2 three cancels, ONE PAIR AT A TIME (~20 frames each, k = 0, 1, 2): the bottom tile k and top tile k get one red slash
  through both and fade to 0.25 opacity; a small chip `\dfrac{a}{a} = 1` shows on the right panel on the first cancel.
  Counter "pairs: 1, 2, 3".
- L3 the two live top tiles (k = 3, 4) glow green and slide left to k = 0, 1 (x = 120, 235); faded tiles, bar and bottom row fade
  out. Brace `2`. Rows `\dfrac{a^5}{a^3} = a^{5-3} = a^2`, then `\dfrac{a^m}{a^n} = a^{m-n}` ✓.

**proof3** (rule three):
- L1 three groups of two a-tiles in one row at y = 300: group g (g = 0, 1, 2) tiles at x = 100 + 260·g and 215 + 260·g, each
  group inside a violet dashed box (8 px padding) labelled `a^2` above. Right panel `(a^2)^3 = a^2 \cdot a^2 \cdot a^2`.
- L2 the groups stack as rows of a grid at x = 360 / 475 (rows y = 440, 555, 670), ONE GROUP AT A TIME (~35 frames per
  step), in this order so no tile passes through another:
  (A) group 1 (x = 360, 475) drops straight down to y = 440 → row 1 of the grid;
  (B) group 0 (x = 100, 215) drops straight down to y = 555, then slides right to x = 360, 475 → row 2;
  (C) group 2 (x = 620, 735) drops straight down to y = 670, then slides left to x = 360, 475 → row 3.
  Dashed boxes ride with their group and fade once stacked. Labels after the moves: amber `3 rows` left of the grid
  (x ≈ 220), violet `2 in each row` above it (y ≈ 400).
- L3 the six tiles flash 1..6 in reading order with a small counter; rows `(a^2)^3 = a^{2 \times 3} = a^6`, then
  `(a^m)^n = a^{mn}` ✓.

**proof4** (rule four):
- L1 three pairs in one row at y = 300: pair p (p = 0, 1, 2) = a-tile at x = 100 + 260·p, b-tile (pink) at x = 215 + 260·p, each
  pair in a grey dashed box labelled `ab`. Right panel `(ab)^3 = ab \cdot ab \cdot ab`.
- L2 boxes fade. Three-step move so tiles never pass through each other: (i) all a-tiles lift to y = 220 and all b-tiles drop
  to y = 380 (15 frames); (ii) slide horizontally (35 frames): a-tile p → x = 100 + 115·p; b-tile p → x = 100 + 115·(3 + p)
  = 445, 560, 675; (iii) both rows return to y = 300 (15 frames). Then a blue brace under the a's `a^3`, a pink brace under the
  b's `b^3`. Rows `= a \cdot a \cdot a \cdot b \cdot b \cdot b = a^3 b^3`, then `(ab)^n = a^n b^n` ✓.

**proof5** (zero and negative; the halving ladder, left column, KaTeX 60 px, rows at x = 140):
- Row y positions: `2^3 = 8` 190, `2^2 = 4` 280, `2^1 = 2` 370, `2^0 = 1` 470, `2^{-1} = \dfrac{1}{2}` 580, `2^{-2} = \dfrac{1}{4}` 710.
  Small 2-tiles (52 px, step 70) to the right of each positive row at x = 560 + 70·k: 3, 2, 1 tiles. Row `2^0` gets an empty
  dashed slot (no tiles).
- L1 the first three rows appear as read ("Two cubed is eight…"), with their tiles.
- L2 blue curved arrows labelled `\div 2` on the right edge (x ≈ 470) between rows 1→2 and 2→3; a third arrow 3→4 and the
  row `2^0 = \;?` on "Keep going"; on "two over two is one" a side chip `\dfrac{2}{2} = 1`.
- L3 `2^0 = 1` lands (green, chime-free). On "one over two" `2^{-1} = \dfrac{1}{2}`, on "one over four" `2^{-2} = \dfrac{1}{4}`,
  each with its `\div 2` arrow. On "flip it over" append `= \dfrac{1}{2^2}` to the last row with a small flip arrow.
- L4 right panel row: `2^3 \cdot 2^{-3} = 2^{3 + (-3)} = 2^0 = 1` ✓ (no `8 × 1/8` row: it isn't spoken).
- L5 tie-back card (centre): the hook's mini tile row + "Exponent rules = counting copies". Hold 1.5 s.

**ex1** (no choices on screen). Big question card at the top: `\dfrac{20^{10}}{5^9 \times 8^3} = \;?` (≥ 96 px) from L1.
Rows below, one per line, x ≥ 200, longest row must end before x ≈ 1880:
- L2 pill "break bases into primes"; row `20 = 2^2 \times 5`.
- L3 row `20^{10} = (2^2)^{10} \times 5^{10}` with a small "rule 4" tag.
- L4 rows `(2^2)^{10} = 2^{20}` and `8^3 = (2^3)^3 = 2^9`, tag "rule 3". Then the card rewrites as `\dfrac{2^{20} \times 5^{10}}{5^9 \times 2^9}`.
- L5 rows `\dfrac{2^{20}}{2^9} = 2^{20-9} = 2^{11}` and `\dfrac{5^{10}}{5^9} = 5^{10-9} = 5^1`, tag "rule 2".
- L6 row `2^{11} = 2048`, then `2048 \times 5 = 10240` and answer chip `10\,240`, chime at line END. **10240 never before L6.**

**ex2** card from L1: "How many digits does `4^{12} \times 5^{20}` have?" (KaTeX ≥ 72 px). L2 choice chips as read:
(A) 20 (B) 21 (C) 22 (D) 24 (E) 32. **try2** pause card (`Countdown seconds={5}`), the card and chips visible, NO working.

**ex2-solve** (card small at the top, chips in a row under it):
- L1 row `4^{12} = (2^2)^{12} = 2^{24}`. L2 row `2^{24} = 2^{4} \times 2^{20}` (tag "rule 1 backwards"); the expression becomes
  `2^4 \times 2^{20} \times 5^{20}`. L3 `2^{20} \times 5^{20}` brackets and becomes `(2 \times 5)^{20} = 10^{20}` (tag
  "rule 4 backwards"). L4 row `16 \times 10^{20}` and below it the digits written out: `16` then twenty `0`s in groups of
  three (`16\,000\,000\,000\,000\,000\,000\,000`, check it fits; 48 px min), the zeros brace-labelled `20 zeros`.
- L5 `2 + 20 = 22`, chip C green, chime at line END. **22 / chip C green never before L5.**
- L6 chip A grey + tag "only the zeros"; chip B grey + tag "16 as one digit". L7 chip D grey + tag "the power of 2";
  chip E grey + tag `12 + 20`.

**ex3** card built as read (no figure, ink letters): L1 `x = 2^{21}`, `y = 3^{14}`; L2 `z = 5^{9}`, "Which is true?", chip A;
L3 chips B, C; L4 chips D, E. Chips (KaTeX ≥ 48 px): A `x<y<z`, B `x<z<y`, C `y<z<x`, D `z<x<y`, E `z<y<x`.
**try3** pause card: card + chips only, NO rewritten forms (no 8⁷, 128³ anywhere before ex3-solve).

**ex3-solve** (card small at top, chips in a row; two comparison panels, left = x vs y, right = x vs z):
- L1 chip "too big to multiply out"; left panel title `x \;\text{vs}\; y`, side note `21 = 3 \times 7`, `14 = 2 \times 7`.
- L2 row `x = 2^{21} = (2^3)^7 = 8^7`. L3 row `y = 3^{14} = (3^2)^7 = 9^7`. L4 row `8^7 < 9^7 \Rightarrow x < y` ✓ (the 7s
  highlight together "same exponent").
- L5 right panel title `x \;\text{vs}\; z`, note `21 = 7 \times 3`, `9 = 3 \times 3`. L6 row `x = 2^{21} = (2^7)^3 = 128^3`.
  L7 row `z = 5^9 = (5^3)^3 = 125^3`. L8 row `125^3 < 128^3 \Rightarrow z < x` ✓, small tag "close!".
- L9 big row `z < x < y`, chip D green: the strong motion beat (shotcraft reveal card), chime at line END.
- L10 chip A grey + tag "bases 2, 3, 5"; chip E grey + tag "exponents 9, 14, 21". L11 chip B grey + red `125^3 < 128^3`.
  L12 chip C grey + red `8^7 < 9^7`.
- Never show 2²¹, 3¹⁴ or 5⁹ as a decimal value anywhere.

**traps** (one trap card at a time, red ✗ for the wrong move, green ✓ for the right one):
- L1 `2^3 \times 2^4 = 2^{12}` ✗ (red, the `12` struck). L2 the 7-tile row of 2-tiles (mini, 56 px tiles) with brace `7`,
  `= 2^7` ✓; then `4^7` ✗ in red beside it, tag "base stays 2".
- L3 `2^3 + 2^4 = 8 + 16 = 24` (ink), pill "no rule for sums". L4 `2^{3+4} = 2^7 = 128` ✗ red, `24 \ne 128`.
- L5 `2^{-3} = -8` ✗ red, `2^{-3} = \dfrac{1}{8}` ✓; then `5^0 = 1` ✓ (no `5^0 = 0` row: only "one" is spoken).

**tips**: L1 row `4 = 2^2,\quad 8 = 2^3`, `9 = 3^2` (prime bases in small circles). L2 row `2^{10} = 1024 \approx 1000`.

**summary** (the screenshot frame, keep it clean): the formula card again (all five rows, compact, ≥ 56 px) with memory hook
chip "count the copies". L1 rows 1–2 highlight, L2 rows 3 and 5 highlight. L3 three mini reminders (these are the answers,
fine here at the end): "Primes: 20¹⁰ / (5⁹·8³) = 10240", "Digits of 4¹²·5²⁰: 22", "Order: z < x < y".
Last line `<SignOff start={at(scene, 3, 0.6)} text="Now go power up!" />`.

## Answer-leak rules
- Hook: `2^5` only from hook L2. Ex1: 10240 only from ex1 L6 (2048 from L6 too). Ex2: no 16 × 10²⁰ / 22 during the pause;
  chip C green only on ex2-solve L5. Ex3: no rewritten forms during the pause; chip D green only on ex3-solve L9.

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, hook `2³ × 2² = 2⁶?` (96 px, the `?` red; check the 560 px column; second hook line
"Count the Copies" if it fits). Figure: the hook's tiles, big — three 2-tiles with a violet brace `3` and two 2-tiles with
an amber brace `2`, NOT joined (no total 5 on the thumbnail). No example answers.

## Meta
`videos/2026-11-19-laws-of-exponents/meta.json` is written (title, description without chapters, tags, `mp4: pending`).
Add the chapter list from `tts.py` to the description, before the MAA footer. No `pinned_comment` (challenges.py writes it).
