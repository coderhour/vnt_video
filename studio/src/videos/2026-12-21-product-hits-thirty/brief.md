# Builder brief: 2026-12-21-product-hits-thirty

Question `amc_practice_amc10_mixed_template:c4-117` (AMC 10, level 5): how many 3-element subsets of {1, 2, …, 30} have a
product divisible by 30? Choices A 406, B 441, **C 1285** (correct_index 2), D 1341, E 2775. Answer **1285 (C)**.
Variant (3 numbers from 1 to 10, product divisible by 30) answer **34**.
Contract: `narration.json` (60 lines, `caption_digits: true` + a `captions` map: keep both) + `verify.py` (brute force over
all C(30,3) triples, asserts every number below). Don't change maths or meaning.
Hook pattern: **real-world setup** (30 raffle tickets, grab three). Sign-off: `<SignOff text="Keep that pencil moving!" />`
on recap L3. App-first: `meta.json` has `"mp4": "pending"` (no full render).
Related older video: `2026-12-14-pairs-product-six` (AMC 8, pairs, multiple of 6, casework). This one is the 3-prime,
7-term inclusion-exclusion version; different look (Venn diagram is the star).

## Global rules
- Line numbers are 1-based within each scene (L1 = first line).
- Never highlight choice C, or show 1285 outside the choice row, before `sol1-answer` L1.
- Never show 2775 as a loser count (outside the choice row) before `sol1-middle` L4.
- Never show 2719 or 1341 as an intermediate result. On `sol1-pairs` L5 the row is `3619 − 900` with NO result;
  on `sol1-middle` L4 it extends to `3619 − 900 + 56 = 2775`.
- Never show 34 before `variant-sol` L6; never show 86 before L6 either.
- Variant 0 for the middle appears only on `variant-sol` L5.
- Math as KaTeX ≥ 48 px. Write "n choose 3" on screen as `\binom{n}{3}` (big, `\dbinom`). Stage above y ≈ 860.
- The Venn diagram is schematic (three equal circles); region sizes are NOT to scale. Don't scale circles by counts.

## Shared visuals
**Ticket grid** (intro → sol1-piles): 30 ticket cards, 6 columns × 5 rows, numbers 1–30 left-to-right, top-to-bottom.
Card 110 × 80, gap 16; grid top-left (120, 150) → spans x 120–870, y 150–630. Right panel x 1000–1880 for rows.
**Venn diagram** (sol1-double → sol2-outer): three equal circles r = 210, centers
- "no 2" (left, primary green `#0cc281` outline): (560, 370)
- "no 3" (right, secondary purple `#7b61ff`): (840, 370)
- "no 5" (bottom, amber or blue, NOT red): (700, 610)
Labels "no 2", "no 3", "no 5" (≥ 48 px) outside each circle: left of (330, 200), right of (1070, 200), below (700, 840)
→ keep the "no 5" label at y ≤ 850 (move it beside the circle at (960, 800) if it collides with captions).
Region label spots (sol2): center (700, 450); no2∩no3 only (700, 270); no2∩no5 only (575, 540); no3∩no5 only (825, 540);
no 2 only (440, 330); no 3 only (960, 330); no 5 only (700, 720). Right panel rows at x ≥ 1080.

## Scenes
**intro** (L1–2, ≤ 8 s): ticket grid on screen from frame 0. L1: a hand/arrow pulls three tickets — use 5, 6, 7 (they lift and
glow). L2: a product bubble "5 × 6 × 7 = ?" (no value yet) and the text "multiple of 30?". Do NOT show 210 here.
**question** (L1–3): full question card at top (KaTeX: "How many 3-element subsets of \{1,2,3,\ldots,30\} have a product
divisible by 30?"), up by L1. L2–3: choice row A 406 · B 441 · C 1285 · D 1341 · E 2775 (choices B–E appear with their spoken word).
**name** (L1): "Hi, I'm Vantee." Question + choices stay.
**asked** (L1–3): L1 chips "order doesn't matter", "no repeats". L2 big row `30 = 2 × 3 × 5`; three slots "needs a 2 · a 3 · a 5".
L3 ticket 6 with two badges "2" and "3" sliding into the 2 and 3 slots.
**try1**: pause card, `<Countdown seconds={5}>`, question + choice row visible.

**sol1-total** (chapter "Solution 1: count the losers"): L1 three slots filling 30, 29, 28. L2 a small strip of the six orders
of one example {5, 6, 7} (5 6 7, 5 7 6, 6 5 7, 6 7 5, 7 5 6, 7 6 5) → "÷ 6". L3 row `\dbinom{30}{3} = \dfrac{30·29·28}{6} = 4060`,
total pinned as a chip "All grabs: 4060" in the top-right corner for the rest of solution 1.
**sol1-flip**: L1 the three slots 2 / 3 / 5 with "?" each. L2 big red heading "LOSES = missing a 2, OR a 3, OR a 5".
L3 row `winners = 4060 − losers`.
**sol1-piles** (ticket grid back): L1 even tickets fade to grey → 15 odd tickets stay bright ("no 2": 15 numbers).
L2 row `\dbinom{15}{3} = \dfrac{15·14·13}{6} = 455`. L3 reset, grey the 10 multiples of 3 (3, 6, …, 30) → 20 left;
row `\dbinom{20}{3} = 1140`. L4 reset, grey the 6 multiples of 5 → 24 left; row `\dbinom{24}{3} = 2024`.
Keep the three pile rows stacked on the right panel (labelled "no 2", "no 3", "no 5").
**sol1-double**: Venn diagram draws in (grid out). Put 455 / 1140 / 2024 as labels near each circle's outer label.
L1 row `455 + 1140 + 2024 = 3619`. L2 a token "{1, 5, 7}" lands in the no2∩no3 lens (outside "no 5"), the lens flashes,
and a "counted ×2" tag appears.
**sol1-pairs**: L1–2 a strip of 1–6 with 1 and 5 highlighted, then "× 5 blocks" → "10 numbers"; row `\dbinom{10}{3} = 120`,
the no2∩no3 lens tints. L3 strip 1–10 with 1, 3, 7, 9 highlighted, "× 3 blocks" → "12 numbers", row `\dbinom{12}{3} = 220`,
no2∩no5 lens tints. L4 strip 1–15 with 1, 2, 4, 7, 8, 11, 13, 14 highlighted, "× 2 blocks" → "16 numbers",
row `\dbinom{16}{3} = 560`, no3∩no5 lens tints. L5 row `3619 − 900` (900 = 120 + 220 + 560 shown as a small sum above it),
NO result (see global rules).
**sol1-middle**: L1 center region pulses. L2 the 8 numbers 1, 7, 11, 13, 17, 19, 23, 29 appear one by one in a row.
L3 row `\dbinom{8}{3} = 56`; a tally beside the center: "+3 (piles) −3 (overlaps) = 0". L4 row extends to
`3619 − 900 + 56 = 2775`, label "losers".
**sol1-answer**: L1 row `4060 − 2775 = 1285` (1285 appears on the spoken number, after the pause). L2 choice C highlighted green,
`Answer` reveal with chime at the END of L2. Strongest motion beat.

**sol2** (chapter "Solution 2: fill the Venn diagram"): clean Venn, all regions empty. Fill region labels at the spots above:
L2 center 56. L3 top lens `120 − 56 = 64` (64 in the lens). L4 lower-left lens `220 − 56 = 164`. L5 lower-right lens
`560 − 56 = 504`.
**sol2-outer**: L1 no-2-only region: row `455 − 64 − 164 − 56 = 171` (the three inner pieces of the "no 2" circle flash
as they're subtracted). L2 `1140 − 64 − 504 − 56 = 516`. L3 `2024 − 164 − 504 − 56 = 1300`. L4 all seven labels pulse,
row `56 + 64 + 164 + 504 + 171 + 516 + 1300 = 2775` (if too wide, two rows: `788 + 1987 = 2775` with the groups
56+64+164+504 = 788 and 171+516+1300 = 1987). L5 a small card "see every piece · check the signs".

**traps** (chapter "Common traps"): one red-edged card per choice, each with its sum:
- L1–2 **A 406**: `\dbinom{29}{2} = \dfrac{29·28}{2} = 406` "only grabs with 30". L2 counter-example card:
  `5 × 6 × 7 = 210 = 30 × 7` ✓ with "no 30!".
- L3 **B 441**: `4060 − 3619 = 441` "double counts never fixed" (point at a lens).
- L4 **D 1341**: `4060 − (3619 − 900) = 1341` "middle never added back" (center region empty/greyed).
- L5 **E 2775**: `2775 = losers` "forgot to subtract from 4060".

**variant** (chapter "Your turn: a variant"): L1 ticket grid of 1–10 (one row of 10, or 5 × 2). L2 question card
"3 numbers from 1 to 10: product divisible by 30?" No choices.
**try2**: pause card, `<Countdown seconds={5}>`.
**variant-sol**: small Venn on the left (same layout scaled 0.7), rows on the right.
L1 `\dbinom{10}{3} = 120`. L2 three rows: no 2: 5 numbers (1, 3, 5, 7, 9) → `\dbinom{5}{3}=10`; no 3: 7 numbers
(1, 2, 4, 5, 7, 8, 10) → 35; no 5: 8 numbers (1, 2, 3, 4, 6, 7, 8, 9) → 56. L3 no2∩no3: {1, 5, 7} → 1.
L4 no2∩no5: {1, 3, 7, 9} → 4; no3∩no5: {1, 2, 4, 7, 8} → 10. L5 middle {1, 7} → `\dbinom{2}{3} = 0` (the center stays empty,
a big "0"). L6 `101 − 15 + 0 = 86`, then `120 − 86 = 34` with a green answer badge, chime at line end.
(101 = 10 + 35 + 56, 15 = 1 + 4 + 10: show these small sums above the row.)

**recap** (chapter "Recap"): L1 card "Product needs several primes → count the grabs that MISS one".
L2 four steps as chips: "+ piles", "− overlaps", "+ middle", "total − losers". L3 `<SignOff start={at(scene, 2, 0.1)}
text="Keep that pencil moving!" />`.

## Thumb (`Thumb` export, `ThumbFrame`)
Chip "AMC 10 Practice". Hook (96 px): "Think It's **406**?" with 406 in red `#ef4343`. Figure: the 6 × 5 ticket grid big on the
right half, tickets 5, 6, 7 lifted and glowing green, ticket 30 circled in red with a "?" tag. No answer, no captions,
no choice row, no 210.
Title chosen: "Pick 3 of 1–30: Product Divisible by 30? | AMC 10 Counting" (58 chars). Thumb hook shares no key word.
Pairs considered: (1) chosen + "Think It's 406?"; (2) "Three Numbers, Product Divisible by 30? | AMC 10 Counting" + "Need the 30 Ticket?";
(3) "Think It's 406? Products Divisible by 30 | AMC 10 Counting" + "Count the Losers"; (4) "Grab 3 Tickets: Is the Product a
Multiple of 30? | AMC 10" + "2, 3 AND 5?"; (5) "Why Adding the Piles Fails | AMC 10 Inclusion-Exclusion" + "Missing a 2, 3 or 5?".
(1) beat (3): the title holds the whole puzzle in search words ("Product Divisible by 30", "AMC 10 Counting") while the thumb
carries the trap; (3) puts the trap in both and the thumb gives away the method.
