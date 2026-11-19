# Build brief: 2026-11-19-repeating-decimals

AMC 8 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). App-first video (`"mp4": "pending"` in meta.json). Model videos for the code: `2026-11-12-geometric-series`
(its proof1 "row minus shifted row" is the closest cousin of this proof) and `2026-11-12-divisor-count`.
No `question_id`: `meta.json` has `"contest": "AMC 8"`, `"formula": "amc8-repeating-decimals"`. Badge: `AMC 8 Core Formula`.
`narration.json` (67 lines) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
The challenge scenes (`last-answer`, `challenge`) are NOT in narration.json yet: `challenges.py` adds them later, just before
`summary`. Leave room for them (the scene map must render `CHALLENGE_SCENES` from `lib/Challenge.tsx` when they appear).
Line numbers below are 1-based within each scene. All maths ≥ 48 px; the main formula cards ≥ 72 px.

## Captions
Most lines speak decimals in words. Add a `"captions"` map in narration.json (line text → caption) so every caption shows the
maths form, e.g. "Zero point two seven repeating is twenty-seven over ninety-nine." → "0.27 repeating is 27/99." Write
repeating decimals in captions as `0.27 repeating` / `0.2727…` (plain text, no bar), fractions as `27/99`, `3/8`. Do NOT
turn on `caption_digits` blindly: it would print "zero point two seven" as "0 point 2 7". Keep each caption ≤ 2 lines.

## Colours (one per role, whole video, tapes AND KaTeX)
- the number **x** (and the labels `x`, `10x`, `100x`, `1000x`) = violet `C.violet` #7b61ff.
- the **repeating block** digits (27, 4, 18, 45-block, 9) and the block in a formula = blue `C.blue` #3c83f6.
- the **nines** in a denominator (9, 99, 999, 990's "99") and the "×100 / ×10 / ×1000" shift tags = amber `C.amber` #f59f0a.
- the **non-repeating start** (Ex2's `3`, trap 1's `4`) = pink #db2777 (local token `PRE`).
- **twos and fives** (stopping-decimal rule) = primary green `C.primary` #0cc281; any other prime (3, 11) = slate #475569.
- Example 3 letters: **a** = orange #ea580c, **b** = teal #0891b2 (local tokens; never reuse for anything else).
- Traps / wrong choices red `C.red`; correct answers success green `C.green`.
- Bar notation is KaTeX `\overline{27}`; the bar sits over the block ONLY (in `0.3\overline{18}` the 3 has no bar).

## Figure T: the digit tape (says, check-less, proof, proof-nines, ex1 check, ex2-solve, traps T1, Thumb)
This is the proof visual. Build it as one reusable component `Tape` in this video's folder.
- One row = a label (left, right-aligned at x = 330, KaTeX 64 px violet, e.g. `100x =`), then cells.
- The decimal point has a FIXED column: its slot is 28 px wide with left edge at x = 760 (a 14 px ink dot, baseline).
- Digit cells are 76 × 96 px, digits 72 px Nunito bold. Digit j after the point (j = 1, 2, …) has left edge
  x = 788 + 76·(j − 1). Integer digit k places left of the point (k = 1, 2, 3) has left edge x = 760 − 76·k.
- Show 12 digits after the point (ends at x = 1700), then an ellipsis `…` (64 px) at x = 1715. The tape is infinite:
  when a row shifts left, new digits slide in from the right edge so there are always 12 after the point.
- Repeating blocks get a soft panel behind their cells, alternating `rgba(60,131,246,0.16)` / `rgba(60,131,246,0.07)` per
  block, so each block is visible as a unit. Non-repeating digits (pink) get no panel.
- Rows: upper row y = 280, lower row y = 420 (top of the cells). Subtraction rule line y = 540 (x 380–1760, 4 px ink).
  Equation rows below start at y = 580, left x = 380, one row per 90 px; nothing below y = 860.
- Shifting = a pure horizontal translation of all digit cells by 76 px per place (≈ 35 frames for the whole shift,
  ease in-out); the point and the label never move. Never fade digits in at their new place: they must visibly travel.

## Scenes

### intro (chapter "The formula") — visual from frame 0
- Frame 0: top centre (y ≈ 200) `0.9999999999\ldots` in 120 px ink (digit 9s in blue). Below, a number line y = 560 from
  x = 260 (label `0.9`) to x = 1660 (label `1`, ≥ 56 px), ticks at both ends.
- L1 (on "tiny bit less"): unlabelled dots march toward 1 at x = 260 (0.9), 1520 (0.99), 1646 (0.999), 1659 (x = 260 +
  14000·(v − 0.9); no number labels, the voice doesn't say them); a zoom-in lens on the last dot and the `1` tick shows a
  red bracket between them with a red `gap?` tag.
- L2: on "NO" the bracket shrinks to nothing and the `gap?` tag pops off; on "EXACTLY one" the big number becomes
  `0.\overline{9} = 1` (green `= 1`, 120 px), the strong motion beat + chime at the END of the line.

### hello
- L1 the title card "Repeating Decimals" (≥ 96 px) slides in; the `0.\overline{9} = 1` shrinks to the top-right corner.
- L2 subtitle `0.\overline{27} \;\to\; \dfrac{?}{?}` (≥ 72 px) under the title.

### says (chapter "What it says")
- L1 a tape row (single row, y = 300, label `x =` hidden) builds digit by digit: `0 . 2 7 2 7 2 7 …` (6 frames per cell),
  block panels alternate; then on "with a bar" the chip `0.\overline{27}` (96 px) appears at right/below (y ≈ 470), the bar
  drawn left→right over 27 only.
- L2 the rule card (≥ 96 px, centre, y ≈ 600): `0.\overline{\text{block}} = \dfrac{\text{block}}{99\ldots9}` (block blue,
  nines amber) with an amber brace under the nines: "one 9 per digit" (48 px).
- L3 the tape fades; row `0.\overline{27} = \dfrac{27}{99} = \dfrac{3}{11}` (≥ 72 px) with a small muted `÷9` tag on the
  second `=`. 3/11 appears on "three over eleven".
- L4 row `0.\overline{4} = \dfrac{4}{9}` under it (1 nine, amber).
- L5 condition pill "block starts right after the point" (green outline) next to a ✓ beside `0.\overline{27}`; then a second
  small chip `0.3\overline{18}` (3 pink, 18 blue) with an amber tag "late start: one more step" (no value, no fraction).

### check
- Long division on the right: `3 \div 11`. L1 row `30 \div 11 = 2\ \text{r}\ 8` and the quotient `0.2` starts building.
  L2 row `80 \div 11 = 7\ \text{r}\ 3`, quotient `0.27`; an amber arrow curls from the remainder `3` back to the starting `3`
  ("back to three"), then the quotient continues `0.2727\ldots` and the bar chip `= 0.\overline{27}` ✓ green.

### stops
- L1 row `0.375 = \dfrac{375}{1000} = \dfrac{3}{8}` (muted `÷125` tag).
- L2 card (≥ 64 px): "In lowest terms: stops ⟺ bottom has only prime factors 2 and 5" (2 and 5 green).
- L3 two chips side by side: left `8 = 2 \times 2 \times 2 = 2^3` (2s green) + green tag "stops"; right `11` slate
  "a different prime" + `\dfrac{3}{11} = 0.\overline{27}` + slate tag "never stops".

### proof (chapter "Why it's true") — build exactly
- L1 lower row (y = 420) label `x =`, tape `0 . 2 7 2 7 2 7 2 7 2 7 2 7 …` builds left→right (4 frames per cell).
- L2 a copy of the lower row rises to the upper row (y = 280, ~20 frames), label morphs to `100x =`, an amber `×100` tag
  flashes at its left. Then the copy's digits slide LEFT by 2 places (152 px, ~35 frames): its first `2 7` move to the
  integer slots (k = 2, 1), so it reads `27.272727…`; new `2 7` cells slide in at the right. The lower row stays put.
- L3 the two `27` integer cells stay plain. For columns j = 1…12, both rows' cells in column j pulse with the same blue tint,
  left→right, ~5 frames apart, plus thin dashed vertical guides through each column; both ellipses glow together on "forever".
- L4 a minus sign (64 px) appears at x = 350, y = 360 between the rows, and the rule line draws at y = 540. On "the tails
  cancel", each column pair strikes through (red stroke) and fades, one column at a time left→right (~4 frames apart), then
  both ellipses fade. Left over: only the upper row's `27` (blue, glowing). Equation row 1 (y = 580):
  `100x - x = 27`.
- L5 equation rows: `99x = 27` (99 amber), then `x = \dfrac{27}{99}` (≥ 72 px, boxed green) on "twenty-seven over ninety-nine".
- L6 chip (amber) `100 - 1 = 99`, then a second chip `1000 - 1 = 999` with a small example `0.\overline{123} = \dfrac{123}{999}`.

### proof-nines
- Clear. Same tape layout with 9s: L1 lower row `x = 0.999999…` builds fast (2 frames per cell), copy rises to the upper row,
  label `10x =`, amber `×10`, slides LEFT by ONE place (76 px): `9.999999…`.
- L2 column pairs cancel as in proof L4 (faster); left over the upper `9`. Rows `10x - x = 9`, `9x = 9`, `x = 1` (green, big);
  then the intro's number line returns small at the bottom (y ≈ 760) with the dot landing ON the `1` tick, no gap. Chime at
  line end.

### proof-stops
- L1 rows `0.375 = \dfrac{375}{1000}`, `0.25 = \dfrac{25}{100}`, then `\dfrac{\text{whole number}}{10,\ 100,\ 1000,\ \ldots}`.
- L2 `10 = 2 \times 5`, `1000 = 2^3 \times 5^3` (2s and 5s green); a note "reducing only cancels factors: 2s and 5s left".
- L3 `8 \times 125 = 1000`, then `\dfrac{3}{8} = \dfrac{3 \times 125}{8 \times 125} = \dfrac{375}{1000}`.
- L4 tie-back: the proof's two-row tape returns small (scale 0.5) on the left, replaying the tail cancel in ~30 frames;
  right, the rule card again. Hold 1.5 s.

### ex1 (chapter "Example 1: add two repeats") — no answer choices
- L1 question card (top, y 110–230): "What is `0.\overline{12} + 0.\overline{21}` as a fraction?" (KaTeX ≥ 56 px).
- L2 two green ✓ tags under the card: "2-digit blocks", "start right after the point".
- L3 rows `0.\overline{12} = \dfrac{12}{99}`, `0.\overline{21} = \dfrac{21}{99}` (blocks blue, 99 amber).
- L4 row `\dfrac{12}{99} + \dfrac{21}{99} = \dfrac{33}{99}`; then `= \dfrac{1}{3}` (muted `÷33` tag), answer chip
  `\tfrac13`-style using `\dfrac{1}{3}` ≥ 56 px green on "one over three" (chime at the end of the line).
- L5 column addition with two short tapes on the right (cells 60 px): `0.121212…` over `0.212121…`, rule, `0.333333…`;
  the six columns add one by one (each sum 3). Then `= 0.\overline{3}` ✓.

### ex2 (chapter "Example 2: a late start")
- L1 question card (top): "Which fraction equals `0.3\overline{18}` = 0.31818…, where 18 repeats forever?" Below it a tape
  row (y = 330): `0 . 3 1 8 1 8 1 8 1 8 1 8 …` with the 3 pink (no panel) and the 18 blocks blue panels.
- L2 the 3 cell gets a pink ring + tag "once"; the 18 panels pulse + tag "repeats".
- L3 choices A, B, C appear as read (row at y ≈ 640, each `\dfrac{}{}` ≥ 52 px): A `\dfrac{3}{11}`, B `\dfrac{7}{22}`,
  C `\dfrac{106}{333}`. L4 D `\dfrac{53}{165}`, E `\dfrac{35}{99}`. All five stay visible.
### try2 (pause): question + choices stay visible; `<Countdown seconds={5}>`; nothing else changes.

### ex2-solve
- Question shrinks to a top strip (y 90–160): `0.3\overline{18} = ?`; choices hidden until L4.
- L1 tape on the lower row (y = 420): `x = 0.3181818…`; amber `×10`, digits slide LEFT one place → `3.181818…`, label `10x =`.
- L2 a copy rises to the upper row, label `1000x =`, slides LEFT two more places → `318.1818…` (three places from x in all;
  no extra ×100 tag, the voice doesn't say it). The `1 8` panels of both rows now line up column for column after the point; pulse them.
- L3 the tails cancel column by column (as proof L4). Left over: upper `318`, lower `3` (pink). Rows:
  `1000x - 10x = 318 - 3`, `990x = 315`.
- L4 `x = \dfrac{315}{990} = \dfrac{7}{22}` (muted `÷45` tag); the choice row returns, B lights green with the answer chip on
  "B!" (chime at the end of the line).
- L5 D lights red: `318 - 3` with the `- 3` struck → `\dfrac{318}{990} = \dfrac{53}{165}` (÷6).
- L6 C lights red: `0.\overline{318}` (bar over all three, the 3 inside the bar) `= \dfrac{318}{999} = \dfrac{106}{333}` (÷3).
- L7 A red: `\dfrac{3}{11} = 0.2727\ldots < 0.318\ldots` "too small"; E red: `\dfrac{35}{99} = 0.3535\ldots > 0.318\ldots`
  "too big". Optional: a mini number line with 0.2727, 0.318, 0.3535 in order.

### ex3 (chapter "Example 3: digits a and b") — the payoff
- L1 question card: "Digits `a` and `b` satisfy `0.\overline{ab} + 0.\overline{ba} = 0.\overline{7}`." (a orange, b teal;
  `ab` here is the two-digit block, not a times b.)
- L2 "How many ordered pairs (a, b) are possible? (Digits may be 0.)" and the choices row: A 4, B 6, C 7, D 8, E 16.
### try3 (pause): question + choices visible; countdown 5.

### ex3-solve
- L1 rows `0.\overline{ab} = \dfrac{10a + b}{99}`, `0.\overline{ba} = \dfrac{10b + a}{99}`; beside them a place-value mini
  figure: two boxes "tens | ones" holding `a | b` → `10a + b`, then `b | a` → `10b + a`.
- L2 `\dfrac{(10a + b) + (10b + a)}{99} = \dfrac{11a + 11b}{99} = \dfrac{11(a + b)}{99}`. Put each `=` step on its own row if it
  passes x ≈ 1880.
- L3 `\dfrac{11}{99} = \dfrac{1}{9}`, then the sum `= \dfrac{a + b}{9}`.
- L4 `0.\overline{7} = \dfrac{7}{9}` → boxed `a + b = 7`.
- L5 a pair table builds one pair at a time with a counter: (0, 7), (1, 6), (2, 5), (3, 4), (4, 3), (5, 2), (6, 1), (7, 0)
  (two columns of 4, ≥ 52 px). On "eight pairs. D!": the strong beat (answer chip `8` → D green, confetti, chime at line end).
- L6 check row: `\dfrac{07}{99} + \dfrac{70}{99} = \dfrac{77}{99} = \dfrac{7}{9}` ✓ (pair (0, 7) highlighted in the table).
- L7 choice A red: a bracket joins (3, 4) and (4, 3) "same pair?" → `4`; choice B red: (0, 7) and (7, 0) struck → `6`.
- L8 choice C red: only (0, 7) struck → `7`; choice E red: each pair shows a faint ghost twin "×2" → `16`.

### traps (chapter "Common traps") — trap cards, wrong red, right green
- L1 T1: tape `0.454545…` (45 blocks blue) with `0.\overline{45} = \dfrac{45}{99} = \dfrac{5}{11}`.
- L2 second tape below `0.455555…` (4 pink, 5 blocks blue) with `0.4\overline{5}`; rows
  `100x - 10x = 45.5\ldots - 4.5\ldots = 45 - 4`, `90x = 41`, `x = \dfrac{41}{90}`; a big `≠` between the two results.
- L3 T2: red `\dfrac{27}{100} = 0.27` "stops" vs green `\dfrac{27}{99} = 0.\overline{27}`.
- L4 T3: `\dfrac{3}{12}`, `12 = 2 \times 2 \times 3` (3 slate) and a red "forever?".
- L5 `\dfrac{3}{12} = \dfrac{1}{4} = 0.25` green "stops", `4 = 2 \times 2`; tag "reduce first".
- L6 T4: `2.\overline{9} = 3`; number line 2…7 (x 300–1620), open circles at 3 and 6, filled green dots at 4 and 5.

### tips (chapter "Pro tips")
- Three chips appear as said: `\dfrac{1}{9} = 0.\overline{1}`, `\dfrac{1}{11} = 0.\overline{09}` (L1), `\dfrac{1}{7} = 0.\overline{142857}` (L2).

### summary (chapter "Summary") — the screenshot frame, keep it clean
- Card: `0.\overline{\text{block}} = \dfrac{\text{block}}{99\ldots9}` (≥ 72 px) + "block starts right after the point" (L1);
  "Late start: shift one block, subtract, the tail cancels" with the mini tape icon (L2);
  "Lowest terms: stops ⟺ bottom = 2s and 5s only" (L3).
- L4 three one-line reminders: `0.\overline{12} + 0.\overline{21} = \dfrac{1}{3}`, `0.3\overline{18} = \dfrac{7}{22}`,
  `a + b = 7 \Rightarrow 8` pairs.
- L5 `<SignOff start={at(scene, 4, 0.1)} text="Line up those tails!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip `AMC 8 Formula`, hook `0.999… = 1?` (96 px), figure: the proof tape big (two rows `10x = 9.999…` over `x = 0.999…`
with the matching tail columns tinted). No example answers.

## Checks before the full render
- No example answer on screen before its reveal line (7/22, 8, 1/3). The ex2 tape shows only the question's decimal.
- Every number spoken is on screen on its line (e.g. ex2-solve L4 says "forty-five": show `÷45`).
- KaTeX strings in JS need doubled backslashes.
