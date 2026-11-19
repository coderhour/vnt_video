# Build brief: 2026-11-19-coin-problems

AMC 10 Core Formulas series, formula `amc10-frobenius` (skill `.claude/skills/math-formula/SKILL.md`; read it AND
`.claude/skills/math-explainer/SKILL.md` steps 4–8). App-first video: `meta.json` has `"mp4": "pending"`.
Model videos for the series shape: `2026-11-12-floor-function`, `2026-11-12-gcd-lcm-toolkit`.
No `question_id`: `meta.json` has `"contest": "AMC 10"`, `"formula": "amc10-frobenius"`. Badge (Explainer `badge` prop):
`AMC 10 Core Formula`. `narration.json` (75 lines incl. 2 pause cards, ≈ 1,100 words, ≈ 7:15) and `verify.py` are the
contract: do not change maths or meaning (reword only for TTS, and list every reworded line). `"caption_digits": true` plus a
`"captions"` map for the lines with (a − 1)(b − 1) / ab − a − b (keep it in sync if you reword a line).
The challenge scenes ("Last video's challenge" / "Your challenge") are NOT in narration.json yet: `challenges.py` inserts them
before `summary` later; `lib/Explainer.tsx` renders them itself (`CHALLENGE_SCENES` from `lib/Challenge.tsx`), so the
composition needs no scene component for them.
Line numbers below are 1-based within each scene; `at(scene, i)` is 0-based.

Likely TTS reword spots (only if `--check` flags them): the lone letters "a" / "b" ("coins worth a cents" can come out as the
article "uh"; if it does, write "coins worth A cents and B cents" with capitals, keep the captions lowercase via the captions
map), "a times b" (must not become "eighty"), "twelve fives" (must not become "twelve-fives" = 1205), "Chicken McNugget".

## Colours (one per quantity, whole video, figure AND KaTeX)
- **a** = the first coin size (5 in the proof, 8 in Ex 1, 5 in Ex 2, 11 in Ex 3, 4 in trap 1) = blue `C.blue` #3c83f6.
  Its coin/stamp/carton icons are blue, `a` in every formula is blue, "+5" step arrows are blue.
- **b** = the second coin size (7, 11, 12, 13, 6) = violet `C.violet` #7b61ff. Its icons, `b` in formulas, "+7" arcs, and the
  "opener" rings (k·b, the first green of a column) are violet.
- **made** amounts (can be paid) = primary green `C.primary` #0cc281: cell fill `C.primarySoft`, 3 px green border.
- **gaps** (can't be paid) = amber `C.amber` #f59f0a: fill `rgba(245,159,10,0.18)`, 3 px amber border; the largest gap gets a
  thick (6 px) amber ring. The count (12, 60) is amber too.
- neutral, not yet decided cells: white card, 2 px `C.line` border, ink numbers.
- traps / wrong rows = red `C.red` #ef4343; correct answers = success-green chip (`C.green`).
- Formula card (≥ 96 px): `\text{largest gap} = {\color{#3c83f6}a}{\color{#7b61ff}b} - {\color{#3c83f6}a} - {\color{#7b61ff}b}`.
  Count card (≥ 72 px): `\#\,\text{gaps} = \dfrac{({\color{#3c83f6}a}-1)({\color{#7b61ff}b}-1)}{2}`.
  Condition pill: "a and b share no factor > 1" (plus "any number of each, even 0").

## Figure G: the 5-column grid (proof; also Thumb + short) — THE key visual, build it exactly
35 cells, the amounts 0 … 34. Cell for n: column `c = n mod 5` (0 … 4, left to right), row `r = floor(n / 5)` (0 … 6, top to
bottom). Cell 128 × 88 px, gap 10 px. Cell top-left pixel = (110 + 138·c, 170 + 98·r), so the grid spans x 110 … 790,
y 170 … 846 (stays above the caption zone). Numbers 52 px bold, centred. Column headers at y ≈ 128, 40 px muted:
"rem 0" … "rem 4" (appear on proof L2). Right panel for rows/cards: x 860 … 1860.
Screen down = +5. "Below" in the narration = further down the screen = bigger, which matches.
Final colouring (from verify.py, don't improvise):
- column 0: 0 opener (green), 5, 10, 15, 20, 25, 30 green.
- column 1: 1, 6, 11, 16 gaps; 21 opener; 26, 31 green.
- column 2: 2 gap; 7 opener; 12, 17, 22, 27, 32 green.
- column 3: 3, 8, 13, 18, 23 gaps; 28 opener; 33 green.
- column 4: 4, 9 gaps; 14 opener; 19, 24, 29, 34 green.
That is 12 amber gaps, largest 23 (row 4, column 3, directly above 28).
A "+7" move from cell n to n + 7 = one row down, two columns right, wrapping: 14 (col 4, row 2) → 21 (col 1, row 4) wraps, so
draw that arc going down and LEFT across the grid (dashed violet arc with arrowhead, ~35 frames). Never tween a coin through
cells in between: it flies along the arc and lands on the target cell only.
Green "flow": after a cell turns green, the cells below it in its column turn green one by one, 5 frames apart, top to bottom.

## intro (frame 0 already full: no fade-in)
Frame 0: two stamp icons top-centre (blue "5¢" at x≈760, violet "7¢" at x≈1160, y≈190, 150 px tall, perforated edge) and
Figure S = a strip of amounts 1 … 30 in two rows of 15 (cells 104 × 92, gap 8; top-left x = 120 + 112·i; row 1–15 at y 420,
16–30 at y 540), all neutral.
- L1 "Twenty-three cents?": cell 23 pulses amber with a "?" tag; on "Impossible": it fills amber, ✗ badge (soft pop).
  On "Twenty-four and up?": cells 24 … 30 sweep green left to right (4 frames each), then an arrow "→ forever" off the right
  edge; on "ALWAYS possible!" the green cells bounce once. Cells 1 … 22 stay neutral (the check scene colours them).
## hello (same chapter)
- L1 `Hi, I'm Vantee.`: the strip slides up and shrinks slightly; nothing else new.
- L2 title card "Coin Problems" (≥ 96 px) top centre, sub-title "the Chicken McNugget theorem" (40 px muted); cell 23's amber
  ring pulses on "that twenty-three".

## says (stamps + formula; strip hidden)
- L1 a blue coin `a¢` and a violet coin `b¢` (left), each with a small "× any number, even 0" tag.
- L2 condition pill "a and b share no factor > 1"; then two small chips `5` (blue) and `7` (violet) with a green ✓ "fine".
- L3 formula card builds term by term: "largest gap =", `ab`, `− a`, `− b` (each term on its word).
- L4 row `5 \cdot 7 - 5 - 7 = 35 - 5 - 7 = 23` (35 on "thirty-five", 23 amber on "twenty-three").
- L5 count card builds: `\#\text{gaps} =`, `(a-1)`, `(b-1)`, `/2`.
- L6 row `\dfrac{4 \cdot 6}{2} = \dfrac{24}{2} = 12` (12 amber).
## check (hold 0.5; strip 1 … 30 back, cells 24 … 30 still green)
- L1 the cells 1, 2, 3, 4, 6, 8, 9 turn amber one per spoken number.
- L2 11, 13, 16, 18, 23 turn amber on their words; then all other cells 5, 7, 10, 12, 14, 15, 17, 19, 20, 21, 22 turn green
  together; amber counter chip "12 gaps" on "twelve"; thick ring on 23 "largest" on "twenty-three!". Formula + count cards
  small top-right, each gets a ✓.

## proof (Figure G left, right panel rows)
- L1 Figure G cells pop in row by row: 0–4 on "zero to four", 5–9 on "five to nine", then rows 10–34 every 6 frames. All neutral.
- L2 column headers "rem 0" … "rem 4" fade in; a blue "+5" arrow hops down column 1 from 1 → 6 → 11 (a small blue 5¢ coin
  rides each hop). Tag "+5 = one row down".
- L3 right panel only (do NOT colour Figure G yet): an abstract mini column of 4 cells `N`, `N+5`, `N+10`, `N+15`; `N` turns
  green, then the green flows down the mini column with blue "+5" arrows. Tag "made ⇒ everything below is made".
- L4 cell 0 turns green with tag "no coins"; green flows down column 0 (5 … 30).
- L5 a blue "+5" arrow on column 0 (stays in its column, tag "fives: same column"); a violet 7¢ coin appears at cell 0, tag
  "sevens: change column".
- L6 the 7¢ coin flies along a violet arc from cell 0 to cell 7 (col 2, row 1); cell 7 green + violet ring + tag `1 × 7`;
  green flows down column 2 (12 … 32). Cell 2 stays NEUTRAL for now.
- L7 "Two sevens, fourteen": arc 7 → 14 (col 4), ring + `2 × 7`, flow down column 4 (19 … 34). "Three sevens, twenty-one":
  wrap-around arc 14 → 21 (col 1), ring + `3 × 7`, flow 26, 31.
- L8 arc 21 → 28 (col 3), ring + `4 × 7`, flow 33; header "rem 3" glows "last to open".
- L9 the four violet rings pulse in turn (7, 14, 21, 28), each column header gets a ✓ as its ring pulses (rem 2, 4, 1, 3; rem 0
  already ✓). Right panel: pill "no common factor → 4 sevens, 4 different columns".
- L10 all still-neutral cells turn amber together (1, 6, 11, 16 | 2 | 3, 8, 13, 18, 23 | 4, 9); then a blue "−5" arrow from 28 UP
  to 23; 23 gets the thick ring; row `28 - 5 = 23` (23 amber, on "twenty-three!").
- L11 right panel rows: `\text{last column opens at } (a-1)\cdot b` (here `4 \cdot 7 = 28`), then `\text{one row up: } (a-1)b - a`.
- L12 row `(a-1)b - a = ab - b - a`, then the formula card `ab - a - b` pops (pop + soft chime at line end).
- L13 tie-back card: "The last column to open, minus one coin." Hold.

## count (hold 1) — Figure P: the pair strip
Figure G fades. The amounts 0 … 23 in two rows of 12, keeping their final colours from Figure G (green made, amber gaps):
top row 0, 1, …, 11 left to right; bottom row 23, 22, …, 12 left to right, so each column is a pair adding to 23.
Cells 112 × 96, gap 12; column j top-left x = 222 + 124·j; top row y 300, bottom row y 440. A thin grey link joins each pair;
label "sum = 23" left of the strip.
- L1 the strip builds column by column (pair links draw in); the pairs 0–23 and 1–22 highlight on their words.
- L2 one pair lifts (6 and 17): a hypothetical row `n \text{ made} + (23 - n) \text{ made} \Rightarrow 23 \text{ made}`, then 23's
  amber ring flashes and the row strikes red ✗ "impossible". Tag "at most one green per pair".
- L3 the 12 columns flash in turn (4 frames each): each has exactly one green and one amber; tag "exactly one per pair".
- L4 bracket over the whole strip: `0 \ldots 23:\ 24 \text{ amounts}`, row `24 = 4 \cdot 6 = (a-1)(b-1)`.
- L5 the 12 amber cells pulse in reading order with an amber counter 1 → 12; count card `\dfrac{(a-1)(b-1)}{2}` pops (chime at end).
## method (hold 0.5)
- L1 three step chips: "1. no common factor?" → "2. a × b" → "3. − a − b" (each on its words).

## Example 1: eggs (ex1, ex1-solve; bank c1-564, no choices shown)
- ex1 L1 question card "Eggs come only in cartons of 8 and 11. Largest number you can NOT buy?" with a blue carton "8" and a
  violet carton "11". Do NOT show 69, 88 or any checking list before their lines.
- ex1-solve L1 chips `a = 8` (blue), `b = 11` (violet), pill "no common factor ✓" on "No!".
- L2 row `8 \cdot 11 - 8 - 11 = 88 - 8 - 11 = 69` (88 on "eighty-eight"); answer chip 69 amber-ringed on "sixty-nine!" (chime at line end).
- L3 a vertical ladder: 69, then `−11` arrows to 58, 47, 36, 25, 14, 3 (each on its word).
- L4 each ladder value gets a "÷ 8 ✗" tag in turn (fast); final tag "69 can't be bought ✓".

## Example 2: one of each (ex2, try2, ex2-solve, ex2-wrong; bank c1-591)
- ex2 L1 header "AMC 10-style". L2 question card (shown as it is read): "Pay using at least one 5¢ coin and at least one 12¢
  coin. No other coins." (blue 5¢, violet 12¢). L3 adds "Largest amount that can't be paid?". L4 choice chips (A) 43 (B) 55
  (C) 60 (D) 61 (E) 72, each on its word.
- try2: pause card with the question card + choices ONLY. `<Countdown seconds={5}>`.
- ex2-solve L1 tag "formula: any number, even 0" vs red tag "here: at least 1 of each".
- L2 one blue 5¢ and one violet 12¢ slide into a box labelled "set aside: 17¢"; tag "rest: any number of each".
- L3 row `5 \cdot 12 - 5 - 12 = 60 - 5 - 12 = 43` with label "largest free gap".
- L4 row `43 + 17 = 60`; answer reveal on "sixty!": chip (C) 60 green, chime at END of line.
- L5 ladder from 60: `−12` → 48, 36, 24, 12 (one per word). L6 each gets "÷ 5 ✗"; then a red row `60 - 5 \cdot 12 = 0`
  "0 fives ✗ not allowed".
- ex2-wrong L1 (A) 43 grey + tag "forgot + 17"; (B) 55 grey + row `43 + 12 = 55` "added back only 12".
- L2 (D) 61 grey + row `5 \cdot 5 + 3 \cdot 12 = 25 + 36 = 61` ✓ "can be paid"; (E) 72 grey + row `12 \cdot 5 + 1 \cdot 12 = 60 + 12 = 72` ✓.

## Example 3: from the count (ex3, try3, ex3-solve, ex3-shortcut, ex3-wrong; bank c1-596)
- ex3 L1 header "Challenge". L2 card "Coin sizes a < b, a + b = 24, no common factor." L3 adds "Exactly 60 positive amounts
  can't be made. Largest one?". L4 chips (A) 59 (B) 107 (C) 119 (D) 120 (E) 143 on their words.
- try3: card + choices only. Countdown 5.
- ex3-solve L1 row `\dfrac{(a-1)(b-1)}{2} = 60` (60 amber). L2 row `(a-1)(b-1) = 120`.
- L3 row `(a-1) + (b-1) = 24 - 2 = 22`.
- L4 two boxes "sum 22" / "product 120", then `10 + 12 = 22` ✓, `10 \times 12 = 120` ✓ (only these numbers; no 11 × 11 row).
- L5 rows `a - 1 = 10 \Rightarrow a = 11`, `b - 1 = 12 \Rightarrow b = 13` (blue 11, violet 13), pill "no common factor ✓".
- L6 row `11 \cdot 13 - 11 - 13 = 143 - 11 - 13 = 119`; answer reveal on "one hundred nineteen!": the strong motion beat of
  the video (chip (C) 119 green scales in with a burst / Confetti light, chime at END of line).
- ex3-shortcut L1 row `(a-1)(b-1) = ab - a - b + 1` (terms appear as read). L2 row `ab - a - b = (a-1)(b-1) - 1`, then
  `= 2 \cdot \#\text{gaps} - 1` (pill "twice the count, minus one").
- L3 rows `2 \cdot 60 - 1 = 120 - 1 = 119` ✓ (the 60 → 120 matches "one hundred twenty") and `2 \cdot 12 - 1 = 23` ✓ (with a mini Figure G thumbnail, 23 ringed).
- ex3-wrong L1 (D) 120 grey + tag "forgot − 1"; (E) 143 grey + tag "just a × b". L2 (A) 59 grey + row `2 \cdot 13 + 3 \cdot 11 = 26 + 33 = 59` ✓ "can be made";
  (B) 107 grey + row `4 \cdot 13 + 5 \cdot 11 = 52 + 55 = 107` ✓.

## Traps (hold 0.5)
- L1 red header "Trap 1: a common factor". Coins blue 4¢ and violet 6¢.
- L2 strip 1 … 20 (one row, cells 82 × 82): even cells 4, 6, 8, … green (2 amber), every odd cell grey with a red slash; tag
  "odd: never → no largest gap".
- L3 red row `4 \cdot 6 - 4 - 6 = 14` ✗, then cell 14 is already green, row `14 = 4 + 4 + 6` ✓.
- L4 header "Trap 2: which formula?". Two cards side by side for 5 and 7: "largest gap = 23" (formula card) and "count = 12"
  (count card); red tag "read what's asked".

## Pro tip (hold 1)
- L1 pill "3 sizes: no simple formula". Then Figure M: 6 columns (rem 0 … 5), amounts 0 … 53 in 9 rows; cells 100 × 64,
  gap 8; top-left (110 + 108·c, 200 + 72·r) (spans y 200 … 840). Coins 6 (blue), 9 (violet), 20 (green-outlined, not filled:
  use `C.ink` outline so it doesn't clash with "made").
- L2 columns open with rings at 0, 9, 20, 29, 40, 49 (quick, 8 frames each, flowing down; no tags except on 49), then 49 gets
  a big ring and row `49 = 20 + 20 + 9` (on "twenty, twenty and nine").
- L3 row `49 - 6 = 43`; cell 43 (col 1, row 7) thick amber ring; tag "the McNugget number" on "Chicken McNugget theorem".
  (Gap cells of Figure M: 1, 2, 3, 4, 5, 7, 8, 10, 11, 13, 14, 16, 17, 19, 22, 23, 25, 28, 31, 34, 37, 43 — verify.py has the firsts.)

## Summary (the screenshot frame; hold 2)
- L1 card: formula card big + condition pill. L2 count card under it.
- L3 three mini reminders appear on their words: "Eggs 8 & 11: 69", "One of each, 5¢ & 12¢: 60", "From the count: 119".
- L4 `<SignOff start={at(scene, 3, 0.5)} text="Happy coin counting!" />`.

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `5¢ + 7¢:` / `Why not 23¢?` (96 px; check the column width), figure: Figure G
big with its final colours (green columns, amber gaps, violet opener rings, 23 thick ring). The formula `ab − a − b` may
appear small under the figure. Never an example's answer (no 69, 60, 119).

## Meta
`videos/2026-11-19-coin-problems/meta.json` is written (title, description without chapters, tags). Add the chapter list from
`tts.py` between the kid-friendly lines and the footer. `pinned_comment` and the short's challenge come from `challenges.py`.
