# Build brief: 2026-12-15-two-floor-rules

AMC 10-style explainer (app-first), question `amc_practice_amc10_mock_test_template:c2-066` (difficulty 5). Answer **6**
(choice D, index 3). Variant (x⌊y⌋ = 18, y⌊x⌋ = 12) answer **3**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with `captions` overrides for every line holding a fraction or a negative
(show those exactly: `9/7`, `−36`, …). Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin (same topic only, not the same problem): `2026-11-30-root-hop-squares` (floor of square roots) and the Core
Formula `2026-11-12-floor-function` (its x⌊x⌋ = 70 example). Keep visuals different: no number-line robot hops, no
"x = ⌊x⌋ + {x}" bar.

**No figure.** The bank has no SVG. Visuals = the two equation cards, a small number line for rounding down, two test
tables (positive by m, negative by n) and squeeze inequality rows. Nothing is a length or area, so no off-scale concern;
the asked-scene number line may be to scale (it only shows 7/2 and −7/2 between whole numbers).

Bank prompt (verbatim on the question card): "How many ordered pairs of real numbers \((x,y)\) satisfy
\(x\lfloor y\rfloor=36\) and \(y\lfloor x\rfloor=28\)? (Here \(\lfloor t\rfloor\) is the greatest integer not larger than \(t\).)"
Choices (in this order): A 2, B 4, C 5, D 6, E 8.

Hook pattern: **guess-first** (asks for a NUMBER guess). "Evangeline found one pair that fits both. Your guess: how many
pairs in all?" No size claim, no method, rules out no choice (every choice is ≥ 2). Evangeline is a hook character only:
show a small name tag "Evangeline: 1 pair found ✓" next to the two equations; never show WHICH pair she found.

## Global rules
- Full question card AND the 5-choice row on screen by ~8 s (both appear at the start of `question`; L4–L5 only
  highlight the chips as they're read).
- Never show 6, a ✓ on the 6 chip, "2 + 4", or a "6 pairs" count before sol2-neg L6 ("Six!"). The sol1 tables may show
  ✓/✗ per row but NO running total.
- Never show the variant's answer 3, "1 positive" or "2 negative" before variant-answer; the variant and try2 cards show
  only the two variant equations (no choices).
- Pre-pause scenes (intro, question, asked, try1) show no m, n, no table rows, no solution pair.
- Shown == said: numbers listed per line are exactly the new numbers for that line. Every spoken result stays on screen
  ≥ 2 s (rows accumulate in the tables; don't replace them line by line).
- Floor brackets ⌊ ⌋ in KaTeX (`\lfloor y\rfloor`), ≥ 56 px. Fractions with `\dfrac` or `9/7` text, never `\tfrac`.
  Minus sign `−` (U+2212) in captions and chips.
- One equation per row; never chain false equations. Write `x = 36/n` and `y = 28/m` as separate rows.
- Variables: x, y in dark text; m = ⌊x⌋ in primary `#0cc281`; n = ⌊y⌋ in secondary `#7b61ff`; sizes p, q (sol2-neg) in the
  same colors as m, n but with a "size" tag. Never use letters a/b for anything (collision with choice letters).
- Answer reveals (sol2-neg L6 "Six!", variant-answer L4 "Three!"): their own short lines; chime at line end; strong motion
  beat. Trap cards in error red `#ef4343`; ✓ / correct count in success `#21c45d`.
- Reveal lines are short: hold the 6 chip ✓ at least 2 s (scene hold 0.8 covers the following "When…" line too).

## TTS notes
- "m" and "n" are read as letters; if `--check` hears "em"/"and" confusions, reword to "the floor m" minimally and list it.
- "m n" / "p q" mean products (captions show `mn`, `pq`). If TTS runs "m n plus n" together, add a comma, list the change.
- "minus seven halves" etc. must be read as negatives; no decimals anywhere.
- The ellipsis lead-ins ("…the number of ordered pairs is…") are separate lines from "Six!" / "Three!" on purpose.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: two big equation cards stacked center-left: `x⌊y⌋ = 36` and `y⌊x⌋ = 28` (≥ 96 px). Right side: a "Guess?"
bubble with a blinking "?" and the tag "Evangeline: 1 pair found ✓". Numbers: 36, 28, 1. No choices yet (they come in at
`question` start, well before 8 s).

### question, 5 lines
L1 ("Hi, I'm Vantee."): equations shrink to the top; full prompt card (verbatim) + choice row (A 2, B 4, C 5, D 6, E 8)
appear together.
- L2: highlight "ordered pairs of real numbers (x, y)".
- L3: highlight `x⌊y⌋ = 36`, then `y⌊x⌋ = 28`. Numbers: 36, 28.
- L4: chips A 2, B 4, C 5 pulse as read. L5: D 6, E 8. (No chip ever gets a ✓ here.)

### asked, 2 lines
A horizontal number line −5 … 5 (ticks at integers), center stage.
- L1: card "⌊t⌋ = round down to a whole number". A dot at 7/2 (between 3 and 4) drops left to 3 with an arrow; row
  `⌊7/2⌋ = 3`. Numbers: 7/2, 3.
- L2: dot at −7/2 (between −4 and −3) drops LEFT to −4 (arrow points left, away from zero, red pulse on "−3 ✗" ghost that
  fades — not stated, so don't label −3; just let the arrow pass by it). Row `⌊−7/2⌋ = −4`. Numbers: −7/2, −4.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`: prompt card + choice row still visible, calm.

### sol1-names (chapter "Solution 1: name the floors and test"), 3 lines
- L1: under the equations, two name tags: `m = ⌊x⌋` (green), `n = ⌊y⌋` (purple). In the equations, ⌊y⌋ morphs into n and
  ⌊x⌋ into m: `x·n = 36`, `y·m = 28`. No numbers new.
- L2: tags `m ≠ 0`, `n ≠ 0` (0 struck); then rows `x = 36/n` and `y = 28/m` (two rows). Numbers: 0, 36, 28.
- L3: sign strip: four boxes x, m, y, n. First all "+" (green), then flip all to "−" (red). Caption-level text "no mixed
  signs" small under it. No numbers.

### sol1-pos, 4 lines
Table "Positive: test m" with columns m | y = 28/m | n = ⌊y⌋ | x = 36/n | ⌊x⌋ | ✓/✗. One row per line, filled
left to right as spoken; rows stay.
- L1: `1 | 28 | 28 | 9/7 | 1 | ✓`. Numbers: 1, 28, 9/7.
- L2: `2 | 14 | 14 | 18/7 | 2 | ✓`. Numbers: 2, 14, 18/7.
- L3: `3 | 28/3 | 9 | 4 | 4 | ✗` (⌊x⌋ cell red, "≠ 3"). Numbers: 3, 28/3, 9, 4.
- L4: `4 | 7 | 7 | 36/7 | 5 | ✗`. Numbers: 4, 7, 36/7, 5.
Do NOT write "2 pairs" anywhere (only the two ✓ marks).

### sol1-neg, 7 lines
Positive table shrinks to the left (scale ~0.6); new table on the right "Negative: test n" with columns
n | x = 36/n | m = ⌊x⌋ | y = 28/m | ⌊y⌋ | ✓/✗.
- L1: row starts `−1 | −36 | −36 |`. Numbers: −1, −36.
- L2: `… | −7/9 | −1 | ✓`; small inline note `28/(−36) = −7/9`. Numbers: 28, −36, −7/9, −1.
- L3: `−2 | −18 | −18 | −14/9 | −2 | ✓`. Numbers: −2, −18, −14/9.
- L4: `−3 | −12 | −12 | −7/3 | −3 | ✓`. Numbers: −3, −12, −7/3.
- L5: `−4 | −9 | −9 | −28/9 | −4 | ✓`. Numbers: −4, −9, −28/9.
- L6: `−5 | −36/5 | −8 | −7/2 |` (m cell highlights: −36/5 rounds down to −8). Numbers: −5, −36/5, −8, −7/2.
- L7: `… | −4 | ✗` (red, "≠ −5"); then a faint "−6, −7, … ?" row with a question mark. Numbers: −4, −5.
No running total.

### sol2-pos (chapter "Solution 2: the squeeze"), 4 lines
Inequality rows, left aligned, center stage; a "+" badge top-left.
- L1: card "⌊t⌋ ≤ t": `m ≤ x`, `n ≤ y`. No numbers.
- L2: rows `mn ≤ xn = 36` and `mn ≤ ym = 28` (two rows; 28 circled as the tighter one). Numbers: 36, 28.
- L3: row `x < m + 1`, then `36 = xn < (m + 1)n = mn + n` (one row), then `mn + n ≤ 28 + n`. Numbers: 1, 36, 28.
- L4: row `n > 8` (green); then row `mn ≤ 28` and the pill "m = 1, 2 or 3" with a tick linking back to the positive
  table rows 1–3 ("tested"). Numbers: 8, 28, 1, 2, 3.

### sol2-neg, 7 lines
A "−" badge; tag "p = size of m, q = size of n".
- L1: a tiny number line: −7/9 drops left to −1, labelled "bigger in size" (re-use asked visual style, no new numbers).
  Tag `p = |m|`, `q = |n|`. No numbers.
- L2: row `36 = |x| · q ≤ pq`. Numbers: 36.
- L3: rows `q < |y| + 1` then `pq < p|y| + p = 28 + p` (split into two rows if > 1500 px). Numbers: 1, 28.
- L4: row `36 ≤ pq < 28 + p ⇒ p > 8` (green), then `pq − p < 28 ⇒ q ≤ 4` (green). Numbers: 8, 28, 4.
- L5: the negative table returns (right); rows n = −1…−4 glow (q = 1…4), row −5 stays red. Lead-in line: show NO count.
- L6 ("Six!"): both tables' six ✓ rows pulse; big `6`; the D 6 chip turns green with ✓ (strong motion beat, chime at end).
  Numbers: 6.
- L7: "When to use it" pill: "when a table of tries could go on forever". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, others dimmed.
- L1 (A, 2): positive table mini with its 2 ✓ rows; a green "negatives count too" tag. Numbers: 2.
- L2 (B, 4): negative table mini with its 4 ✓ rows; "positives dropped". Numbers: 4.
- L3 (B, 4 again): row `⌊−7/2⌋ = −4`, and a struck ghost "chop toward 0 → −3" (red). Numbers: 4, 0.
  (verify.py: rounding toward zero gives exactly 4 pairs.)
- L4 (C, 5): negative table with rows −1…−3 only and the label "stopped at −3"; row −4 greyed "skipped". Heading 5.
  Numbers: 5, −3 (no `2 + 3` row: that sum isn't spoken).
- L5 (E, 8): the two positive pairs each shown twice, `(9/7, 28)` and `(28, 9/7)`, `(18/7, 14)` and `(14, 18/7)`, plus 4
  negative ✓s, total 8 (the 8 is in the card heading). Numbers: 8.
- L6: test the swap: `28 · ⌊9/7⌋ = 28 · 1 = 28 ≠ 36` → split into rows `⌊9/7⌋ = 1` and `28 · 1 = 28`, then `28 ≠ 36` (red).
  Numbers: 9/7, 28, 36.

### variant (chapter "Your turn: eighteen and twelve"), 1 line
Two cards `x⌊y⌋ = 18`, `y⌊x⌋ = 12`, "How many pairs?". Numbers: 18, 12.

### try2 (pause, hold 5)
PauseCard over the variant cards. Countdown 5.

### variant-answer (chapter "Eighteen and twelve: the answer"), 4 lines
- L1: "+" row `n > 18 − 12 = 6` → `m = 1` → `y = 12`, `x = 18/12 = 3/2` (split: `x = 18/12`, `= 3/2` as two rows), ✓.
  Numbers: 18, 12, 6, 1, 3/2.
- L2: "−" rows `p > 6`, `q ≤ 2`; two mini rows `n = −1: x = −18 ✓` and `n = −2: x = −9 ✓`. Numbers: 6, 2, −1, −18, −2, −9.
- L3: lead-in: three ✓ marks grouped "1 positive | 2 negative" (those words are spoken here, after the pause), no total.
- L4 ("Three!"): big `3`, green badge, chime at end.

### recap (chapter "Recap"), 2 lines
- L1: card "Name the floors → write x and y with them → squeeze. Check both signs!" (no numbers).
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Round down carefully below zero, and keep squeezing those floors. Bye for now!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Find Them All?"**. Figure: the two equations `x⌊y⌋ = 36` and `y⌊x⌋ = 28`, big
KaTeX on white cards, with floor brackets in purple; a few faint "(?, ?)" slots. Never 6, no tables, no negative pairs,
no choice row.

## Title / thumb candidates
1. `x⌊y⌋=36, y⌊x⌋=28: How Many Pairs? | AMC 10 Floor Function` (58) + "Find Them All?"  ← picked
2. `Two Floor Equations, How Many Solutions? | AMC 10 Algebra` (56) + "Round Down Twice?"
3. `Floor Times a Number = 36: Count the Pairs | AMC 10 Algebra` (58) + "Only Positive?" (leaks the trap)
4. `36 and 28 With Floors: How Many Pairs? | AMC 10 Algebra` (55) + "Guess the Count"
5. `x Times Floor of y = 36: Every Pair | AMC 10 Floor Function` (59) + "Hidden Pairs?"
Picked 1 over 2: the exact equations are what a kid searching the problem types, and "Floor Function" matches the
query "AMC 10 floor function problem"; 2 is vaguer. Thumb hook shares no words with the title.

## meta.json
Written at `videos/2026-12-15-two-floor-rules/meta.json` (title, description, pinned_comment). Builder adds the chapter lines.
