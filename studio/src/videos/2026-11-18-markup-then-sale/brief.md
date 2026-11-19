# Builder brief: 2026-11-18-markup-then-sale

Question `amc_practice_amc8_arithmetic_template:c1-299` (no bank figure). Answer **E = 200** (pick cost $100: full-price box
profit $50, sale box $120 → profit $20; 2000 + 20n = 25(40 + n) → n = 200). Variant answer **90**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 51 lines. Hook pattern: real-world setup.
`caption_digits: true` is set (captions show 25, 150, 2000…). If a caption reads oddly ("20 n" vs "25n", "24000"),
fix it with a `captions` override (e.g. "20n", "24,000"), never by changing the spoken line.

Choices (letters fixed): A `40`, B `80`, C `120`, D `160`, E `200`.
Prompt on screen: "All gift boxes cost a shop the same amount. The shop marks each box 50% above its cost. On sale days it
sells boxes at 20% off the marked price. One week it sold 40 boxes at the marked price and some boxes on sale. Its profit
that week was exactly 25% of its cost for all the boxes it sold. How many boxes did it sell on sale?"

## Global rules
- **Never show 200 or "E" as a result before `sol1-solve` L2.** No counter or slider that sweeps through 40 / 80 / 120 /
  160 / 200. Never show 90 (or "900 ÷ 10") before `variant-answer` L4.
- **Central objects:** gift boxes (simple wrapped box icon, ribbon bow), two kinds: **full-price** boxes with a primary
  green `#0cc281` ribbon and a "$150" tag, **sale** boxes with a purple `#7b61ff` ribbon and a "SALE $120" tag. Use these
  two colors for "full" vs "sale" everywhere (chips, equation terms, balance-line arrows). Trap red `#ef4343` only for trap
  cards and strikes; success `#21c45d` for checks. Text `#333`.
- **Price ladder** (Solution 1, reused in the variant): a vertical dollar axis 0 → 160 with three ticks: cost `$100`
  (grey), marked `$150` (green), sale `$120` (purple). Profit = the bar from $100 up to the price.
- **Balance line** (Solution 2, traps, variant answer): a horizontal dashed line labelled "goal: $25 a box"; a profit bar per
  box kind: full $50 (top 25 above the line, green), sale $20 (5 below, purple). Running tally chip "above the line: $___".
- Variable `n` = number of sale boxes, italic KaTeX. Write `20n`, `25(40 + n)`.
- Equation rows in a right panel, one idea per row, KaTeX ≥ 48 px, every row ends before x ≈ 1880. Stage above y ≈ 860.
- No jargon: no "markup rate", no "weighted average" on screen. Dollar amounts as `\$150`.
- Shown == said: the numbers listed for each line must be on screen during that line, and nothing extra.

## intro (1 line, chapter "The question")
- L0 (frame 0): a shop shelf with a row of gift boxes; a banner "Goal: 25% profit"; on "Sale days" a red-orange "SALE"
  sign swings in over half the shelf. No prices yet. Shown: 25%.

## question (5 lines), full prompt + choices on screen by ~8 s
- L0: prompt card appears in full at the start of L0 (top), intro shelf shrinks aside. Mark-sweep "the same amount" and
  "50% above its cost". Shown: 50%.
- L1: Mark-sweep "20% off the marked price". Shown: 20%.
- L2: Mark-sweep "40 boxes at the marked price" and "some boxes on sale". Shown: 40.
- L3: Mark-sweep "exactly 25% of its cost for all the boxes". Shown: 25%.
- L4: Mark-sweep the question. **At the END of L4 the choices row pops in** (A 40, B 80, C 120, D 160, E 200); the
  narration does not read them. Poster fallback: ~0.5 s after the choices appear.

## asked (3 lines)
- L0: name line (shared clip). Question card shrinks to the top.
- L1: two box icons side by side: full-price box with a BIG profit bar, sale box with a SMALL profit bar (no numbers yet).
- L2: goal chip "total profit = 25% of total cost"; a "?" badge on a stack of sale boxes: "how many?". Shown: 25%.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## sol1-setup, Solution 1: pick a cost (8 lines). Key visual: price ladder, then equation rows.
- L0: one box with a grey tag "cost = $100"; small note "same cost for every box → any cost works". Shown: 100.
- L1: ladder: `50\% \text{ of } 100 = 50`, `100 + 50 = 150`; green tick "marked $150". Shown: 50, 100, 150.
- L2: `20\% \text{ of } 150 = 30`, `150 - 30 = 120`; purple tick "sale $120" (an arrow down 30 from 150). Shown: 20, 150,
  30, 120.
- L3: profit bars on the ladder: green `150 - 100 = 50`, purple `120 - 100 = 20`. Chips "full: $50 profit",
  "sale: $20 profit". Shown: 50, 20.
- L4: row `40 \times 50 = 2000` (green). Shown: 40, 50, 2000.
- L5: row `n \times 20 = 20n` (purple), label "n sale boxes". Shown: n, 20, 20n.
- L6: goal chip "25% of $100 = $25 a box"; row `\text{boxes} = 40 + n`. Shown: 25, 40 + n.
- L7: row `25(40 + n) = 1000 + 25n` (the 25 travels into the brackets; under it `25 \times 40 = 1000`). Shown: 25, 40,
  1000, 25n.

## sol1-solve (6 lines)
- L0: row `2000 + 20n = 1000 + 25n` (profit on the left, "goal" on the right, labelled). Shown: those terms.
- L1: `1000` and `20n` leave both sides (fade/travel): row `1000 = 5n`. Show the in-between row
  `2000 - 1000 = 25n - 20n` first. Shown: 1000, 20n, 5n.
- L2: `n = 1000 \div 5 = 200` (200 after the short pause), answer badge **E · 200**, chime at the END of the line.
  Strong motion beat. Shown: 1000, 5, 200, E.
- L3: check card: `\text{profit} = 2000 + 20 \times 200 = 6000`. Shown: 2000, 20, 200, 6000.
- L4: `\text{cost} = (40 + 200) \times 100 = 24000` (write 24{,}000). Shown: 40, 200, 100, 24000. Don't show 240 alone (not said).
- L5: `6000 \div 24000 = \tfrac{1}{4} = 25\%` (use `\dfrac{6000}{24000} = \dfrac14`) + green check. Shown: 6000, 24000,
  one quarter, 25%.

## sol2, Solution 2: the balance line (7 lines). Key visual: balance line + tally.
- L0: dashed goal line at $25 profit per box, label "goal line: $25 a box". Shown: 25.
- L1: green full-box bar to $50; the part above the line highlighted: `50 - 25 = 25` "above". Shown: 50, 25.
- L2: purple sale-box bar to $20; the gap below the line highlighted: `25 - 20 = 5` "below". Shown: 20, 5.
- L3: tally chip: `40 \times 25 = 1000` "above the line". Shown: 40, 25, 1000.
- L4: `1000 \div 5 = 200` with a small check "same answer". The tally can drop from 1000 to 0 in ONE move here (200 is
  already revealed; don't count up through choice values). Shown: 5, 1000, 200.
- L5: seesaw: one green box on the left, five purple boxes on the right, level; `25 \div 5 = 5`. Shown: 25, 5 (and "1
  full = 5 sale").
- L6: tag "two kinds, one goal in between → balance". No numbers.

## traps (7 lines, chapter "Common traps"). Red trap cards, one per choice; balance line stays small on the side.
- L0: card A `40`: "equal numbers: 40 full + 40 sale"; `\dfrac{50\% + 20\%}{2} = 35\%`, red "35% ≠ 25%". Shown: A, 40,
  50, 20, 35.
- L1: card B `80`: "25% of the sale price, not the cost". Shown: B, 80, 25%.
- L2: on card B: `25\% \text{ of } 120 = 30`; mini balance line at 30: full `50 - 30 = 20` above, sale `30 - 20 = 10`
  below. Shown: 25, 120, 30, 20, 10.
- L3: `40 \times 20 = 800`, `800 \div 10 = 80`; red strike on "line at 30" (strike the 80 result too). Shown: 40, 20, 800,
  10, 80.
- L4: card C `120`: back on the $25 line: `120 \times 5 = 600`, `1000 - 600 = 400` "still above", red ✗. Shown: C, 120, 5,
  600, 400 (1000 visible on the tally).
- L5: card D `160`: `200 - 40 = 160` with the "− 40" struck in red and the note "200 = sale boxes only". Shown: D, 160, 200,
  40.
- L6: bonus card (no letter): `50\% \text{ up}, 20\% \text{ off} \neq 30\% \text{ up}` (struck "30% up" in red); then
  `\$150 \to \$120`, `120 - 100 = 20` → "20% up". Shown: 50, 20, 30, 120, 20.

## variant (2 lines, chapter "Your turn: a bigger markup")
- L0: new card: "Markup 60% above cost. Sale: 25% off the marked price." Shown: 60, 25.
- L1: card adds "30 boxes sold at full price. Profit = 30% of cost. How many sale boxes?" Shown: 30, 30%.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, variant card visible.

## variant-answer (7 lines, chapter "Bigger markup: the answer")
- L0: ladder again: cost $100, `100 + 60 = 160` green tick "marked $160". Shown: 100, 60, 160.
- L1: `25\% \text{ of } 160 = 40`, `160 - 40 = 120` purple tick "sale $120". Shown: 25, 160, 40, 120.
- L2: profits `160 - 100 = 60`, `120 - 100 = 20`; goal line `30\% \text{ of } 100 = 30`. Shown: 60, 20, 30, 100.
- L3: full above: `60 - 30 = 30`; tally `30 \times 30 = 900`. Shown: 30, 900.
- L4: sale below: `30 - 20 = 10`; `900 \div 10 = 90` (90 after the short pause), green badge **90 sale boxes**, chime at
  the END of the line. Shown: 10, 900, 90.
- L5: `30 \times 60 + 90 \times 20 = 3600` (do not show 1800 separately; it isn't said). Shown: 30, 60, 90, 20, 3600.
- L6: `(30 + 90) \times 100 = 12000` (12{,}000), `\dfrac{3600}{12000} = 30\%` + green check. Shown: 30, 90, 100, 12000,
  3600, 30%.

## recap (3 lines, chapter "Recap")
- L0: card "Pick an easy cost ($100). Find each box's profit." mini price ladder. Shown: 100.
- L1: card "Balance: what's above the goal, the sale boxes take back." mini balance line with up/down arrows.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Run the numbers!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"Up 50%, Then 20% Off"** (alt: "How Many On Sale?").
- Figure: a big gift box (green ribbon) with a price tag "$150" struck through and a purple "SALE −20%" tag, a small
  "25% profit?" chip. Never 200, 120, the $20 profit, or any choice value; no captions, no choice row.

## meta.json text
- **title** (58 chars): `50% Up, 20% Off: How Many on Sale? | AMC 8 Percent Problem`
- **description**:
  ```
  A shop marks gift boxes 50% above cost, sells some at 20% off, and makes exactly 25% profit. How many were on sale?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on percent markup, discount and profit, solved by picking a cost and balancing above and below the profit goal. (Level 5 of 5)
  Vantee solves it two ways, explains every wrong choice, and gives you a bigger-markup variant to try.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `All gift boxes cost a shop the same amount. The shop marks each box 50% above its cost, and on sale days sells boxes at 20% off the marked price. One week it sold 40 boxes at the marked price and some on sale, and its profit was exactly 25% of its cost for all the boxes. How many boxes did it sell on sale? Comment your answer before you watch the solution!`
