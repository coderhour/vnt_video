# Build brief: 2026-12-01-up-down-one-dollar

App-first AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-056` (difficulty 5). Answer **4**
(choice B, index 1). Variant (same story, price at most $400) answer **5**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on and the `captions` map gives the on-screen text. Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No geometric figure.** The bank has no SVG. Visuals: a price-tag "round trip" strip, KaTeX equation rows, a divisor
row of chips, and a perfect-square ladder. Nothing is drawn as a length or area, so there is no off-scale concern; but
**never draw price bars/columns whose heights encode prices** (a bar diagram would invite reading values). Tags only.

Bank prompt (verbatim on the question card): "An item costs a whole number of dollars, at most \(100\). A store raises
its price by \(p\%\), and later lowers the new price by \(p\%\), where \(p\) is a whole number from \(1\) to \(99\). Now
the item costs exactly \(1\) dollar less than at first. How many values of \(p\) are possible?"
Choices (in this order, lettered A–E): 3, 4, 5, 8, 9.

Hook pattern: **real-world setup** with the character Elif (one story line, then the question "Which percents?"). It
makes no size claim, names no method, rules out no choice.

## TTS notes
- `p` and `S` are spoken as letters mid-line ("by p percent", "S times p squared"). No line starts with a bare letter. If
  `--check` hears "pee"/"P" or "ess" oddly, reword minimally ("the percent p") and list the change.
- "p squared over ten thousand" must keep "squared". "twenty-five" in lists must not merge with neighbours.

## Global rules
- **Full question card AND the choice row (A 3, B 4, C 5, D 8, E 9) are on screen by ~8 s** (they appear on question L1,
  "Hi, I'm Vantee."), and stay until try1 ends.
- Never show the count 4, a ✓ on choice B, or the list "10, 20, 25, 50" (as the final kept list) before sol1-solve L6;
  the ✓ on B and "4" only at sol1-solve L9. The pre-pause scenes (intro, question, asked, try1) show no formula, no
  "p²", no 10,000, no divisors, no perfect squares.
- Never show the variant's answer 5, the root 20, p = 5 or $400-as-a-solution before variant-answer. The variant and try2
  cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Fractions with `\dfrac`
  (never `\tfrac`). No chained false equations (each row one true equation).
- `p` and `S` italic in brand secondary `#7b61ff` everywhere.
- Answer reveals (sol1-solve L9, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; correct values use success `#21c45d`.

## Shared visual: the round-trip strip
Three price tags left to right, joined by arrows: tag 1 "$S" (start) → arrow labelled "+p%" (green-ish up arrow) → tag 2
"?" → arrow "−p%" (down arrow, red-ish) → tag 3 "$S − 1". Tags ~260×150 px with a punched hole + string, centred at
y ≈ 330, x ≈ 420 / 960 / 1500. Reuse a 0.55-scale copy at the top (y ≈ 110) in solution scenes.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the round-trip strip, big, with a small "Elif's shop" awning/label over it. Tag 1 shows "$?" (not S yet), tag 3
shows "$? − 1" and a "−$1" red badge pops on "losing one dollar". "Which percents?" pill fades in at line end.
Numbers: 1 only.

### question, 5 lines
Strip shrinks to the top (y ≈ 110); the full prompt card + choice row appear on L1.
- L2: highlight "whole number of dollars, at most 100". Numbers: 100.
- L3: highlight "raises its price by p%" and "lowers the new price by p%".
- L4: highlight "whole number from 1 to 99" and "exactly 1 dollar less". Numbers: 1, 99, 1.
- L5: pulse the choice chips one by one as said: 3, 4, 5, 8, 9.

### asked, 2 lines
Right panel "What we know".
- L1: rows "start price: whole, ≤ $100" and "p: whole, 1 to 99". Numbers: 100, 99.
- L2: row "up p%, then down p% → exactly $1 less". Numbers: 1.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row visible.

### sol1-trip (chapter "Solution 1: the round-trip loss"), 5 lines
Strip at top; tag 1 now reads "$S".
- L1: tag 1 label changes to `S`. No numbers.
- L2: on the up arrow: `\times\left(1+\dfrac{p}{100}\right)`; on the down arrow: `\times\left(1-\dfrac{p}{100}\right)`.
  Numbers: 1, 100.
- L3: row `(1 + x)(1 − x) = 1 − x²` (x in grey, "a number"). Numbers: 1.
- L4: row `\left(\dfrac{p}{100}\right)^2 = \dfrac{p^2}{10000}`. Numbers: 100, 10000.
- L5: row `loss = S \times \dfrac{p^2}{10000}` (boxed). Numbers: 10000.

### sol1-solve, 9 lines
- L1: row `S \times \dfrac{p^2}{10000} = 1`, then below it `S \times p^2 = 10000` (two separate rows). Numbers: 1, 10000.
- L2: rows `S ≤ 100 → p² ≥ 100` and `p ≥ 10`. Numbers: 100, 10.
- L3: row "S whole → p² divides 10000". Numbers: 10000.
- L4: rows `10000 = 100 × 100` and "p² divides 100 × 100 ⇔ p divides 100". Numbers: 10000, 100.
- L5: a row of 9 chips, one per divisor as spoken: 1, 2, 4, 5, 10, 20, 25, 50, 100.
- L6: a bracket "10 to 99" over the chips; 1, 2, 4, 5 dim (tag "p < 10"), 100 dims (tag "p ≤ 99"); 10, 20, 25, 50 turn
  green. Numbers: 10, 99, 20, 25, 50.
- L7: the strip at top fills in: tag 1 `$100`, tag 2 `$110`, arrow 2 label `−$11`, tag 3 `$99`. Numbers: 10, 100, 110,
  11, 99.
- L8: "How many?" over the four green chips; no number yet.
- L9: big `4`, choice B chip turns green with ✓ (motion beat, chime at line end). Numbers: 4.

### sol2 (chapter "Solution 2: square prices"), 7 lines
- L1: rows `S × p × p = 10000` and `100 × 100 = 10000`. Numbers: 10000, 100.
- L2: row `S = \dfrac{100}{p} \times \dfrac{100}{p}` then a purple "perfect square!" tag. Numbers: 100.
- L3: row "100 / p must be whole" with the tag "a non-whole fraction, squared, is never whole". No worked example
  (it would add unsaid numbers). Numbers: 100.
- L4: a ladder of root chips: 1, 2, 4, 5, 10 (tag "√S divides 100, √S ≤ 10"). Numbers: 100, 10, 1, 2, 4, 5.
- L5: root 1 row: `S = 1`, `p = 100` then red tag "p ≤ 99" on it (strike the root-1 chip, not an equation). Numbers: 1,
  100, 99.
- L6: a table, rows appear one at a time: root 2 → $4 → p = 50; root 4 → $16 → p = 25; root 5 → $25 → p = 20; root 10 →
  $100 → p = 10. Numbers: 4, 16, 25, 100, 50, 20, 10.
- L7: "4 again" badge + "When to use it" pill: "the product must hit a perfect square, like 10,000". Numbers: 4, 10000.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its choice letter and value; voiced card full opacity, others dimmed.
- L1 (A, 3): chips 10, 20, 50 with an empty dashed slot where 25 belongs, "25" pops in with tag "not a multiple of 10".
  Numbers: 3, 25, 10.
- L2–L3 (C, 5): mini strip `$1 → $2 → $0` with arrows "+100%" "−100%". L3: tag "$1 less ✓ but p ≤ 99" with p = 100 struck.
  Numbers L2: 5, 100, 1, 2, 0. L3: 1, 100.
- L4–L5 (D, 8): 8 divisor chips 1 … 50. L5: chip 1 → row `S = 10000 ÷ 1 = 10000` (one true equation) with tag "> $100".
  Numbers L4: 8, 100. L5: 1, 10000.
- L6 (E, 9): all 9 divisor chips incl. 100, tag "no limits". Numbers: 9, 100.

### variant (chapter "Your turn: a pricier item"), 2 lines
Variant card: same round-trip strip, tag 1 "$S ≤ $400", tag 3 "$S − 1". L2: "How many values of p?" Numbers: 1, 400.
No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Pricier item: the answer"), 5 lines
- L1: row `S = \left(\dfrac{100}{p}\right)^2`, tag "root divides 100, root 1 out". Numbers: 100, 1.
- L2: row `S ≤ 400 → √S ≤ 20`. Numbers: 400, 20.
- L3: table rows root → p: 2 → 50, 4 → 25, 5 → 20, 10 → 10, 20 → 5 (the root-20 row in a highlight colour as the new
  one). Numbers: 2, 4, 5, 10, 20, 50, 25.
- L4: "How many?" over the table, no number.
- L5: green `5` badge, chime at line end. Numbers: 5.

### recap (chapter "Recap"), 3 lines
- L1: card `up p%, then down p% → loses \dfrac{p^2}{10000} of the price`. Numbers: 10000.
- L2: card "loss = dollars lost → keep whole numbers inside the limits" (no numbers).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you at the checkout!" />`. Full spoken line: "Next time you see a sale
  sign, square the percent in your head. See you at the checkout!"

## Title / thumb candidates (5 pairs)
1. `Up p%, Down p%, Exactly $1 Less? | AMC 8 Percent Problem` (56) / thumb "Where'd $1 Go?" **← picked**
2. `Raise It, Cut It, Lose $1: Which p? | AMC 8 Percent Problem` (59) / "Same %, Both Ways"
3. `Same Percent Up and Down, $1 Gone | AMC 8 Percent Problem` (57) / "Which p Works?"
4. `Price Under $100 Loses Exactly $1 | AMC 8 Percent Problem` (56) / "Up, Then Down…"
5. `Markup Then Markdown: $1 Less? | AMC 8 Percent Problem` (54) / "Count the p's!"
Picked 1 over 2: "Up p%, Down p%" reads as the puzzle at feed size and matches searches like "percent increase then
decrease same percent"; 2 is vaguer. (Avoids the older formula video's "Up 20%, Then Down 20%: Back to Start?" wording.)

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Where'd $1 Go?"**. Figure: the round-trip strip big — tag "$?" → "+p%" → tag
"?" → "−p%" → tag "$? − 1", with a red "−$1" badge. Never 4, no choice row, no divisors, no 10, 20, 25, 50.
