# Builder brief: 2026-12-22-third-plus-fifth-divisor

Question `amc_practice_amc10_number_theory_template:c3-024` (AMC 10, level 4). n has exactly 6 divisors
d1<...<d6 and d3 + d5 = 42; sum of all n? Answer **350 = choice D** (n = 76, 99, 175). Variant: d3 + d5 = 30 → **177** (50, 52, 75).
60 lines. Hook pattern: surprise. Sign-off: "Keep that pencil moving!". `verify.py` asserts everything below.
Choices row (KaTeX): A 175 · B 251 · C 274 · D 350 · E 857.

## Global rules
- Never show 350 (or D marked correct) before sol1-total line 1. The values 76, 99, 175 are first spoken in sol1-total
  (L0 as 4×19, 9×11, 25×7; L1 as numbers): before that, show only the (p, q) pairs and "n = p²q" products unevaluated.
- Never show 177 / 50 / 52 / 75 before variant-solve.
- Symbols: always p = the squared prime, q = the single prime (colours: p purple `#7b61ff`, q green `#0cc281`). Keep these fixed in every scene.
- Divisor lists are horizontal rows of 6 rounded boxes labelled d₁…d₆ above them (small grey labels), d₃ and d₅ boxes outlined amber/primary when "third plus fifth" is said.

## Scenes
**intro** (figure from frame 0): two rows of divisor boxes: `12: 1 2 3 4 6 12` and `20: 1 2 4 5 10 20`, with "12 = 4 × 3", "20 = 4 × 5" at left.
L0: both rows on screen. L1: highlight the 3rd box of each: 12's is 3 (the other prime, green), 20's is 4 (= 2², purple). Small tags under: "the prime 3" / "2 squared".
**question**: question card (KaTeX of the prompt) + choices row, up by line 1. L3: underline "d₃ + d₅ = 42". L4: underline "sum of all possible values".
**asked**: compact goal panel: six boxes d₁..d₆, d₃ and d₅ outlined, "d₃ + d₅ = 42", "add up every n".
**try1**: pause card, question still visible, `<Countdown seconds={5}>`.

**shapes** (chapter "Six divisors: two shapes"):
L1: rule "n = p^a q^b ⇒ (a+1)(b+1) divisors"; "6 = 6" → p⁵, "6 = 3 × 2" → p²q (two branches).
L2: both shapes as cards. L3: p⁵ list `1, p, p², p³, p⁴, p⁵`, d₃ = p², d₅ = p⁴ outlined.
L4: table p=2: 4 + 16 = 20; p=3: 9 + 81 = 90; red "42 skipped" between them; p⁵ card greys out, p²q card glows.

**sol1-grid** (chapter "Solution 1: where does q sit?"), the key visual of the video:
2-row grid (cells ~200×110, centred, top y≈300, bottom y≈450): top `1 | p | p²`, bottom `q | pq | p²q`.
L1: arrows → along each row ("grows"). L2: q cell lifts out as a green chip.
L3: a number line below (y≈680) with ticks 1, p, p² (p, p² purple); three slot markers ① before p, ② between p and p², ③ after p².
Do NOT place the q chip in a spot until each spot scene starts (step chip from slot to slot, no smooth glide through the axis).

**sol1-spot1**: q chip drops into slot ①. L0: the 6-box ordered list `1, q, p, pq, p², n`. L1: d₃ = p, d₅ = p² outlined → "p + p² = 42".
L2: mini table p=5 → 30, p=7 → 56, "p = 6 → 42, not prime" with red ✗. Grey the spot.
**sol1-spot2**: chip to slot ②. L1: list `1, p, q, p², pq, n`. L2: "q + pq = q(p + 1) = 42" (show both forms, factored second).
L3: "q > p ⇒ p(p + 1) < 42": 2·3 = 6, 3·4 = 12, 5·6 = 30 ✓, 7·8 = 56 ✗ → p ∈ {2, 3, 5}.
L4: p=2: 3q = 42 → q = 14 ✗ (not prime); p=3: 4q = 42 → ✗ (not whole).
L5: p=5: 6q = 42 → q = 7 ✓; number line check 5 < 7 < 25 green; small tag "n = 5²·7" (the value 175 appears in sol1-total L0/L1).
**sol1-spot3**: chip to slot ③. L0: list `1, p, p², q, pq, n`. L1: "p² + pq = p(p + q) = 42". L2: "p² < 42 ⇒ p ∈ {2, 3, 5}".
L3: p=2: p + q = 21 → q = 19, check 19 > 4 ✓. L4: p=3: p + q = 14 → q = 11, 11 > 9 ✓. L5: p=5: "42 ÷ 5 ✗".
**sol1-total**: L0: three result cards "4 × 19", "9 × 11", "25 × 7". L1: they turn into 76, 99, 175; sum "76 + 99 + 175 = 350"; Answer badge 350 + choice D highlighted; chime at END of L1.

**sol2** (chapter "Solution 2: factor 42"):
L0: three product forms side by side: spot ① p(p+1), spot ② q(p+1), spot ③ p(p+q).
L1: factor-pair list 1×42, 2×21, 3×14, 6×7 (build one per spoken pair).
L2: spot ① row: 6×7 circled "in a row", p = 6 ✗. L3: spot ② row: 7×6 → q = 7, p = 5 ✓.
L4: spot ③ row: 2×21 → p=2, q=19 ✓ and 3×14 → p=3, q=11 ✓.
L5: trap row in red: 3×14 as q(p+1) → q = 3, p = 13; number line 3 < 13 so q is in spot ①, not ② → red "wrong spot" stamp.
L6: tip pill "Few factor pairs → factor first".

**traps** (chapter "Common traps"): one red card per line, each with its sum:
A: 175 = 76 + 99 ("spot ③ only"). B: 251 = 76 + 175 ("missed 99"). C: 274 = 99 + 175 ("missed 76").
E: 857 = 350 + 507, 507 = 13² × 3. L4: list of 507: `1, 3, 13, 39, 169, 507`, d₃ = 13, d₅ = 169 outlined, "13 + 169 ≠ 42" (do not print 182: it isn't spoken).

**variant** (chapter "Your turn: a variant"): same 6-box row with "d₃ + d₅ = 30", "sum of all n?". **try2**: pause card `seconds={5}`.
**variant-solve**: reuse the number line + q chip.
L0: p⁵: 20, 90 ✗. L1: slot ①: p + p² = 30 → p = 5. L2: q = 2 or 3 (both before 5): n = 25·2 = 50, 25·3 = 75 (show both products).
L3: slot ②: p(p+1) < 30 ⇒ p ∈ {2,3}: 3q = 30 → q = 10 ✗; 4q = 30 ✗. L4: slot ③: p=2: 2 + q = 15 → q = 13 > 4 ✓, n = 4·13 = 52.
L5: p=3: 3 + q = 10 → q = 7 < 9 ✗ wrong spot; p=5: 5 + q = 6 → q = 1 ✗. L6: 50 + 52 + 75 = 177 answer badge, chime at end.

**recap** (chapter "Recap"): the grid + number line with three slots as a summary card; L0 key sentence; L1 "p²q: q has 3 spots → try each, check the order".
L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook **"Think It's 175?"** (175 in red, 96 px). Figure: the 6 divisor boxes d₁…d₆ big,
with d₃ and d₅ boxes outlined and "d₃ + d₅ = 42" below; contents of the boxes shown as "?" (no real divisors, no 350).
Title (meta): "3rd + 5th Divisor = 42: Find Every n | AMC 10 Number Theory": thumb hook shares no word with it.
Title pairs considered: (1) chosen; (2) "Not 175! Six Divisors, Third + Fifth = 42" / "Where Does q Sit?"; (3) "Same Shape, Different Order: d3 + d5 = 42" / "Find Every n";
(4) "Six Divisors, Three Hidden Answers" / "d3 + d5 = 42" (gives the count away); (5) "Where Does the Prime q Sit? Divisors = 42" / "Think It's 175?".
(1) beat (2): the numbers 3rd/5th/42 make the puzzle readable in ~37 chars, and the "175?" trap lives on the thumb instead of repeating in the title.

## meta.json
Description has a "CHAPTERS" placeholder line: replace with tts.py's chapter list.
