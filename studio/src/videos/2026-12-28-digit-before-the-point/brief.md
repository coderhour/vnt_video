# Build brief: 2026-12-28-digit-before-the-point

Question `amc_practice_amc10_algebra_template:c6-108` (AMC 10, level 4, no bank figure). 58 lines. Answer **C = 3** (index 2). Variant ⌊(5+√24)^2027⌋ → **9**.
Prompt (verbatim): "What is the units digit of \(\left\lfloor(2+\sqrt3)^{2026}\right\rfloor\)? (Here \(\lfloor y\rfloor\) is the greatest integer less than or equal to \(y\).)"
Choices: A \(1\), B \(2\), C \(3\), D \(4\), E \(9\).
Core trick: add the conjugate power (2−√3)^n to get a whole number, find its units digit (cycle 2, 4, 4), subtract 1.
Parent: `2026-12-25-just-below-whole-power` (power 2024). Reuse its layout; its brief and Composition describe the shared scenes.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed within a scene. 1920x1080, badge **"AMC 10-style · Level 4"**.

## What differs from the parent (leftovers to hunt for)
- Power **2026** = 3 × **675** + **1** (parent 2024 = 3 × 674 + 2). It matches power **1**, not power 2. The cubes make power **2025**, not 2022.
- The question uses **floor brackets ⌊ ⌋**; show them wherever the question is written. Say "floor", not "greatest integer not larger than".
- Choice E is **9**, not 5. Its story is new (chop first, two lines, L1–L2 of traps). There is no "adding one" story.
- The intro is one line and a new hook. The tenth power is gone everywhere: no 524174, no 524173.99…, no "millionths", no tick card for it.
- Solution 2 ends with one extra factor 2+√3 (parent: the square 7+4√3), so the doubled whole part is **4 + 10c**, not 14 + 10c.
- Variant: 5+√24, power 2027, sum 10, digits 2, 0, 8, 0 (parent: 4+√15, power 2025, sum 8).
- Sign-off text "See you at the next one!".

## Global rules
- Colours: big twin 2+√3 green #0cc281, little twin 2−√3 purple #7b61ff, the twin sum dark #333333, traps red #ef4343.
- "Twin sum" on screen: T_n = (2+√3)^n + (2−√3)^n. The voice never says T; label it "twin sum" first.
- Decimals are never spoken; they are side notes (3.73…, ≈ 0.27, ≈ 13.93). Use "≈" or "…", never "=".
- Maths >= 48 px, `\dfrac` not `\frac`, longest row ends before x = 1880, stage above y = 860.
- Both pauses `Countdown seconds={5}` with the question card visible. Chime at the END of each answer line.

## Not on screen too early
- The words "just below" and any ".99…" / "13.93": not before sol1-tiny L2.
- 3 or choice C marked as the answer: not before sol1-finish L3. The 3 in `asked` L0 is the floor of 2+√3: label it "floor of 2+√3", never tick it.
- 4 not marked right or wrong before sol1-finish L2. Nothing about 3^2026 or 9 before traps L1.
- Variant: no 0 as a units digit before variant-solve L2, no 9 as the answer before L4.

## Scenes
- **intro** L0: from frame 0 (2+√3)^{2026} large (label "a giant power"), under it a strip "… ▢ ▢ ▢ [?] . ▢ ▢" with the box before the point in green. Side note 2+√3 ≈ 3.73 on "a bit under 4".
- **question** (full card from the start of the scene): the prompt with the brackets, the definition line, and choices 1, 2, 3, 4, 9. L0 highlights the power. L1 highlights "units digit", then the brackets and "greatest integer less than or equal to". L2 name line, nothing new.
- **asked** L0: number line 3 to 4, dot at 3.73 (73% of the way), arrow left to 3; row ⌊2+√3⌋ = 3. L1: "3.73…" with ".73…" chopped off, then the intro strip with pill "find this digit".
- **try1**: pause.
- **sol1-twin** (as parent) L0: 2+√3 and its mirror 2−√3, sign highlighted. L1: +√3 and −√3 struck, = 4.
  L2: (2+√3)² = 4 + 4√3 + 3 = 7 + 4√3 and (2−√3)² = 4 − 4√3 + 3 = 7 − 4√3. L3: ±4√3 struck, = 14.
  L4: (2+√3)^n = p + q√3, (2−√3)^n = p − q√3, ±q√3 struck; on "whole" the box "twin sum = 2p, a whole number".
- **sol1-tiny** (5 lines) L0: 1 < √3 < 2, then 0 < 2−√3 < 1 (≈ 0.27). L1: shrinking purple bars to scale for powers 1, 2, 3: 0.268, 0.072, 0.019 of a unit bar; note "never 0".
  L2: (2+√3)^n = twin sum − (2−√3)^n; number line W−1 to W, dot a small way left of W (gap "tiny", note "not to scale").
  L3: arrow from the dot down to W−1; box "floor = twin sum − 1" (keep through sol1-finish). L4: (2+√3)² = 7 + 4√3 ≈ 13.93, twin sum 14, chop → 13 = 14 − 1 ✓.
- **sol1-rule** (as parent) L0: "units digit of the twin sum for power 2026?". L1: a = 2+√3, b = 2−√3; a+b = 4; ab = 2² − (√3)² = 4 − 3 = 1.
  L2: 4(aⁿ + bⁿ) = (a + b)(aⁿ + bⁿ). L3: = aⁿ⁺¹ + bⁿ⁺¹ + ab·aⁿ⁻¹ + ab·bⁿ⁻¹, first pair "next", second pair "one before", ab = 1 over each ab. L4: boxed "next = 4 × this − one before".
- **sol1-list** (as parent): table n = 0…5 over 2, 4, 14, 52, 194, 724. L0: columns 0 and 1, with 1 + 1 under column 0. L1: 4·4 − 2 = 14.
  L2: 4·14 − 4 = 52, 4·52 − 14 = 194, 4·194 − 52 = 724, each on its number. L3: units digits lit, brackets under (2, 4, 4) twice. L4: arrows from two neighbours to the next digit; the pair (2, 4) at n = 0, 1 and n = 3, 4 glows alike.
- **sol1-finish** L0: 2026 = 3 × 675 + 1. L1: mini table remainder 0 → 2, 1 → 4, 2 → 4, remainder **1** lit; "twin sum = …4". L2: number line …3 | …4, dot just left of …4, "−1" arrow. L3: 4 − 1 = 3, choice C green, chime.
- **sol2-cube** (as parent) L0: (2+√3)³. L1: (7+4√3)(2+√3) = 14 + 7√3 + 8√3 + 12 = 26 + 15√3. L2: = 1 + 25 + 15√3. L3: = 1 + 5(5 + 3√3), 5 + 3√3 in a "block" box, note "block = whole + whole·√3".
  L4: (1 + 5B)(1 + 5C) = 1 + 5B + 5C + 25BC = 1 + 5(B + C + 5BC), the last bracket boxed "a block".
- **sol2-power** L0: 3 × 675 = 2025; (2+√3)^2025 = 1 + 5 × block. L1: 2025 + 1 = 2026; (1 + 5 × block)(2 + √3) = 2 + √3 + 5(c + d√3), "c, d whole numbers".
  L2: twin row 2 − √3 + 5(c − d√3); strike both pairs of √3 terms. L3: sum = 4 + 10c, "4" and "10c" each on their words. L4: "…4", then 4 − 1 = 3, tick on C. L5: card "When to pick it: small power = 1 + 5 × block".
- **traps**: red cards.
  - L0 D "4": twin sum …4, the giant's dot just left of it.
  - L1 E "9": ⌊2+√3⌋ = 3, then 3^2026; endings of 3¹, 3², 3³, 3⁴: 3, 9, 7, 1, repeat; 2026 = 4 × 506 + 2 → 9.
  - L2 E, two rows: chop first 3² = 9 ✗; chop last ⌊(2+√3)²⌋ = ⌊13.93…⌋ = 13 ✓.
  - L3 A "1": 2025 = 3 × 675, remainder 0 → twin sum …2, 2 − 1 = 1; "power 2025, not 2026".
  - L4 B "2": 4 − 2 = 2; gap bracket "< 1", so one step only.
  Only D has a bank note. The others are "what you'd get if" stories: don't call them common mistakes.
- **variant**: card ⌊(5+√24)^{2027}⌋, changed numbers highlighted on L0, "units digit?" on L1. **try2**: pause, the variant visible.
- **variant-solve** L0: 4 < √24 < 5 (16 < 24 < 25), so 0 < 5−√24 < 1. L1: sum 10; product 5² − 24 = 25 − 24 = 1. L2: "next = 10 × this − one before"; n = 0…3: 2, 10, 98 (= 10·10 − 2), 970 (= 10·98 − 10), each on its number.
  L3: add columns n = 4, 5: 9602, 95050; units digits 2, 0, 8, 0, 2, 0, the pair (2, 0) glows twice; "odd power → 0". L4: 2027 odd → …0; a small check "970 − 1 = 969"; then "…0 − 1 = …9", chime.
- **recap** L0: 2+√3 and 2−√3 joined by "+" → "whole number". L1: 0 < twin < 1, dot just below the sum, "−1" step. L2: `<SignOff text="See you at the next one!" />` at 0.1 into the line.

## Thumb
Chip "AMC 10 Practice". Hook **"Just Before the Point"** ("Point" red); it shares no key word with the title "Floor of (2+√3)^2026: Last Digit?".
Figure: (2+√3)^{2026} very large; below it a strip "…", 4 grey blank boxes, the last one big with a red outline and "?", then a decimal point. No digits after the point, no nines, no 3 or 4, no choices.

## As built
Composition.tsx is the parent's with new scenes for intro, question (floor brackets + definition line), asked, traps (E card swaps to the chop-first/chop-last rows on L2; 4 cards: D, E, A, B), variant and variant-solve (6 columns n = 0..5). All reveals use words.json (`cue` throws on a missing phrase).
