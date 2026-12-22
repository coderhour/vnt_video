# Builder brief: 2026-12-22-marble-pairs-two-red

Question `amc_practice_amc10_mixed_template:c2-057` (AMC 10, level 4, probability). Answer **4/7 = choice E** (index 4).
Variant (5 red, 3 blue, 4 pairs, exactly one blue-blue pair): **3/7**.
Choices on screen: A 1/21, B 2/7, C 8/21, D 3/7, E 4/7.
Contract: `narration.json` (60 lines, `caption_digits: true` + a `captions` map writing fractions as a/b) and `verify.py`
(runs ~6 s: brute force over all 10! drawing orders, all 945 splits and all 210 color strings; asserts every number below).
Hook pattern: **surprise** (assigned; fits: "you always get exactly one more red pair than blue pair" is true and checkable).
Sign-off: "Happy solving!" (recap L2).
Related, not duplicate: `2026-12-14-card-pairs-odd-sums` (parity of mixed pairs, asks how many values) and
`2026-12-15-card-pairs-differ-14` (random pairings of cards). Use a different look (marbles in trays, not cards).

Title: "Pair 10 Marbles: Exactly 2 Red Pairs? | AMC 10 Probability" (58 chars) · **Thumb hook: "Always One Extra?"**
Pairs considered: "Draw Marbles Two at a Time: Two Red Pairs?" / "6 Red, 4 Blue?" (63 chars, too long);
"6 Red, 4 Blue, 5 Pairs: Exactly 2 Red?" / "Always One Extra?"; "Always One More Red Pair?" / "Pair 10 Marbles?" (no search words for
"exactly two" and gives the trick away in the title); "Ten Marbles, Five Pairs, Two Red" / "What Are the Odds?" (flat). Chosen: it carries
"marbles", "pairs", "red", "probability" for search, reads alone in 40 chars, and the surprise thumb shares no key word with it.

## Global look
- Marbles: circles r = 34 with a soft highlight. Marble red `#e0475b`, marble blue `#3b82f6` (keep `#ef4343` for trap cards only,
  so traps don't look like red marbles). Labels inside numbered marbles (sol2) white, ≥ 40 px bold.
- **Tray** = a rounded rectangle 200 × 96 holding 2 marbles side by side; 5 trays in a row, x from 160 to 1240 (gap 20), y ≈ 520.
  Tray tint by kind: red-red pale pink, blue-blue pale blue, mixed pale purple (`#7b61ff` at 15 %), with a small label above it:
  "RR", "BB", "mixed" (≥ 40 px).
- Right panel x 1300–1880 for counters / equation rows; KaTeX ≥ 48 px with `\dfrac`. Keep everything above y ≈ 860.
- Counters "red pairs r · blue pairs b · mixed m" as three chips (pink/blue/purple) whenever a pairing is on screen in intro / sol1-gap / sol1-cases.

## Never show before
- 4/7 as a result: not before `sol1-good` L4 (answer badge E + chime at the END of that line). The choice row may show it in `question` L5.
- 210 not before `sol1-strings` L2; 30 not before `sol1-good` L1; 120 not before `sol1-good` L3.
- 945 not before `sol2-split` L5; 540 not before `sol2-good` L4; 135 only on `sol2-good` L5.
- 10 and 80 (pattern counts of the other mixes) only in `traps` (L1, L3). 270 only on `traps` L8.
- Variant: 56 not before `variant-answer` L1, 24 not before L2, 3/7 not before L3. No choice row for the variant.
- Thumb never shows 4/7 or any choice.

## Scenes
**intro** (figure from frame 0): 6 red + 4 blue loose marbles at top (y ≈ 260), 5 empty trays below. L0: marbles drop into trays
(order: R R | R R | R R | B B | B B) → chips "3 red pairs · 2 blue pairs". L1: STEP (no tween through half-filled trays: swap whole marbles
in two hops) to a second pairing R R | R B | R R | B B | R B → "2 · 1", then a third R B | R B | R R | B R | R B → "1 · 0". Each time a green
"+1" badge links the red chip to the blue chip. ("ALWAYS" in caption is fine.)
**question**: question card (prompt text) on the right / top; the bag (simple rounded sack outline) with 6 red + 4 blue marbles on the left.
L1: two marbles lift out together into tray 1 (one red, one blue, example). L2: five trays fill, "5 pairs" label. L3: highlight "exactly two"
and "both red" (Mark sweep). L4–L5: choice row A–E as `\dfrac` chips.
**asked**: L0 name line. L1: three tray icons side by side labelled "red-red", "blue-blue", "mixed"; then goal chip "exactly 2 red-red pairs"
with small crossed-out "1" and "3" chips ("not one, not three").
**try1**: pause card, `<Countdown seconds={5}>`, the question still visible.
**sol1-gap**: 5 trays with the pairing R R | R B | R R | B B | R B (r = 2, b = 1, m = 2, it is just an example). Right panel rows build:
L1: red row: the 6 red marbles counted: "2 + 2 (red pairs) + 1 + 1 (mixed) = 6" → KaTeX `2r + m = 6` (glow the reds in the trays).
L2: blue row: "2 (blue pair) + 1 + 1 (mixed) = 4" → `2b + m = 4` (glow the blues).
L3: fade the mixed trays (they leave one red + one blue each): label "gap: 6 − 4 = 2" stays "2".
L4: leftover reds (4) vs leftover blues (2): two red marbles left over highlighted → they form exactly 1 extra pair; row `r = b + 1`.
**sol1-cases**: right panel table of the three mixes, one row per line:
L0 "r = 3, b = 2, m = 0" with mini trays RR RR RR BB BB. L1 "r = 2, b = 1, m = 2" (mini RR RR BB RB RB). L2 "r = 1, b = 0, m = 4"
(mini RR RB RB RB RB). Each row sums to 5 pairs. L3: green box around row 2, others dim; label "exactly 2 red pairs ⇔ 1 blue pair + 2 mixed".
**sol1-strings**: a row of 10 spots (squares 80 px) grouped in 5 brackets (pairs 1–2, 3–4, …), spot numbers 1–10 small above.
L0: fill an example string R B | R R | B R | R R | B B (colored dots), brackets under each pair. L1: blank the row, then 4 spots light up blue
one at a time (step through, no smooth slide); row `\dfrac{10\times9\times8\times7}{24}`. L2: "= 210 patterns"; small note "all equally likely".
**sol1-good**: 5 tray slots (empty, labels only). L0: a "BB" label steps through the 5 slots (dot to dot, faint ghosts, counter ×5).
L1: in the 4 remaining slots, the 2 "mixed" labels step through the 6 choices (small 2×3 grid of mini slot strips works too), counter ×6;
the other 2 slots become "RR"; row "5 × 6 = 30". L2: each mixed tray flips RB ↔ BR (two flips) → "2 × 2 = 4". L3: row "30 × 4 = 120".
L4: row `\dfrac{120}{210} = \dfrac{4}{7}`; answer badge "E · 4/7"; chime at the END of the line.
**sol2-split**: the 10 marbles numbered R1…R6 (red), B1…B4 (blue). L1: they drop into 5 trays (a split). L2: two different drawing orders
(trays shuffled, a pair swapped inside its tray) both arrow into the same split: "same split" ✓ (no numbers here). L3: R1 sends 9 thin arrows
to the 9 others → "9". L4: the next unpaired marble: 7, then 5, 3, 1 appear one by one. L5: row "9 × 7 × 5 × 3 × 1 = 945".
**sol2-good**: L0: target chip "2 mixed + 1 BB + 2 RR". L1: two reds glow (R2, R5) → `\dfrac{6\times5}{2} = 15`. L2: two blues glow (B1, B3)
→ `\dfrac{4\times3}{2} = 6`. L3: two small matchings side by side (R2–B1, R5–B3 | R2–B3, R5–B1) "2"; then the 3 ways to pair R1, R3, R4, R6
as minis "3"; B2–B4 "1". L4: row "15 × 6 × 2 × 3 = 540" (no "× 1": the voice doesn't say it). L5: row
`\dfrac{540}{945} = \dfrac{540 \div 135}{945 \div 135} = \dfrac{4}{7}` with a green check. L6: tip chips: "every marble different → pair them up",
"only colors matter → color patterns".
**traps**: red-edged cards, one per choice (with the choice letter + value):
A (L0–L1): mini RR RR RR BB BB; "choose 2 BB trays of 5: 10" → `\dfrac{10}{210} = \dfrac{1}{21}` "3 red pairs, not 2".
C (L2–L4): mini RR RB RB RB RB; "5 × 2⁴ = 5 × 16 = 80" → `\dfrac{80}{210} = \dfrac{8}{21}` "1 red pair, not 2".
Check row (L5): "10 + 120 + 80 = 210 ✓" (120 in green).
D (L6): `1 - \dfrac{4}{7} = \dfrac{3}{7}` "the chance of NOT 2 red pairs".
B (L7–L8): "15 × 6 × 3 = 270 (forgot × 2)" → `\dfrac{270}{945} = \dfrac{2}{7}`.
**variant**: card: 5 red + 3 blue marbles, 4 trays; "exactly one pair both blue?" (Mark sweep on "both blue").
**try2**: pause card, `<Countdown seconds={5}>`, variant card still visible.
**variant-answer**: L0: row "5 − 3 = 2 → r = b + 1"; b = 1 → "r = 2, m = 1"; trays RR RR BB RB. L1: 8 spots, 3 light up blue;
`\dfrac{8\times7\times6}{6} = 56`. L2: "4 × 3 × 2 = 24" (BB slot ×4, mixed slot ×3, flip ×2). L3: `\dfrac{24}{56} = \dfrac{3}{7}` badge.
**recap**: key sentence card "Count what each kind of pair uses up: 2r + m = 6, 2b + m = 4 → r = b + 1". Last line:
`<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Thumb (`Thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook **"Always One Extra?"** at 96 px ("One Extra" in purple or red accent). Figure: 6 red + 4 blue marbles big
(r ≈ 48) above a row of 5 trays; first two trays filled red-red, the rest holding grey "?" marbles; a small "+1" badge on the red side.
No fraction, no choice row, no captions.
