# Builder brief: 2026-12-22-heads-tails-gap

Question `amc_practice_amc10_counting_template:c5-124` (AMC 10, level 4). Ten fair coins; D = |heads − tails|; E[D] = 315/128, choice C.
Hook pattern: surprise. Sign-off: "See you at the next one!" (`SignOff text="See you at the next one!"`).
Variant: 8 coins → 35/16. Checks: `verify.py` (brute force over all 1024 strings, both methods, every trap total).

## Packaging
- Title: "10 Coin Flips: Expected Heads-Tails Gap | AMC 10 Probability" (60 chars).
  Pairs considered: (1) "10 Coin Flips: Expected Heads-Tails Gap" / "How Lopsided?" (2) "Heads Minus Tails, 10 Flips: Expected Gap?" / "Average Gap?" (63 chars, too long)
  (3) "10 Coins: How Lopsided Do Heads and Tails Get?" / "Guess the Gap" (67 chars, too long) (4) "Ten Coins, One Gap: Its Average?" / "Heads vs Tails" (no "expected", fails the query test)
  (5) "10 Coin Flips: Expected Gap?" / "Tie or Lopsided?" (loses "heads tails"). (1) won because it hits the searches "expected value coin flips AMC 10" and "heads minus tails 10 coins" and fits 60.
- **Thumb** (`Thumb` on `ThumbFrame`, chip "AMC 10 Practice"): hook **"How Lopsided?"** at 96 px (shares no word with the title).
  Figure: a row of 10 big coins (two rows of 5 if needed for size), 6 green "H" coins and 4 purple "T" coins mixed (H T H H T H T H H T),
  and under them a bracket/bar labelled "D = ?" in red. No answer, no fractions, no choices.

## Global rules
- Line indices below are 0-based. Apart from the choice row, never show 315/128 as a result, or mark choice C, before sol1-answer L1; show 2520 no earlier than sol1-sum L8 ("Double it…"); and show 630/256 no earlier than sol2-ties L6.
- Variant: show 140/64 no earlier than variant-sol L2, and 35/16 no earlier than L3.
- Coin colours: heads = primary #0cc281 with "H", tails = secondary #7b61ff with "T". Gap / D in red #ef4343 only in traps and thumb; otherwise dark text.
- Pascal's row 10: 1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1 (sum 1024). Middle numbers of rows 0,2,4,6,8: 1, 2, 6, 20, 70 (row 10's 252 in the hook).

## Scenes
**intro** (figure from frame 0): 10 coins in a row, 5 H + 5 T. L0: label "5–5 tie: the most likely result"; a small bar chart of row 10 counts (11 bars, k = 0..10, heights ∝ 1,10,45,...,252,...) with the 252 bar highlighted. L1: show "252 / 1024" next to "< 256 / 1024 = 1/4" (tex `\dfrac{252}{1024} < \dfrac{256}{1024} = \dfrac14`).
**question**: full question card by ~8 s: "Ten fair coins are flipped. Let D = |number of heads − number of tails|. What is the expected value of D?" + choice row A 315/256, B 63/32, C 315/128, D 5/2, E 315/64 (`\dfrac`, ≥ 48 px). L0 name line. Highlight each choice as it is read (L4: A, B; L5: C, D, E).
**asked**: L0: 10 coins 6 H + 4 T, a bracket "6 − 4 = 2 → D = 2". L1: text "Expected value = average D over many rounds of 10 flips".
**try1**: pause card, `<Countdown seconds={5}>`, question still visible.

**sol1-table** (chapter Solution 1: Make a Table): build a table with columns "heads k", "gap |2k − 10|", "ways C(10,k)", rows k = 0..10 (11 rows; keep compact, ≥ 40 px rows; it may sit left with a work panel right).
L0 the heads column fills 0..10. L1 "tails = 10 − k". L2 gap column fills 10, 8, 6, 4, 2, 0, 2, 4, 6, 8, 10; flash k=0 → 10 and k=5 → 0. L3 small Pascal's triangle rows 0–10 to the side (or inset), row 10 highlighted. L4 ways column fills 1,10,45,120,210,252,210,120,45,10,1 as spoken. L5 "total = 2¹⁰ = 1024" under the ways column.
**sol1-sum**: L0 link rows k=4 and k=6 (both gap 2) with a mirror arc; fade-mirror the whole table across the k=5 row. L1 k=5 row greys out ("gap 0 → adds 0"). L2 bracket the k = 6..10 rows, label "this side, then × 2". L3–L6 a product column appears row by row: 2×210=420, 4×120=480, 6×45=270, 8×10=80, 10×1=10 (L6 shows both k=9 and k=10). L7 sum "420+480+270+80+10 = 1260". L8 "× 2 = 2520".
**sol1-answer**: L0 `E[D] = \dfrac{2520}{1024}`. L1 `÷8 → \dfrac{315}{128}`. L2 answer badge on choice C (chime at END of line), "≈ just under 2½" as `\dfrac{315}{128} < \dfrac52`.

**sol2-steps** (chapter Solution 2: Watch the Ties): a number line of the gap 0..6 (gap, not signed score) with a token.
L0 coins flip one at a time (small strip on top). L1 token at 3, two arrows to 4 and 2, each labelled "½". L2 "average: (4 + 2) ÷ 2 = 3 → no change". L3 token at 0, a single arrow to 1 labelled "always". L4 rule card: "average gap grows only at a tie: +1 each time". L5 a strip of 10 flip slots (flip 1..10) with a "tie before this flip?" chance box above each.
**sol2-ties**: L0 boxes above flips 2,4,6,8,10 (after 1,3,5,7,9 flips: odd) turn grey "0"; boxes above flips 1,3,5,7,9 stay open, labelled "after 0 / 2 / 4 / 6 / 8 flips". L1 first box "1". L2 second box "2/4" with HT, TH shown. L3 Pascal's triangle rows 0–8 with middle numbers 1, 2, 6, 20, 70 circled. L4 boxes fill 6/16, 20/64, 70/256. L5 converted row `\dfrac{256+128+96+80+70}{256}`. L6 `= \dfrac{630}{256}`. L7 `= \dfrac{315}{128}` + "same answer!" check. L8 a small "pick this when…" card: flips one at a time / huge table.

**traps** (chapter Common traps): five cards, each a total over 1024 against "ours: 2520".
L0 header "our total: 2520 / 1024". L1–L2 card A: `\dfrac{315}{256} = \dfrac{1260}{1024}` "half" — show the two ways: |heads − 5| (6 heads → 1, half of D = 2) and "1260 not doubled". L3 card E: `\dfrac{315}{64} = \dfrac{5040}{1024}` "× 2 too many". L4 card B: `\dfrac{63}{32} = \dfrac{2016}{1024}` ≠ 2520. L5 card D: `\dfrac52 = \dfrac{2560}{1024}`, "2560 − 2520 = 40 too many". All wrong cards red X; C card green.

**variant** (chapter Your turn: a variant): card "8 fair coins. D = |heads − tails|. E[D] = ?". **try2**: pause card, `<Countdown seconds={5}>`.
**variant-sol**: L0 strip of 8 flip slots; slots 2,4,6,8 grey 0; open slots 1,3,5,7. L1 fill 1, 2/4, 6/16, 20/64. L2 `\dfrac{64+32+24+20}{64} = \dfrac{140}{64}`. L3 `= \dfrac{35}{16}` (chime at end), small note "table: 560/256 = 35/16".

**recap** (chapter Recap): L0 mini table icon + "gaps × Pascal ways, symmetry, ÷ total". L1 "expected gap = expected number of ties before the last flip". L2 `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
