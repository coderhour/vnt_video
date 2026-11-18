# Build brief: 2026-11-12-expected-value

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`. No `question_id`: `meta.json` has
`"contest": "AMC 10"`, `"formula": "amc10-expected-value"`. Badge (Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` (64 lines, `caption_digits: true` plus a `captions` map that writes fractions as 1/4, 5/3 and keeps
lone "one"/"zero" numbers as digits; update the map if a line is reworded) and `verify.py` are the contract: do not change maths or meaning (reword
only for TTS, and list it). Line numbers below are 1-based within each scene. Every "reveal on X" means the frame where the
word X is spoken (use a `cue(scene, line, t)` helper), not the line start.

## Colours (one per quantity, whole video, figure AND KaTeX)
- results / prizes / point values **x** (0, 4, 12; +5, −1) = amber `C.amber` #f59f0a.
- chances **p** (1/2, 1/4, 3/4, 1/3 …) = violet `C.violet` #7b61ff.
- expected value **E** and every per-try average (4, 1/2, 2, 4, 10, 3, 5/3 as answers) = primary green `C.primary` #0cc281.
- totals, sums of a column, 0/1 **scores** = blue `C.blue` #3c83f6.
- Traps / wrong moves red `C.error` #ef4343; wrong choice chips grey with a red ✗; correct chip success green.
- Ex3 marbles are physical colours, not quantity colours: red marble #e2504c, blue marble #2f6fe0, both with a white gloss
  dot. In Ex3 scenes show no blue totals (only green answers, violet chances), so nothing is confused with the blue marbles.
- KaTeX cards (big, ≥ 72 px on first build, ≥ 48 px when small):
  - F1 `{\color{#0cc281}E} = {\color{#f59f0a}x_1}{\color{#7b61ff}p_1} + {\color{#f59f0a}x_2}{\color{#7b61ff}p_2} + \cdots + {\color{#f59f0a}x_n}{\color{#7b61ff}p_n}`
    with the small subtitle "each result × its chance, all added".
  - F2 `E[X + Y] = E[X] + E[Y]` (E green), subtitle "linearity: no independence needed".
  - F3 `E[\text{count}] = {\color{#7b61ff}p_1 + p_2 + \cdots + p_n}`, subtitle "sum of the chances".

## Figure S: the spinner (intro, says, proof1, traps L1–L3, Thumb, short)
Circle centre (480, 470) px, radius 260, 4 px slate outline, pointer triangle at the top (x 480, y 190, pointing down).
Sectors (screen angles, 0° = right, clockwise = downward): **$0** = the whole left half (90° → 270° through 180°), pale grey
#eef1f5; **$4** = top-right quarter (270° → 360°), pale amber #fde7c2; **$12** = bottom-right quarter (0° → 90°), deeper
amber #f8c66d. Prize labels in amber at 72 px, centred in each sector (`$0` at (330, 470), `$4` at (585, 365), `$12` at (585, 575)).
Price tag top-right of the spinner at (840, 240): slate pill `$5 a spin` (56 px). Right half (x 980–1860) is for rows.
- intro L1 (frame 0: spinner + price tag already on screen): the spinner turns one slow full turn and stops on $4 (no number
  shown beyond the three prize labels). "Would you play?" → a big amber "?" pops next to the price tag. L2: small title card
  "Expected Value" (96 px) top right. No 4 as a result anywhere yet.
- **says** L1 chip `expected value = long-run average per try`. L2 card F1 built term by term (x₁p₁ on "each result",
  "times its chance", "+ ⋯" on "add them all up"). L3 violet chance labels appear in the sectors under the prizes (`1/2`,
  `1/4`, `1/4`, 48 px) and row `\tfrac12 + \tfrac14 + \tfrac14 = 1` (use `\dfrac`). L4 row
  `0 \cdot \dfrac12 + 4 \cdot \dfrac14 + 12 \cdot \dfrac14`, each term lights its sector as said.
  L5 row `= 0 + 1 + 3 = 4`: `0` on "zero", `1` on "one", `3` on "three", green `4` on "four dollars"; chip `4 < 5` and a red
  ✗ over the price tag on "don't play". Do NOT show 4 before L5.

## Proof 1: one hundred spins (proof1) — build exactly
Left: the spinner shrinks to radius 140 at (300, 300). Below it a 20 × 5 grid of spin tiles (tile 40 px, gap 6,
top-left (80, 520), width ≈ 914, bottom y ≈ 746; stays above 860).
Tiles fill one by one in a seeded-shuffle order (exactly 50 grey "0", 25 pale-amber "4", 25 deep-amber "12"), 3 tiles/frame.
- L1 the 100 tiles fill (counter `100 spins` blue, top). On "fifty spins" the 50 grey tiles glide (pure translation, ~35
  frames) into a left group; chip `≈ 50 × $0` (violet "≈ 1/2 of 100").
- L2 the 25 "4" tiles group in the middle, the 25 "12" tiles on the right; chips `≈ 25 × $4`, `≈ 25 × $12` on "twenty-five spins each".
- L3 right panel rows, one per sentence, result on its spoken word: `50 \times 0 = 0` (on "is zero"), `25 \times 4 = 100`
  (on "one hundred"), `25 \times 12 = 300` (on "three hundred"). Results blue.
- L4 row `0 + 100 + 300 = 400` (blue 400 on "four hundred dollars"), then `400 \div 100 = 4` (green 4 on "four dollars per
  spin"), and F1's small copy flashes with its `= 4` ✓ on "The formula's answer".
- L5 rows `\text{paid } 100 \times 5 = 500`, `\text{won} \approx 400`, `\text{lose} \approx \$1 \text{ per spin}` (red), each on its word.
- L6 clear the rows (tiles stay, faded). Rows: `N \text{ spins}` (blue N), `\text{result } x \text{ comes up} \approx N p \text{ times}` (amber x, violet p).
- L7 rows `\text{winnings} \approx x_1 N p_1 + x_2 N p_2 + \cdots`, then `\div N`: every N fades with a strike, leaving
  `x_1 p_1 + x_2 p_2 + \cdots` (= F1, glows). Strike on "the spins cancel", F1 glow on "is left".
- L8 tie-back card: "Expected value = the long-run average" (F1 under it). Hold 1 s.

## Proof 2: linearity table (proof2) — build exactly
Figure C: three cards 1, 2, 3 (white cards, 110 × 150 px, 64 px numbers) at the top left, (140, 200), (280, 200), (420, 200).
- L1 card F2 big on the right (x 1000–1860, y 220), built on "the sum of the expected values".
- L2 a hand-free animation: card 2 slides out to slot "1st", then card 3 to slot "2nd"; label "no putting back" (the first
  card's slot stays empty in the deck). Then the deck fades.
- L3 the table, left (x 140–860): header `1st | 2nd | total` (48 px), six rows 64 px tall from y 300 to 684:
  (1, 2, 3), (1, 3, 4), (2, 1, 3), (2, 3, 5), (3, 1, 4), (3, 2, 5). Rows appear one per ~10 frames on "all six orders";
  then on "the first card plus the second" each row's total cell lights as `1st + 2nd` (a little `+` between the two cells).
- L4 a rule under the table at y 700, sums row at y 740: `12` under 1st (on the first "twelve"), `12` under 2nd (second
  "twelve"), `24` under total (blue, on "twenty-four"). Right panel row `24 = 12 + 12`.
- L5 averages row at y 810 (must stay above 860): `÷ 6` chip, then `2` (green, first "two"), `2` (second "two"),
  `4` (on "averages four"). F2 becomes `E[\text{1st} + \text{2nd}] = E[\text{1st}] + E[\text{2nd}]` → `4 = 2 + 2` ✓.
- L6 the six rows: each row's 1st and 2nd cells pulse different from each other (a small "≠" between them, violet), label
  "2nd depends on 1st: never the same card". F2 glows on "It still works". Hold 1 s.

## Proof 3: scores (proof3)
- L1 a row of three event chips "A", "B", "C" (slate), each with a blue score box under it: `1` if it happens, `0` if not
  (show A = 1, B = 0, C = 1 as an example, no other numbers).
- L2 row `E[\text{score}] = 1 \cdot p + 0 \cdot (1 - p) = p` (violet p; the `0 · (1 − p)` term fades on "plus zero").
- L3 `\text{count} = \text{score}_A + \text{score}_B + \text{score}_C` (1 + 0 + 1 = 2 under the example), then F3 big — strong
  motion beat on "the sum of the chances", soft chime at line end. Hold 1.5 s.

## Example 1: Lee's test (ex1, ex1-solve; short `use`)
Figure L, left half: a test sheet (white card 560 × 640 at (120, 180)) with 20 question rows in a 4 × 5 grid of mini boxes,
each with four bubbles A B C D. No answer key shown. Right half for rows.
- ex1 L1 the sheet; chips `20 questions` (blue), `4 choices`. L2 chips `right: +5`, `wrong: −1` (amber), Lee's pencil
  fills one random bubble per box (seeded), "?" over a big `expected score`. No choices (Example 1 needs none).
- ex1-solve L1 zoom on question 1: four bubbles, one outlined amber `+5` (right), three `−1`; violet `1/4` on "one over four",
  `3/4` on "three over four". L2 row `5 \cdot \dfrac14 + (-1) \cdot \dfrac34` built as said. L3 rows
  `= \dfrac54 - \dfrac34`, `= \dfrac24` (on "two over four"), `= \dfrac12` (green, on "one half of a point").
- L4 zoom out: each of the 20 boxes gets a small green `½` tag in turn (fast, ~2 frames each). Row
  `E[\text{score}] = \dfrac12 + \dfrac12 + \cdots + \dfrac12` with an under-brace `20`.
- L5 row `20 \times \dfrac12 = 10` — green 10 on "ten", answer chip, chime at END of line. Do NOT show 10 before L5.

## Example 2: thirteen coins (ex2, try2, ex2-solve)
Figure F: 13 coins in a row, diameter 96 px, centre spacing 120 px, centres x = 240 + 120·(i − 1) for i = 1..13 (240 … 1680),
y = 330. Coins are neutral (white face, slate rim); a flipped face shows a dark "H" or "T" (56 px). Flip numbers 1..13 under
them (40 px, grey).
- ex2 L1 the 13 coins drop in one by one, all showing "?" (NO sample flips in the question or pause scene). L2 question text
  (≥ 48 px) under the row: "expected number of H followed right away by T?" with a small `H T` badge.
  L3 choice chips A `3`, B `13/4`, C `4`, D `6`, E `12` (`\dfrac{13}{4}`), y ≈ 700. try2: pause card over this, countdown 5.
- ex2-solve L1 a blue score box appears in the gap between coins 1 and 2 (the "spot"). L2 violet brackets join neighbours
  1–2, 2–3, …, 12–13 one at a time (odd pairs under the row at y 410, even pairs over it at y 250, so they never stack),
  each with its blue score box; counter `13 − 1 = 12 pairs` (on "twelve neighbor pairs").
- L3 zoom pair 1–2: coin 1 shows H with violet `1/2`, coin 2 shows T with `1/2`; row
  `\dfrac12 \times \dfrac12 = \dfrac14` (on "one over four"). Every bracket gets a small violet `¼`.
- L4 row `\dfrac14 + \dfrac14 + \cdots = 12 \times \dfrac14 = 3` — green 3 on "three", chip A green, chime at END of line.
  Do NOT show 3 as a result before this word.
- L5 coins 1, 2, 3 show H, T, ?: pair 1–2 = HT lights; coin 2's T is shared, so pair 2–3 starts with T: its bracket turns red
  with "can't be HT" (overlap → they affect each other). Then F3 small glows on "doesn't care".
- L6 chip B grey + tag `13 × ¼` and a red 13th bracket that has no 14th coin (dashed ghost coin) ✗.
  L7 chip D grey + tag `12 × ½`; chip E grey + tag `12 × 1`. L8 chip C grey + mini table HH, HT, TT → `12 ÷ 3 = 4`, then a
  4th card TH slides in (green outline) on "Tail-head is a fourth kind!", the `÷ 3` strikes, `÷ 4` replaces it.

## Example 3: marbles in the middle (ex3, try3, ex3-solve)
Figure M: a bag (rounded sack outline, slate) at (260, 420) holding 5 red and 2 blue marbles (radius 34). Draw row: 7 slots
(dashed circles, radius 40) at y = 340, x = 760, 920, …, 1720 (step 160).
- ex3 L1 the bag with 5 red + 2 blue. L2 the marbles hop out into the 7 slots in a seeded order that is NOT used as a solution
  step — show an example order R B R R B R R, the two reds between the blues bracketed with "?" (the bracket shows the
  meaning "between", the count stays "?"). L3 chips `5/6`, `5/4`, `5/3`, `5/2`, `10/3` at y ≈ 700 (`\dfrac`).
  try3: pause card, countdown 5. No probability, no 1/3 on screen before ex3-solve L4.
- ex3-solve L1 each red gets a small slate score box under it (`1` or `0`) — in the example order the
  two middle reds score 1, the others 0 (slate boxes, since blue is the marble colour here). L2 one red gets a gold star; the
  other four reds fade to 20 %. Blues get small white labels `1`, `2`. L3 the six orders of {red★, blue 1, blue 2} appear in a
  2 × 3 grid of mini rows (right half, 3 marbles each, radius 28): R B1 B2 | R B2 B1 | B1 R B2 / B2 R B1 | B1 B2 R | B2 B1 R;
  on "Two of them put the red in the middle" the two B R B rows get green outlines.
- L4 row `\dfrac26 = \dfrac13` (violet, on "one over three").
- L5 all five reds get a violet `⅓` tag one by one; row `\dfrac13 + \dfrac13 + \dfrac13 + \dfrac13 + \dfrac13 = 5 \times \dfrac13 = \dfrac53`
  — green 5/3 on "five over three", chip `5/3` green, strong motion beat (chip pops, the five ⅓ tags fly into it), chime at END of line.
- L6 small note `E \text{ is an average}: \dfrac53 \text{ needn't be a possible count}`.
- L7 chip `5/2` grey + tag `5 ÷ 2 blues` ✗ and a mini "first | middle | last" three-spot diagram. L8 chip `10/3` grey + tag
  `5 - \dfrac53` "outside"; chip `5/6` grey + tag `5 \times \dfrac16` with only ONE B R B row lit (the swapped one dashed).
  L9 chip `5/4` grey + tag `5 \times \dfrac14` ✗ → `\tfrac13` ✓ (one in three).

## Traps (traps)
- L1 Figure S back (right-half rows). L2 red row `\dfrac{0 + 4 + 12}{3} = \dfrac{16}{3} > 5` (red 16/3 on "sixteen over three").
  L3 the $0 half flashes and grows a label "half the spinner", red row struck ✗, green row `\text{weighted} = 4` ✓ on "worth four".
- L4 Figure L small: red row `20 \times \dfrac14 \times 5 = 25` ✗ (on "twenty-five"). L5 row `20 \times \dfrac34 \times 1 = 15`
  (on "fifteen points"), then `25 - 15 = 10` ✓ (green, on "is ten").

## Summary (the screenshot frame)
Card: F1 big + "= long-run average"; F2 + F3 under it; spinner small at the left. L3 three mini reminders "Guessed test: ½ × 20",
"Heads then tails: 12 pairs", "Marbles: ⅓ each" (no answers). Last line =
`<SignOff start={at(scene, 2, 0.6)} text="Play smart!" />` (`at` is 0-based: line 3), started late so the card reads first.

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `Worth $5?` (96 px, "$5" red) / `Expected Value` (72 px). Figure: the spinner
big with `$0`, `$4`, `$12` and the `$5 a spin` tag. F1 may appear small under it. Never 4 as a result, nor 10, 3 or 5/3.

## Meta
`videos/2026-11-12-expected-value/meta.json` is written; the builder only adds the chapter lines from `tts.py` after the
description's third line. Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-expected-value <sec>`.

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number)
Lines (≈ 35 s; numbers only from the long video, all checked in verify.py):
- **hook** L1 "AMC ten formula! A spin costs five dollars. Is it worth it?" — frame 0: Figure S big (radius 360) centred at
  y ≈ 900 with `$0`, `$4`, `$12`, the `$5 a spin` tag, and F1 above it (96 px) at y ≈ 385. No fade-in.
- **proof** L1 "Spin it one hundred times. About fifty zeros, twenty-five fours, twenty-five twelves." (the 100 tiles fill
  and group, whoosh on the grouping). L2 "Zero, plus one hundred, plus three hundred: four hundred dollars." (rows
  `50 \times 0 = 0`, `25 \times 4 = 100`, `25 \times 12 = 300` land on "zero", "one hundred", "three hundred", then blue
  `400` on "four hundred"). L3 "Over one hundred spins, that's four dollars a spin. Each prize times its chance!" (green 4,
  zoom 1.4 on F1 and back). L4 "Four is less than five. Don't play!" (red ✗ on the price tag).
- **use** (Example 1) L1 "Twenty guessed questions: plus five if right, minus one if wrong." (Figure L) L2 "Each one is worth
  one half on average, so the expected score is ten!" — row `5 \cdot \tfrac14 + (-1) \cdot \tfrac34 = \tfrac12` is on
  screen from L1's end (derived before "one half" is said), then `20 \times \tfrac12 = 10`; answer chip `10` pops on "ten" (riser 31 frames before, chime at line end).
- **reveal** L1 "Save this for the AMC 10! Which formula should I do next? Tell me below!" with `<CtaPill start={at(scene, 0)} />`;
  the last frame returns to frame 0's spinner + F1, same place (clean loop).
