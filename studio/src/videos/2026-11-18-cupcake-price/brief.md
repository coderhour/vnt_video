# Builder brief: 2026-11-18-cupcake-price

Question `amc_practice_amc8_arithmetic_template:c1-297` (no bank figure). Answer **E = 100** (5 raises: price $3.25,
profit $2.50 each, 40 sold). Variant (muffins) answer **$144** (8 raises: (4 + 8)(20 − 8) = 12 × 12).
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 50 lines. Hook pattern: surprise.
`narration.json` has a `captions` map (digit/$ forms for the burned-in captions), same as `2026-11-18-octagon-acute-triangle`.

Choices (letters fixed): A `75`, B `90`, C `96`, D `99`, E `100`.
Prompt on screen (bank text): "A club sells cupcakes. At $2 each, it sells 60. For every 25 cents it raises the price,
it sells 4 fewer. Each cupcake costs 75 cents to make, and the club makes only the cupcakes it sells. What is the
greatest profit the club can make, in dollars?"

## Global rules
- Never show 100 / "E" as the answer before `sol1-table` L3 (after the short pause). In the table, the 100 cell and
  the 99 at six raises appear only on their own lines. Never show 144, 12×12, n = 8 or $7 for the variant before
  `variant-answer` (12 first at L3, 144 at L4 after the short pause).
- No ticking counter or slider that passes through a choice value (75, 90, 96, 99, 100) before its line.
- No graph of profit before the pause (it would give the answer away). No graph is needed at all.
- Money on screen as `$1.25`, `$2.50` etc. (voice says "one dollar twenty-five"). Quarters as a coin icon / "q" chip is fine.
- Variable `n` = number of raises (italic in KaTeX). Use `\times`, `\dfrac` if any fraction; math ≥ 48 px.
- Colors: correct / best = success `#21c45d`; traps red `#ef4343`; neutral rows text `#333`; "per cupcake"
  column primary `#0cc281`, "sold" column secondary `#7b61ff` (keep this pairing all video: green = earns each,
  purple = number sold).
- Shown == said: numbers listed per line must be on screen during that line, nothing extra unless already there.

## Visual idea (central object)
A **price table** that grows one row per raise:
`raises | price | earns each | sold | profit`. Columns: price (grey), earns each (green), sold (purple), profit (bold).
A small row of cupcake icons above/beside it can shrink by 4 per raise (60 → 40 is too many icons: use 15 icons, each
= 4 cupcakes, and fade one per raise; this mirrors Solution 2's "4 times (15 − n)"). Stage above y ≈ 860.

## intro (1 line, figure from frame 0)
- L0: Cupcake icon with a price tag `$2` → `$2.25` (tag flips up, arrow up), icon row loses a few cupcakes, and a
  money bag/coin stack that GROWS. Text chip "Price ↑  Sold ↓  Profit ↑ ?". No amounts beyond $2, $2.25. Shown: 2, 2.25.

## question (6 lines)
- Full prompt card + choice row (A–E) visible by the end of L0 at the latest (~8 s). Highlight phrases as read:
  L0 "$2 each" "sells 60"; L1 "every 25 cents" "4 fewer"; L2 "75 cents to make" "only the cupcakes it sells";
  L3 "greatest profit"; L4 choice row pulses A→E. L5 name line (no extra visuals).
  Shown: L0 2, 60; L1 25, 4; L2 75; L4 75, 90, 96, 99, 100.

## asked (2 lines)
- L0: word equation chip: `profit = money in − cost`. No numbers.
- L1: morph to `profit = (earns each) × (sold)` with green/purple coloring; goal chip "make it as big as possible".

## try1 (pause, hold 5, `<Countdown seconds={5}>`): question card + choices stay visible.

## sol1 (5 lines): the table starts
- L0: header row appears; row 0 (raises = 0): price `$2`, earns each `$2 − $0.75`. Shown: 2, 0.75 (75 cents).
- L1: earns each → `$1.25`, sold `60`, profit `$1.25 × 60 = $75`. Shown: 1.25, 60, 75.
- L2: row 1: price `$2.25` (+$0.25 arrow), earns `$1.50`. Shown: 25 cents, 1.50.
- L3: sold `60 − 4 = 56`, profit `56 × $1.50 = $84`, green "↑" next to 84. Shown: 4, 56, 1.50, 84.
- L4: two step chips beside the table: `earns +$0.25` (green) and `sold −4` (purple). Shown: 0.25, 4.

## sol1-table (6 lines)
- L0: row 2: `$1.75 × 52 = $91`. L1: row 3: `$2.00 × 48 = $96`. L2: row 4: `$2.25 × 44 = $99`, green "↑" arrows
  that get smaller each row (no difference numbers: they aren't said).
  Shown per line: L0 1.75, 52, 91; L1 2, 48, 96; L2 2.25, 44, 99.
- L3: row 5: `$2.50 × 40 =` then after the short pause `$100` in success green with chime at END of line,
  row highlighted. Shown: 2.50, 40, 100.
- **Price column stays in every row** (grey, smaller: $2.50, $2.75, $3.00, $3.25, $3.50), each one $0.25 more than
  the row above, so traps L3 can point at it. The said products always use the green "earns each" column; note that
  sol1-table L4's $2.75 is EARNS EACH (green) at 6 raises, while traps L3's $2.75 is the PRICE (grey) at 3 raises.
- L4: row 6: `$2.75 × 36 = $99`, red "↓". Shown: 2.75, 36, 99.
- L5: row 5 ringed; answer badge "E  100". Shown: 100, E (and "Solution 2" mention needs no visual).

## sol2 (5 lines): count in quarters
- L0: chip `n = number of raises`; a quarter coin = 25¢.
- L1: `$1.25 = 5` quarters (5 coins), then `+1` coin per raise → green box `5 + n` (quarters each). Shown: 1.25, 5, 1, 5 + n.
- L2: `60 = 4 × 15`; each raise −4 → purple box `4 × (15 − n)` sold. Shown: 60, 4, 15, 4 × (15 − n).
- L3: equation rows: `(5 + n) quarters × 4 × (15 − n)`; then "4 quarters = $1" cancels the 4 →
  `profit = (5 + n) × (15 − n)` dollars. (If you strike the 4 and "quarters", strike both; the row must stay true.)
  Shown: 4, 1, 5 + n, 15 − n.
- L4: brace under both factors: `(5 + n) + (15 − n) = 20`. Shown: 20.

## sol2-square (5 lines): fixed sum, biggest product
- L0: 10 × 10 grid square (unit cells, say 50 px cells; draw it at 500 × 500), label `10 × 10 = 100`. Then the top
  row (1 × 10 strip, highlighted) lifts off and slides to the right side, turned upright.
  Shown: 10, 100, 1 by 10.
- L1: the strip stands beside the now 9-tall rectangle; it fits 9 cells, the 10th cell sticks out and turns red / fades
  ("left over"). Result label `9 × 11 = 99`. Shown: 9, 1, 11, 99.
- L2: label `8 × 12 = 96` (optionally the 8 × 12 rectangle outline, with 4 red leftover cells as a 2 × 2 block).
  Then the 10 × 10 square glows green "wins". Shown: 8, 12, 96, 10.
- L3: `5 + n = 10 → n = 5` and `(5 + 5)(15 − 5) = 10 × 10 = $100`. Shown: 5, 10, 100.
  (Note: 8 × 12 = 96 and 9 × 11 = 99 are the same values as the table rows for 3 and 4 raises: fine, do not point it out.)
- L4: "When to use it" card: "one factor up, the other down, at the same speed". No numbers.

## traps (6 lines): trap cards in red, each with its letter chip
- L0: card A `75`: "no raise" (row 0 of the table, `$1.25 × 60 = $75`). Shown: A, 75.
- L1: card B `90`: row `$1.50 × 60 = $90` (one raise, sales NOT dropped), then strike the 60 and the $90 together (so the
  struck row stays honest) with a red note "sales drop!". Don't show 56 (not said). Shown: B, 90, 1.50, 60.
- L2: cards C `96` and D `99` side by side; red note "picked by money IN, not profit". Shown: 96, 99.
- L3: bring back the table (rows 3 and 4) and highlight the grey PRICE column and the purple sold column:
  money-in rows (no cost) `3 raises: $2.75 × 48` and `4 raises: $3.00 × 44`. Shown: 3, 2.75, 48, 4, 3, 44.
- L4: both rows `= $132` (grey, "money in"), then under them profits `$96`, `$99` in red vs the `$100` at 5 raises
  green. Shown: 132, 96, 99.
- L5: D `99` again: table row 6 `$2.75 × 36 = $99` vs row 5 `$100`, "−$1". Shown: 99, 6, 1.

## variant (3 lines)
- Muffin card (purple accent): L0 `$3 each`, `sells 40`; L1 `every 50¢ up → 2 fewer`; L2 `costs $1 to make`,
  "greatest profit?". Shown: L0 3, 40; L1 50, 2; L2 1.

## try2 (pause, hold 5, `<Countdown seconds={5}>`): muffin card visible.

## variant-answer (5 lines)
- L0: half-dollar coin chip; `$3 − $1 = $2 = 4` halves, `+1` per raise → green box `4 + n`. Shown: 3, 1, 2, 4, 1.
- L1: `40 = 2 × 20`, −2 per raise → purple `2 × (20 − n)`; "2 halves = $1". Shown: 40, 2, 20, 1.
- L2: `profit = (4 + n) × (20 − n)`, brace `sum = 24`. Shown: 4, 20, 24.
- L3: `24 = 12 + 12`, `4 + n = 12 → n = 8` ("8 raises"). Shown: 24, 12, 4, 8.
- L4: `12 × 12 =` then after the short pause `$144` green, chime at END of line. Shown: 12, 144.
  (Don't show the price $7 or 24 sold: not said.)

## recap (4 lines)
- L0: rule card 1: `profit = (profit on one) × (number sold)` (green × purple).
- L1: rule card 2: "Raise one step at a time; once profit drops, it keeps dropping (in problems like this)". Mini
  table thumbnail 75 … 100 … 99 allowed (already shown).
- L2: rule card 3: "Fixed sum → biggest product when the two are as close as possible", tiny 10 × 10 square.
- L3: `<SignOff start={at(scene, 3, 0.1)} text="Set a smart price!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook at 96 px: **"Charge more, earn more?"** ("more" in primary green, "?" big).
- Figure: big cupcake with a price tag `$2` and an up arrow, a row of cupcakes with a few faded/red-crossed ("−4"),
  and a money stack with a "?" on it. No profit amounts, no 100, no choices, no captions.

## meta.json (videos/<slug>/meta.json, no `status`)
- `title`: `Sell Fewer Cupcakes, Make More Money? | AMC 8 Arithmetic` (56 chars)
- `description`:
  ```
  A club sells 60 cupcakes at $2 each, and sells 4 fewer for every 25¢ it raises the price. Each costs 75¢ to make. What's the greatest profit?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on maximizing profit when the price goes up and sales go down, solved with a step-by-step table and a fixed-sum product trick. (Level 5 of 5)
  Learn to write profit as profit per item times the number sold, and why counting in quarters makes the numbers easy.
  Then try the muffin version yourself!

  <chapter lines from tts.py>
  ```
- `pinned_comment`: `A club sells cupcakes. At $2 each, it sells 60. For every 25 cents it raises the price, it sells 4 fewer. Each cupcake costs 75 cents to make, and the club makes only the cupcakes it sells. What's the greatest profit, in dollars? A) 75  B) 90  C) 96  D) 99  E) 100. Comment your answer before you watch the solution!`
- `created`: `2026-11-18`, `question_id`: `amc_practice_amc8_arithmetic_template:c1-297`, `posts`: [].
