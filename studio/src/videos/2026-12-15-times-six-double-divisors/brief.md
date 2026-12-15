# Builder brief: 2026-12-15-times-six-double-divisors

Question `amc_practice_amc10_number_theory_template:c4-110` (AMC 10, level 5): d(m) = number of positive divisors of m.
For how many positive integers n ≤ 1000 is d(6n) = 2d(n)? Choices **A 47** · B 55 · C 66 · D 83 · E 138 (correct_index 0).
Key: n = 2^a·3^b·m with gcd(m,6)=1 → (a+2)(b+2) = 2(a+1)(b+1) ⇔ ab = 2 → n = 12m (m ≤ 83) or 18m (m ≤ 55), m prime to 6: 28 + 19 = 47.
`verify.py` asserts every number below (brute force to 1000/3000, growth factors, both counts, traps, variant). 60 narration lines.
Hook pattern: **real-world setup** (assigned; fits: Maya's house number 12 → 72).
App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4 (user: no mp4 yet, vnt export only).
Sign-off: "Keep that pencil moving!" (`<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`).

Title: "Times 6, Divisors Double: How Many? | AMC 10 Number Theory" (58 chars). Thumb hook: **"Think It's 83?"** (83 in red).
Pairs considered: (1) "Times 6, Divisors Double: How Many?" / "Think It's 83?" (chosen); (2) "12 Has 6 Divisors, 72 Has 12. Who Else?" / "Count Them ALL"
(62 chars, too long, and the same "X has N divisors. Who else?" shape as sibling eight-times-divisors); (3) "Multiply by 6, Double the Divisors" / "How Many n?";
(4) "d(6n) = 2d(n): Count Them All" / "Double It?"; (5) "Think It's 83? Divisor Doubling" / "Times Six?".
(1) beat (3): it states the whole puzzle in plain words and ends on the question, and its thumb names the real trap (83 = every 12m)
with no shared word. Query test: "AMC 10 number of divisors problem", "divisor count doubles", "d(6n) = 2d(n)": all in title / first 3 description lines.

## Global rules
- Never show **47** as a result, a sum or highlighted before `answer` line 0 (it appears only as choice A in the question / choice row).
- Never show 28 + 19 summed before `answer` line 0. 28 appears first on `sol1-count` line 5, 19 on line 7.
- Never show 20 + 8 = 28 (variant answer) before `variant-sol` line 3.
- 66 is never derived anywhere; never put 66 near a count.
- Every spoken number/expression on screen on its line; LaTeX on screen, words in the voice. Use `\dfrac` for fractions (≥ 48 px).
- Colors: twos = primary `#0cc281` family (green), threes = secondary `#7b61ff` (purple), m / "rest" = grey `#888`. Keep this
  coding everywhere (grid columns, exponents a / b, the 12m / 18m tags). Traps red `#ef4343`, correct `#21c45d`.

## Core visual: the divisor grid (reuse in intro, sol1, Thumb)
A divisor of 2^a·3^b is a column (power of 2) × a row (power of 3). Draw a table of rounded cells:
- 12 = 2²·3: columns headed 1, 2, 4 (green headers), rows headed 1, 3 (purple headers); cells 1 2 4 / 3 6 12 → 6 cells.
- 72 = 2³·3²: columns 1, 2, 4, 8; rows 1, 3, 9; cells 1 2 4 8 / 3 6 12 24 / 9 18 36 72 → 12 cells.
Animate ×6 as the 12-grid gaining ONE new column (8 → cells 8, 24) and ONE new row (9 → cells 9, 18, 36, 72), new cells pop in
one by one (never a smooth stretch). Cell size ~110 px, gap 14 px, numbers ≥ 52 px. Both grids must be exact; the counts 6 and 12 shown as badges.

## Scenes

**intro** (chapter "The question", 2 lines, ≤ 8 s; figure on screen from frame 0)
- Frame 0: a small house icon with door plate "12" (left, ~x 300), and the 12-grid (3×2) at center-right. Badge "6 divisors".
- L0: badge "d(12) = 6" lands.
- L1: "×6" arrow from the house plate to "72"; grid grows to 4×3 (new column + new row pop in); badge "d(72) = 12", then a green
  "×2" tag between the badges ("exactly double").

**question**
- L0: card top: "d(m) = number of positive divisors of m" (Tex).
- L1: full question in Tex: "For how many positive integers n ≤ 1000 is d(6n) = 2·d(n)?" (full question card up by ~8–10 s).
- L2: choice row (`Choices`, Tex): A 47 · B 55 · C 66 · D 83 · E 138, each lit as spoken. No choice highlighted.
- L3: name line; keep card.

**asked**
- L0: highlight "6n" and "2·d(n)" with `Mark`; side note "×6 ⇒ divisor count ×2".
- L1: small chip "n = 12 ✓ (6 → 12)" and highlight "n ≤ 1000" ("count every n").

**try1**: pause card, `<Countdown seconds={5}>`, question + choices still visible.

**sol1-setup** (chapter "Solution 1: Growth factors")
- L0: strategy pill "Split n: twos · threes · the rest".
- L1: Tex row `n = 2^{a}\cdot 3^{b}\cdot m` with 2^a green, 3^b purple, m grey; note under m: "no factor 2 or 3".
- L2: three "picker" boxes: "power of 2" (green), "power of 3" (purple), "divisor of m" (grey).
- L3: under the boxes: `a+1`, `b+1`, `d(m)` joined by ×; row `d(n) = (a+1)(b+1)\,d(m)`.
- L4: row `6n = 2^{a+1}\cdot 3^{b+1}\cdot m` then `d(6n) = (a+2)(b+2)\,d(m)`; the +1s flash.
- L5: d(m) in both rows gets a grey "unchanged" box (do not strike it through, it is not cancelled yet; just mark it "same").
  Text "only 2s and 3s can double it".

**sol1-factors**
- L0: header "growth factor of the twos part = (a+2)/(a+1)". A table with columns a = 0, 1, 2, 3, 4 (fill per line, not all at once).
- L1: a = 0 column: "1 → 2 choices", factor `2` (green). Small reminder: the 12-grid with 0 twos would be one column → two columns.
- L2: next to it: "×2 × (threes factor > 1) > 2" in red, "too much"; text "a ≥ 1 and b ≥ 1".
- L3: a = 1: "2 → 3", `\dfrac{3}{2}`; a = 2: "3 → 4", `\dfrac{4}{3}`.
- L4: a = 3: `\dfrac54`, a = 4: `\dfrac65`, "…" with a down arrow "smaller".
- L5: big row `\dfrac{3}{2}\times\dfrac{4}{3} = 2` ✓ (green). Link to intro: on the 12-grid, the column count 3→4 (4/3) and row count
  2→3 (3/2) labelled (12 = 2²·3¹: a = 2, b = 1).
- L6: `\dfrac32\times\dfrac32=\dfrac94 > 2` (red "too big").
- L7: `\dfrac43\times\dfrac43=\dfrac{16}{9} < 2` (red "too small"; label "largest without 3/2"). Optionally a faint row
  `\dfrac32\times\dfrac54=\dfrac{15}{8}<2` to show 4/3 is the only partner (no voice needed; it's true).
- L8: boxed result "{a, b} = {1, 2}".

**sol1-count**
- L0: green-purple tag `a=2,\ b=1:\ n = 12m` (12 = 2²·3).
- L1: `12m \le 1000 \Rightarrow m \le 83` (small note `12\times83=996`, `12\times84=1008`).
- L2: example in red: "m = 2 → 24 = 2³·3, a changes" (just the visual idea; no divisor counts here).
- L3: number strip 1…18 in 3 rows of 6 (rows 1–6, 7–12, 13–18); cells 1, 5, 7, 11, 13, 17 green, the rest faint. Label "6k ± 1".
- L4: bracket each row: "2 per block of 6".
- L5: compact bar "1 … 78" = 13 blocks × 2 = 26 ("13 × 2 = 26"), then tail cells 79 80 81 82 83 with 79 and 83 green →
  "26 + 2 = **28**" (keep 28 on screen in a "12m: 28" chip, top-left of a results panel).
- L6: tag `a=1,\ b=2:\ n = 18m`, `18m \le 1000 \Rightarrow m \le 55` (`18\times55=990`, `18\times56=1008`).
- L7: "1 … 54" = 9 blocks × 2 = 18, tail cell 55 green (55 = 54 + 1) → "18 + 1 = **19**"; chip "18m: 19" under the 28 chip.

**answer** (1 line, strong motion beat)
- Note "12m: 2² · 3¹ … 18m: 2¹ · 3² → no overlap". Then `28 + 19 = 47`, `Answer` badge "A  47", chime at END of line, light confetti.

**sol2-algebra** (chapter "Solution 2: Algebra and inclusion-exclusion")
- L0: strategy pill "Let algebra find the exponents".
- L1: `(a+2)(b+2) = 2(a+1)(b+1)`.
- L2: left expands: `ab + 2a + 2b + 4`.
- L3: right expands: `2ab + 2a + 2b + 2`.
- L4: `\cancel` BOTH 2a terms and BOTH 2b terms (every cancelled term struck), move: `4 - 2 = 2ab - ab` → `ab = 2` boxed;
  show the in-between row `ab + 4 = 2ab + 2` before `ab = 2`. Then "{a, b} = {1, 2}".

**sol2-count**
- L0: Venn-ish strip or row `83`.
- L1: `83 - 41 - 27` with labels "even ⌊83/2⌋ = 41", "×3 ⌊83/3⌋ = 27".
- L2: `+ 13` ("×6, removed twice", ⌊83/6⌋ = 13) → `= 28`.
- L3: `55 - 27 - 18 + 9 = 19` (one row; check it fits before x ≈ 1880).
- L4: `28 + 19 = 47` (green).
- L5: pill "pick it when the fractions are hard to compare".

**traps** (chapter "Common traps"; red cards, one per choice)
- L0: card "D 83": "every 12m, m = 1…83" (83 terms).
- L1: "24 = 12 × 2 = 2³·3 → d(24) = 8" (optional mini grid 4×2).
- L2: "144 = 6 × 24 = 2⁴·3² → d(144) = 15 ≠ 16" (red ≠). Mini grid 5×3 = 15.
- L3: card "B 55": "every 18m, m = 1…55" + "missing the 12m family".
- L4: card "E 138": "83 + 55 = 138", "any m".
- L5: "36 = 12 × 3 = 18 × 2" with both tags, "counted twice".
- L6: card "C 66": "> 28 + 19 = 47: every n is in one of the two lists". (47 may be shown here; it's after the reveal.)

**variant** (chapter "Your turn: a variant")
- L0: card: "For how many n ≤ 1000 is d(10n) = 2·d(n)?" (no choices).
**try2**: pause card, `<Countdown seconds={5}>`, variant visible.
**variant-sol**
- L0: `10 = 2 \cdot 5`, `n = 2^a\cdot 5^b\cdot m` (2s green, 5s orange or purple), `ab = 2`.
- L1: `n = 20m,\ m \le 50` and `n = 50m,\ m \le 20` (20 = 2²·5, 50 = 2·5²).
- L2: number strip 1–10 with 1, 3, 7, 9 green ("no 2, no 5").
- L3: `5 \times 4 = 20`, `2 \times 4 = 8`, `20 + 8 = 28` (green, chime at end).

**recap** (chapter "Recap")
- L0: card "×6 only touches the 2s and the 3s" (the grid growing one column + one row as a small icon).
- L1: "Write the rule in those exponents → ab = 2. Count the leftover m carefully."
- L2: `SignOff` "Keep that pencil moving!".

## Thumb (`<slug>-thumb`, `ThumbFrame`)
- Chip "AMC 10 Practice". Hook 96 px: "Think It's **83**?" with 83 in red `#ef4343`.
- Figure: the 12-grid (3×2, cells 1 2 4 / 3 6 12) → bold "×6" arrow → the 72-grid (4×3), the new column + row tinted green/purple;
  small badges "6" and "12" under them. Big and clean, no answer (no 47), no captions, no choice row.
