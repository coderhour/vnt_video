# Builder brief: 2026-12-21-pairs-product-100

Question `amc_practice_amc10_mock_test_template:c2-070` (AMC 10, level 5). Answer **255 (C)**. Variant answer **81**.
`verify.py` asserts every number below. 60 lines, about 5–5.5 min. Hook pattern: trap-first (260 = halving the ordered count).
App-first: `meta.json` has `"mp4": "pending"`; no full render unless asked.

## Global rules
- Never show 255 (or chip C highlighted) before `sol1-case2` L9 ("...is two hundred fifty-five. The answer is C!").
  No running counter that passes 245/250/255/260.
- Never show 520 as a result (the table total) before `sol2-partners` L7. 520 may appear only as choice E before that.
- Never show 81 before `variant-sol` L6. Never show 95 before `sol1-case1` L9, and never show 160 before `sol1-case2` L8.
- 260 is said in the hook: show it in red with a cross ("Think it's 260?"). That is the trap, not the answer, so it's fine.
- Line numbers are 1-based within each scene. Math as KaTeX ≥ 48 px. Stage above y ≈ 860.
- Spoken "a times b" = `ab` or `a \times b`; "x y" = `xy`. Colours: twos = secondary `#7b61ff` (purple), fives = primary
  `#0cc281` (green-teal); traps red `#ef4343`; working pairs / checks success `#21c45d`.
- Factor tokens: draw "2" and "5" as small round coins (purple 2s, teal 5s). They are the main visual: a product "needs"
  two purple 2 coins and two teal 5 coins (a 2×2 slot rack labelled `100 = 2 \times 2 \times 5 \times 5`). Reuse the rack in every scene.

## Scenes

**intro** (chapter "The question", ≤ 8 s). Frame 0: two number cards `a` and `b` (each card reads "1 – 100"), between them
`a \times b`, then "÷ 100 ?". L1: a big red `260` with a ✗ stamp and the text "Think it's 260?" (hook). L2: the 260 fades; the
empty factor rack `2\;2\;5\;5` appears under the product. No sample pair that works shown yet.

**question**. Full question card by about 8 s: "How many pairs of integers a < b with 1 ≤ a < b ≤ 100 have a product ab divisible
by 100?" L3–L4: choice row A 245 · B 250 · C 255 · D 260 · E 520 (A–C appear on L3, D–E on L4).

**name**: "Hi, I'm Vantee." (shared clip). Keep the question visible.

**asked**.
- L1: chips "a < b" → "different numbers", "(3, 7) = (7, 3): counts once".
- L2: `100 = 2 \times 2 \times 5 \times 5`, and the rack: 2 purple slots + 2 teal slots, "a × b must fill all four".
- L3: `20 \times 5 = 100`: coins fly from 20 (2, 2, 5) and from 5 (5) into the rack, all 4 slots filled, green ✓.
- L4: `10 \times 15 = 150`: 10 gives (2, 5), 15 gives (5): one purple slot stays empty (red outline), red ✗ "only one 2".

**try1**: pause card, `<Countdown seconds={5}>`, the question still visible.

**sol1-case1** (chapter "Solution 1: follow the fives").
- L1: rack, the two teal 5 slots glow. Tag "follow the fives".
- L2: two branch cards: "Case 1: both multiples of 5" and "Case 2: only one multiple of 5".
- L3: Case 1 card: `a = 5x,\; b = 5y`. The two 5 slots fill (one from each).
- L4: `ab = 25xy`; `1 \le x < y \le 20`; tag "xy needs two 2s". (100 = 5 × 20 is why x, y stop at 20: show `100 \div 5 = 20` small.)
- L5: `\dfrac{20 \times 19}{2} = 190` pairs (label "all pairs x < y").
- L6: number strip 1–20; the 10 odd numbers (1, 3, …, 19) highlighted; `\dbinom{10}{2} = 45`, written as `\dfrac{10 \times 9}{2} = 45`
  (preferred: no binomial notation), red tag "odd × odd: no 2s".
- L7: on the same strip, 2, 6, 10, 14, 18 highlighted in a second colour, tag "exactly one 2".
- L8: `10 \times 5 = 50`, red tag "odd × one-2: only one 2".
- L9: `190 - 45 - 50 = 95` (first time 95 appears). Green box "Case 1: 95".
  (Why it's complete, for the builder: any pair with a multiple of 4, or two numbers that each have a 2, works. Not spoken; don't add.)

**sol1-case2**.
- L1: Case 2 card. Rack: both teal 5 slots must come from ONE number (draw both coins leaving the same card).
- L2: four chips `25, 50, 75, 100` (the multiples of 25).
- L3: "partner: not a multiple of 5"; `100 - 20 = 80`.
- L4: chips 25 and 75 tagged "odd"; the purple 2-slots must come from the partner: "partner: multiple of 4".
- L5: `25 - 5 = 20` ("25 multiples of 4, minus 5 multiples of 20: 20, 40, 60, 80, 100"); write "20 each" under 25 and 75.
- L6: chip 50 = `2 \times 25` (one purple coin already in); "partner: even, not a multiple of 5": `50 - 10 = 40`.
- L7: chip 100: rack already full; "all 80 partners".
- L8: `20 + 20 + 40 + 80 = 160` (first time 160 appears). Green box "Case 2: 160".
  (Each such pair counts once: only one number in it is a multiple of 5. Optional small note "no pair counted twice".)
- L9: `95 + 160 = 255`, choice C glows, success colour. Chime at the END of the line.

**sol2-partners** (chapter "Solution 2: count partners").
- L1: title card "partners, then fix".
- L2: `30 = 2 \times 3 \times 5`: coins 2 and 5 go into the rack; one 2-slot and one 5-slot stay empty (outlined).
- L3: "partner must be a multiple of 10": strip 10, 20, …, 100 (10 chips) with "10 partners".
- L4: 3 × 3 table. Columns = twos `0, 1, 2` (purple header "twos"), rows = fives `0, 1, 2` (teal header "fives"), top-left (0, 0).
  Header note "count up to two of each". Each box will show "count × partners". Empty boxes on L4.
- L5: box (twos 0, fives 0) fills: `40 \times 1 = 40`, example chips "1, 3, 7, 9…".
- L6: box (twos 2, fives 0) fills: `20 \times 4 = 80`, example chips "4, 8".
- L7: the other 7 boxes fill one at a time (quick sweep), then the total. Final table (verify.py `table`):

  | fives \ twos | 0 | 1 | 2 |
  |---|---|---|---|
  | 0 | 40 × 1 = 40 | 20 × 2 = 40 | 20 × 4 = 80 |
  | 1 | 8 × 5 = 40 | 4 × 10 = 40 | 4 × 20 = 80 |
  | 2 | 2 × 25 = 50 | 1 × 50 = 50 | 1 × 100 = 100 |

  Sum row: `40+40+80+40+40+80+50+50+100 = 520` (first time 520 is a result). Keep the table compact (fits x 980–1880 or centred
  above y 860; each box's text ≥ 48 px for the product, the "count × partners" may be 40 px if needed only if it still reads; prefer
  showing just the product big and "count × partners" small underneath).
  The box for 30 is (twos 1, fives 1): 4 numbers (10, 30, 70, 90), 10 partners each; link the L3 example to that box with a brief glow.

**sol2-fix**.
- L1: arrow chips "(30, 10)" and "(10, 30)": same pair, counted twice.
- L2: chip "(10, 10)": self-pair (not allowed, since a < b).
- L3: `n \times n`: rack needs 2, 2, 5, 5 → n needs one 2 and one 5.
- L4: strip 10, 20, …, 100: "10 self-pairs".
- L5: `520 - 10 = 510`, then `510 \div 2 = 255` (green). (On screen, two rows: subtract first, then halve.)
- L6: tip card "Partners easy to count? Count them all, then fix order and doubles."

**traps** (chapter "Common traps"). Red trap cards, each with its arithmetic:
- L1: E: `520` = ordered total: "each pair × 2 + 10 self-pairs" (e.g. `2 \times 255 + 10 = 520`).
- L2: D: `520 \div 2 = 260` ✗.
- L3: under D: "self-pairs counted once, not twice": `(520 - 10) \div 2` correct beside it in green. The hook's red 260 chip can return here.
- L4: B: `520 \div 2 - 10 = 250` ✗.
- L5: A: `(520 - 10) \div 2 - 10 = 245` ✗ ("took away 10 twice").

**variant** (chapter "Your turn: a variant"). Card: "1 ≤ a < b ≤ 36. How many pairs have ab divisible by 36?"

**try2**: pause card, `<Countdown seconds={5}>`, variant still visible.

**variant-sol**.
- L1: `36 = 2 \times 2 \times 3 \times 3`; rack with two purple 2 slots and two 3 slots (use a third colour for 3s, e.g. orange
  `#f59e0b`). Tag "follow the threes".
- L2: `a = 3x,\; b = 3y`, `1 \le x < y \le 12`, "xy needs two 2s".
- L3: `\dfrac{12 \times 11}{2} = 66`; `66 - 15 - 18 = 33` (15 = `\dfrac{6 \times 5}{2}` odd pairs; 18 = `6 \times 3`: six odd numbers
  times 2, 6, 10). Show 15 and 18 with these small labels.
- L4: chips `9, 18, 27, 36`; "partner: not a multiple of 3" (24 numbers).
- L5: under the chips: 6, 12, 6, 24 (9 and 27 → multiples of 4 with no 3: 4, 8, 16, 20, 28, 32; 18 → even, no 3; 36 → any of the 24).
  `6 + 12 + 6 + 24 = 48`.
- L6: `33 + 48 = 81` (first time 81 appears). Chime at line end.

**recap** (chapter "Recap").
- L1: question card mini + "255 pairs".
- L2: rule card: "Split 100 into 2·2·5·5. Count who brings each piece. Fix order and doubles last."
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
- Chip "AMC 10 Practice".
- Hook (96 px): **"Think It's 260?"** with 260 in red (shares no key word with the title "ab Divisible by 100: How Many Pairs? | AMC 10 Number Theory").
- Figure: the two number cards `a` and `b` ("1 – 100") with a big `a \times b` and "÷ 100" under it, plus the empty factor rack
  (two purple 2 coins, two teal 5 coins as outlined empty slots). No 255, no table total, no choice row.

## Title pairs considered
1. "ab Divisible by 100: How Many Pairs? | AMC 10 Number Theory" (59) + thumb "Think It's 260?" (chosen)
2. "Think It's 260? Count the Pairs | AMC 10 Number Theory" + "a × b ÷ 100?" (260 means nothing before the viewer sees the question)
3. "Two Numbers, Product a Multiple of 100 | AMC 10 Counting" + "Halve First?" (weaker search words)
4. "Pairs Whose Product Hits 100 | AMC 10 Number Theory" + "Think It's 260?" ("hits 100" is vague: reads as "equals 100")
5. "The 260 Trap in Counting Pairs | AMC 10 Number Theory" + "Halve It?" (the hook is a trap name, not the puzzle)
Chose 1 over 2: the title is exactly what a parent or kid would search for ("ab divisible by 100", "how many pairs"), and the
thumbnail carries the trap-first hook, so the two together give the puzzle plus the trap without repeating words.
