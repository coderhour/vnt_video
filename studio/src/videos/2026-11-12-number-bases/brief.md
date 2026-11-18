# Build brief: 2026-11-12-number-bases

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model video: `2026-11-11-mean-sum`. No `question_id`: `meta.json` has `"contest": "AMC 10"`,
`"formula": "amc10-bases"`. Badge (Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` (65 lines, ~1,025 words) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
Line numbers below are 1-based within each scene. Formula: `(d_k \ldots d_1 d_0)_b = d_k b^k + \cdots + d_1 b + d_0`.

**Spoken numerals.** A base-b numeral is always spoken digit by digit with commas ("one, zero, one, one in base two"),
never as a base-ten number. If TTS reads "one, zero, zero" as "one hundred", re-take or add pauses; never change it to
"one hundred". `narration.json` has `"caption_digits": true` plus a `"captions"` map (precedent: `2026-11-12-divisibility-rules`)
so those lines caption as `1011 in base 2`; keep the map in sync if you reword a line. On screen numerals always carry
their base as a violet subscript: `1011_2`, `102_3`, `3752_8` (KaTeX `1011_{\color{#7b61ff}2}`). Only the hook's
`10 + 10 = 100` starts without subscripts (see Figure H).

## Colours (one per quantity, whole video, figure AND KaTeX)
- base **b** and every base subscript / "base 3" chip = violet `C.violet` #7b61ff.
- digits (**d_i**, odometer digits, the digit cards, **x, y, z** in Example 3) = amber `C.amber` #f59f0a.
- place values (1, b, b², 8, 64, 512, the place-value header boxes) = blue `C.blue` #3c83f6.
- the base-ten value / total (11, 2026, N, the click counter) = primary green `C.primary` #0cc281.
- traps red `C.error` #ef4343, correct answers success green.
- KaTeX formula: `({\color{#f59f0a}d_k} \ldots {\color{#f59f0a}d_1}{\color{#f59f0a}d_0})_{\color{#7b61ff}b} = {\color{#f59f0a}d_k}\,{\color{#3c83f6}b^k} + \cdots + {\color{#f59f0a}d_1}\,{\color{#3c83f6}b} + {\color{#f59f0a}d_0}`
  (place-value powers blue as a whole, the base letter in "base b" text violet).

## Place-value chart (component, used in says, check, proof2, ex1, ex3, traps)
A row of N boxes, 160 × 150 px each, 24 px gap. Header strip above each box (blue tint, ≥ 48 px text): the place value.
Digit inside each box (amber, ≥ 96 px). Optional product row under each box (≥ 48 px), and `×b` arrows (violet) between
headers pointing right→left (each place is b times the one to its RIGHT).

## Figure H: the hook (intro, check L3, Thumb)
- **intro L1**, frame 0 (already on screen, no fade-in): `10 + 10 = 100` centred, KaTeX ≥ 150 px, at y ≈ 420. A small grey
  `?` after it. On "TRUE" the `?` flips to a green ✓; on "base two" a violet subscript `_2` drops onto each numeral
  (`10_2 + 10_2 = 100_2`) with a pop. NO "= 2 + 2 = 4" yet (that's check L3).
- **intro L2**: equation shrinks to top-left; title card "Number Bases" (≥ 96 px) + a small 3-wheel odometer icon.

## says, check (chapter "What it says")
- says L1 chart with 3 boxes, headers `100 | 10 | 1`, digits 3 4 5, labels under "hundreds / tens / ones". Number `345`
  (green) above. L2 two `×10` arrows between headers (right→left), one per beat.
- L3 headers morph to `b^3 | b^2 | b | 1` (4 boxes, digits become empty amber slots), arrows become `×b` (violet b); the
  words "ones, b, b squared, b cubed" light the headers right→left as spoken.
- L4 the formula card (≥ 72 px, built term by term right→left: `d_0`, `+ d_1 b`, `+ \cdots`, `+ d_k b^k`, then the left side).
- L5 two pills: `b = 2, 3, 4, \ldots` and `\text{digits: } 0, 1, \ldots, b-1`. Formula stays.
- **check** L1 chart 4 boxes headers `8 | 4 | 2 | 1` (headers appear right→left on "one, two, four and eight"), violet chip
  `base 2`. L2 digits 1 0 1 1 drop in; product row `8, 0, 2, 1` one per spoken term; row `1011_2 = 8 + 0 + 2 + 1 = 11`
  (green 11, at "eleven"). L3 Figure H returns small: rows `10_2 = 2` → `2 + 2 = 4` → `4 = 100_2` ✓ (chart `4 | 2 | 1`
  with 1 0 0 beside it), each at its words.

## Figure O: the odometer (proof1, traps L6, summary, Thumb, short) — THE key visual, build it exactly
Three wheel windows side by side, centred at screen x = 660, 860, 1060, y = 380; each 160 × 200 px, dark rounded frame,
digit amber 130 px. A digit change is a vertical roll (old digit slides up and out, new one slides in from below,
~10 frames). Leading zeros grey until that wheel first becomes non-zero. Next to the odometer, right, a green
`clicks: n` counter (≥ 60 px) at x ≈ 1400. Under each wheel (y ≈ 540) a label slot (blue text, ≥ 48 px), empty at first.
Violet chip `base 3` above. A small strip at left "each wheel: 0 1 2".
- **proof1 L1** odometer at `0 0 0`, clicks 0; chip and strip appear.
- L2 ones wheel rolls 0→1→2 on "zero, one, two" (clicks 1, 2… with each: click on "one" = 1, "two" = 2); on "One more
  click" the ones wheel rolls 2→0 AND the middle wheel 0→1 at the same frame, with an amber curved carry arrow from the
  ones wheel to the middle wheel; clicks 3. `SFX.click` per roll (quiet).
- L3 label under the reading `10_3 = 3` (pops on "is three"). Then 11, 12, 20, 21, 22 roll in on each spoken pair (clicks
  4, 5, 6, 7, 8). The 12→20 roll also shows the carry arrow.
- L4 on "That's eight": clicks 8 pulses. On "BOTH wheels roll over": ones 2→0 and middle 2→0 and left 0→1 in one frame,
  two carry arrows, strong motion beat (whole odometer bumps 1.08×, soft chime): `100_3`, clicks 9 on "nine".
- L5 label under middle wheel `threes` + blue `3` header; violet `×3` arrow ones→middle (right→left).
- L6 label under left wheel `nines = 3^2` + header `9`; second `×3` arrow; ones wheel label `ones` + header `1`.
- L7 chip `first 3-digit number: 100_3 = 9 = 3^2`. Then a tiny generalisation strip: `10_3 = 3`, `100_3 = 3^2`.
- L8 relabel: chip `base b`, strip "each wheel: 0 1 … b−1", headers become `b^2 | b | 1`; the formula card glows small
  top-right. Hold 0.5 s.

**proof2** (bundling, left half; place chart right half):
- L1 eleven neutral dots (44 px, 2 px slate outline) in a row at y = 380, x = 200 + 80·i (i = 0..10), counter `11` green.
  On "Bundle them in threes": dots 1–3, 4–6, 7–9 slide together into three clusters (triangle of 3), each gets a blue
  rounded outline; dots 10–11 stay loose. Chip `3 bundles, 2 left`.
- L2 the three bundles slide together and get one bigger outline (darker blue): label `9`. Chips `1 big bundle`,
  `0 bundles`, `2 dots`.
- L3 chart `9 | 3 | 1` (headers blue) on the right; digits drop in as the big bundle → `1`, (nothing) → `0`, the dots → `2`;
  row `102_3 = 9 + 0 + 2 = 11` (green 11 at "eleven").
- L4 tie-back card "It's just bundling, b at a time." Hold 1.5 s.

## Example 1 (ex1, ex1-solve): 2026 into base 8
- ex1 L1 card "Write 2026 in base 8. Sum of its digits?" (2026 green, 8 violet). No choices.
- ex1-solve L1 pill "into base 8 → bundle in 8s". Division ladder on the left, one row per division, x ≈ 200, rows 90 px apart:
  - L2 row `2026 \div 8 = 253 \ \text{r}\ 2` (253 at "two hundred fifty-three", r 2 at "remainder two").
  - L3 rows `253 \div 8 = 31 \ \text{r}\ 5`, then `31 \div 8 = 3 \ \text{r}\ 7`, each part at its word.
  - L4 `3 < 8` chip → stop; the final 3 joins the remainder column; an upward arrow along the remainder column (2, 5, 7, 3
    from top to bottom) and the digits fly into a 4-box chart in order 3 7 5 2: answer `3752_8` (pops on "three, seven, five, two").
    Do NOT show 3752 before L4.
  - L5 chart headers appear right→left, built with violet `×8` arrows: `1`, `8`, `64 = 8^2`, `512 = 8^3` (each at its word;
    the `8^k` tag shows for one beat, then the header keeps the number).
  - L6 product row `1536, 448, 40, 2` under the boxes, one per term; row `1536 + 448 + 40 + 2 = 2026` ✓ (green, at "two thousand twenty-six").
  - L7 row `3 + 7 + 5 + 2 = 17` — answer reveal, chip 17 green, chime at END of line. Do NOT show 17 earlier.

## Example 2 (ex2, try2, ex2-solve): same digit count in base 4 and 5 (pinned comment)
- ex2 L1 card "Positive whole numbers less than 100". L2 "Same number of digits in base 4 and in base 5. How many?" (4, 5 violet).
  L3 choice chips A–E: 46, 50, 53, 56, 63.
- try2: pause card only (`<Countdown seconds={5}>`); the question card + chips stay; NO number line, no powers.
- **Figure B** (ex2-solve): a number line n = 1..99, linear, 14 px per unit, n = 1 at x = 230, n = 99 at x = 1602, at y = 600.
  Two band bars above it, 50 px tall: base-4 bar at y = 380 (label "base 4" violet at left), base-5 bar at y = 480 ("base 5").
  Each bar is split at its powers into segments shaded light→dark by digit count, with the digit count (1, 2, 3, 4) inside
  each segment (≥ 40 px; skip text in segments narrower than 40 px and put it in a callout). Base-4 cut labels ABOVE the
  base-4 bar, base-5 cut labels BELOW the base-5 bar (4 and 5 are only 14 px apart).
  - L1 pill "new digit at each power" (Figure O mini, `100_3` icon).
  - L2 base-4 cuts appear at 4, 16, 64, labelled `4 = 10_4`, `16 = 100_4`, `64 = 1000_4` (each at its word); then base-5 cuts
    `5 = 10_5`, `25 = 100_5`; a ghost tick `125 = 1000_5` beyond the right end with "past 99" (grey).
  - L3 green overlap band 1–3 highlighted across both bars; chip `1–3: 3` (callout below, leader line).
  - L4 band 5–15 green; row `15 - 5 + 1 = 11` (11 at "eleven"). L5 band 25–63 green; row `63 - 25 + 1 = 39`.
    The mismatch stretches (4, 16–24, 64–99) are hatched grey.
  - L6 row `3 + 11 + 39 = 53` — answer reveal, chip 53 green, chime at END of line. Do NOT show 53 earlier.
  - L7 chip 50 grey + tag `11 + 39` "no 1-digit"; chip 46 grey + tag `99 - 53`.
  - L8 chip 56 grey + tag `4 + 12 + 40`; on the line, red ghost bands 1–4, 5–16, 25–64 (each one wider).
  - L9 chip 63 grey + tag "1 to 63, all of them".

## Example 3 (ex3, try3, ex3-solve): reversed digits (no choices)
- ex3 L1 digit cards (amber, 120 px squares) `[x][y][z]` with violet `_6`, label `N =` (green). L2 second row `[z][y][x]_{11}`
  with arrows showing the reversal; "N = ?". try3: pause card, cards only.
- ex3-solve: cards on the left; headers appear over them on L2 (`36 | 6 | 1` over the base-6 row, `121 | 11 | 1` over the
  base-11 row), the big ones first as `6^2 = 36` and `11^2 = 121` for one beat. Rows on the right, one per line:
  - L2 `N = 36x + 6y + z` (at "plus z") and `N = 121z + 11y + x` (at "plus x").
  - L3 `36x + 6y + z = 121z + 11y + x` at "Set them equal", then `35x = 120z + 5y` at "thirty-five x" (the three subtractions
    `36x - x`, `121z - z`, `11y - 6y` flash as small tags just before).
  - L4 `7x = 24z + y` at "seven x equals". L5 pill "base-6 digits ≤ 5" at "at most five", row `7x \le 35` at "thirty-five".
  - L6 pill "z leads → z ≠ 0" at "isn't zero"; row `7x = 24z + y \ge 24z` (y is a digit, so ≥ 0) with red check row
    `z = 2: 24 \cdot 2 = 48 > 35` ✗ at "too big"; row `z = 1` at "z is one" (z card fills 1).
  - L7 row `7x = 24 + y` at "twenty-four plus y", a mini number strip 24 25 26 27 28 29 at "twenty-nine", 28 circled green
    (multiple of 7) at "twenty-eight".
  - L8 rows `x = 28 \div 7 = 4` at "x is four", `y = 28 - 24 = 4` at "y is four"; cards fill 4, 4, 1 → `441_6` at "four, four, one".
  - L9 products under the base-6 headers `144, 24, 1`; row `144 + 24 + 1 = 169` — answer reveal, strong motion beat (N chip
    pops, cards glow), chime at END of line. Do NOT show 169 (or 441, 144) before L8–L9.
  - L10 base-11 row fills `1 4 4`, products `121, 44, 4`, row `121 + 44 + 4 = 169` ✓.

## Traps (chapter "Common traps")
- L1 red card `25_5` with the 5 struck; strip "base-5 digits: 0 1 2 3 4". L2 green row `5 = 10_5` ✓.
- L3 chart 1 0 1 1 with WRONG red headers `16 | 8 | 4 | 2`, row `16 + 0 + 4 + 2 = 22` ✗. L4 headers fix to `8 | 4 | 2 | 1`
  (the `1` header labelled `b^0 = 1`), `= 11` ✓.
- L5 eleven dots → `102_3` ✓ beside red `12_3 = 1 \cdot 3 + 2 = 5` ✗. L6 mini Figure O reading 1 0 2 with the middle wheel glowing at 0.

## Summary (screenshot frame)
Card: formula big (≥ 72 px), the rules pill (`digits 0 … b−1`), Figure O small reading `100_3` with headers `9 | 3 | 1`.
L2 three mini reminders: "Into base 8: bundle", "Digit counts: powers", "Reversed digits: digit rule".
Last line = `<SignOff start={at(scene, 2, 0.6)} text="Keep rolling those odometers!" />` (0-based: line 3).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `10 + 10 = 100?` / `In Base 2!` (96 px; check the 560 px column),
figure: Figure O big reading `1 0 0` with a carry arrow. No example answers (no 17, 53, 169, 3752, 441).

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number)
- **hook** (~3 s): "AMC ten formula! How can ten plus ten equal one hundred?" Frame 0 = `10 + 10 = 100` (96 px+, y ≈ 385)
  above Figure O (3 wheels, ≈ 200 px windows) reading `0 0 0`. No fade-in.
- **proof** (15–18 s): a BASE-2 odometer (strip "each wheel: 0 1"): clicks 0, 1, then `10` (carry), `11`, `100` (double carry,
  strong beat), counter `clicks` beside it. Lines like "In base two, each wheel only has zero and one." / "One, zero is two
  clicks. One, zero, zero is four clicks." / "Two plus two is four. So ten plus ten IS one hundred, in base two!" / "Each
  wheel counts double the one before: one, two, four, eight." (headers `8 | 4 | 2 | 1` appear). Something changes every 2–3 s.
- **use** (~8 s) = Example 1: `2026 → base 8`, ladder rows flash fast (r 2, r 5, r 7, 3), digits fly up into `3752_8`, row
  `3 + 7 + 5 + 2 = 17`; answer chip `17` pops on "seventeen" (riser 31 frames before, chime at line end).
- **reveal** (~5 s): "Save this for the AMC 10! Which formula should I do next? Tell me below!" with `<CtaPill start={at(scene, 0)} />`;
  last frame returns to frame 0's figure (equation + odometer `0 0 0`, same place) for a clean loop.
Every number in the short is checked in verify.py (base-2 odometer block, Example 1). No 53 or 169 anywhere in the short.

## Meta
`videos/2026-11-12-number-bases/meta.json` is written; insert the chapter list from `tts.py` into the description
after the third paragraph line (before the MAA footer), as the guide videos do. Poster: from `Thumb`.
Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-number-bases <sec>` (step 7).
