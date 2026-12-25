# Builder brief: 2026-12-25-fifty-thirty-remainder

Question id: `amc_practice_amc10_algebra_template:c2-045` (AMC 10, level 4)
Prompt: When \(x^{50}+x^{30}\) is divided by \(x^2-2x+1\), the remainder is \(ax+b\). What is \(b\)?
Choices: A −80, B −79, C −78, D 2, E 78. Answer **−78 (choice C)**; the full remainder is 80x − 78.
Variant: x^40 − x^10, same divisor → remainder 30x − 30, **b = −30**.
Core trick: the divisor is the perfect square (x−1)²; put x = 1 + t and keep only the constant and t terms.

`verify.py` asserts every number. Contract: `narration.json` (chapters: The question / Solution 1 / Solution 2 / Common traps / Your turn / Recap).
App-first: meta has `"mp4": "pending"`; do NOT render an mp4. Replace the `CHAPTERS` line in meta.json with tts.py's chapter lines.
Hook pattern: **guess first** ("positive or negative?"), as assigned. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
Captions: per-line overrides in `narration.json` `captions` carry the maths forms. If a line is reworded for TTS, update its caption key too.

Title + thumb pairs:
1. CHOSEN "x⁵⁰ + x³⁰, Divided: Find the Remainder | AMC 10 Algebra" / **"Plus or Minus?"**
2. "Divide Two Giant Powers in Your Head | AMC 10 Polynomials" / "No Long Division?"
3. "2 or −78? Find b in the Remainder | AMC 10 Algebra" / "Spot b"
4. "A 50th Power, Two Terms Left Over | AMC 10 Algebra" / "What Survives?"
5. "The Perfect Square Shortcut for x⁵⁰ | AMC 10 Algebra" / "Call It t"
(1) beats (2): it carries the exact expression and the search word "remainder", and the thumb adds the guess without sharing a word or giving the method.

## Global rules
- Before s1-answer L3, −78 appears only in the neutral choice row (question L3, try1). No highlight on C earlier. "80x" first appears at s1-answer L2.
- `(x-1)^2` first appears at s2-shift L0: never in the intro, question, try1, or thumb (it is the key insight).
- In the variant, 30x appears at variant-sol L1 and −30 at L3, never earlier.
- Say "leaves" → draw an arrow with the label "leaves". Never write x^2 = 2x − 1 (false): write `x^2 → 2x − 1` with a "swap" label. No \equiv or "mod".
- Colors: x-part = violet #7b61ff, plain number (b) = teal #0cc281, whole divisors that drop out = grey, traps red #ef4343, final answer green #21c45d with ✓.
- Kept rows stay in one column; one idea per row; KaTeX ≥ 48 px; stage above y ≈ 860; rows end before x ≈ 1880.

## Figure A: the division bar (intro, question, try1, variant)
Rounded card, x 260–1660, y 200–420. Top row `x^{50}+x^{30}` (110 px, centered at (960, 270)); below it `\div\;(x^2-2x+1)` (72 px, y 370).
Arrow down to a leftover chip at (960, 560): `a x + b`, with b in a teal box holding a "?".

## Scenes
**intro** Figure A complete from frame 0. L0 the b box pulses on "called b". L1 two equal neutral pills "positive ?" / "negative ?" at (700, 740) and (1220, 740); neither highlighted.

**question** Full question card up at once: "When x^{50}+x^{30} is divided by x^2-2x+1, the remainder is ax+b. What is b?" L0 underline `x^{50}+x^{30}`. L1 underline the divisor. L2 underline `ax+b`, then box b. L3 choices A–E enter in order as spoken, neutral. L4 no change.

**asked** L0 17 dots in three rows of five plus 2 leftover dots; `17 = 3·5 + 2`. L1 the same shape below: `x^{50}+x^{30} = (x^2-2x+1)·(\text{something}) + (ax+b)`, colors lined up with 5 ↔ divisor and 2 ↔ leftover. L2 a ghost `x^2` in the leftover is crossed out, tag "could take out more"; b boxed.

**try1** PauseCard, `Countdown seconds={5}`, question and choices visible.

**s1-swap** L0 `x^2` alone with "leaves ?". L1 `x^2 = (x^2-2x+1) + (2x-1)`; show −2x with +2x and +1 with −1 pairing off so the equality is checkable. L2 the divisor part turns grey and drops; swap card `x^2 → 2x-1`, which docks top right (x 1400–1840, y 100–200) until the end of s1-pattern.

**s1-climb** Left, a ladder table (power | leaves), rows from the top: x^2 | 2x−1; x^3; x^4 (empty until filled). Working on the right.
L0 `x^3 = x·x^2 → x(2x-1) = 2x^2 - x`, small grey note "x copies of the divisor drop out". L1 `2x^2 → 2(2x-1) = 4x-2`. L2 `4x - 2 - x = 3x-2`, fills row x^3. L3 working `x(3x-2) = 3x^2-2x → (6x-3)-2x = 4x-3`, fills row x^4.

**s1-pattern** L0 highlight 2,3,4 (violet) beside the powers and 1,2,3 (teal) as "one less"; a pattern row `x^n → nx-(n-1)` may appear at the line end. L1 `x^{10} → 10x-9`, tag "test one climb". L2 `x(10x-9) = 10x^2-9x`. L3 `10(2x-1) - 9x = 20x-10-9x = 11x-10`. L4 on-screen general version, small but ≥ 48 px: `n(2x-1)-(n-1)x = (n+1)x-n`, with a tag "any power n"; ladder arrow continues down.

**s1-answer** L0 `x^{50} → 50x-49`. L1 under it, columns aligned, `x^{30} → 30x-29`. L2 sum line, x column only: `80x`, the number slot is an empty box. L3 `-49-29`, then at the spoken number −78 fills the box and choice C turns green ✓ (the scene's strong beat, chime at line END). The intro's "negative ?" pill returns with ✓.

**s2-shift** L0 `x^2-2x+1 = (x-1)(x-1) = (x-1)^2`. L1 `t = x-1`, then `x = 1+t`. L2 `(x-1)^2` morphs to `t^2`.

**s2-pick** L0 a row of brackets `(1+t)(1+t)(1+t)…(1+t)`, brace "50 brackets": draw 5 brackets, "…", then 1; total width under 1500 px, y ≈ 260. L1 one marker per bracket flips between 1 and t; a tray labelled "add up every way" below. L2 all markers on 1 → tray `1`. L3 ONE t marker steps bracket by bracket with a ×50 counter → tray `+ 50t`. L4 markers on two t's, "t·t = t^2" chip; tray `+ (\text{multiples of } t^2)` turns grey and drops.

**s2-back** L0 `x^{50} → 1+50t`, `x^{30} → 1+30t` (note under the second: "30 brackets"). L1 sum `2+80t`, red-outline tag "still in t". L2 `80t = 80(x-1) = 80x-80`. L3 `2+80x-80 = 80x-78`, box −78 ✓, soft chime at line END. L4 tip card "perfect-square divisor → rename".

**traps** Left panel pinned: L0 `x = 1:\; 1-2+1 = 0`. L1 `1^{50}+1^{30} = 0·(\text{something}) + a·1+b`, then `a+b = 2`. Right: the wrong choices, one card per line, red ✗ at each line's end.
L2 D 2: `80 + (-78) = 2` labelled "a + b". L3 A −80: `80(x-1) = 80x-80`, the lost "+ 2" in dashed red. L4 B −79: `1-80 = -79`, beside it `(1+1)-80 = -78`. L5 E 78: `80+78 = 158 ≠ 2`.

**variant** Figure A with `x^{40}-x^{10}` over the same divisor, leftover `ax+b`, minus sign highlighted at L0. L1 b box pulses. No working shown.
**try2** PauseCard, `Countdown seconds={5}`, variant card visible.

**variant-sol** L0 `x^{40} → 40x-39` and `x^{10} → 10x-9`, columns aligned. L1 `(40x-39)-(10x-9)`, x column `30x`, number slot empty. L2 `-(-9) = +9`. L3 `-39+9 = -30` on the spoken number, green ✓, chime at line END. L4 `x=1:\; 1-1 = 0` and `30·1-30 = 0`.

**recap** L0 `(x-1)^2 → t^2`, `t = x-1`. L1 `2+80t + (\text{multiples of } t^2)`: the last part fades; then `→ 80x-78`. L2 SignOff.

## Thumb (`ThumbFrame`)
Chip "AMC 10 Practice". Hook lines "Plus or" / "Minus?" at 96 px, "Minus?" in red. Figure, right side: `x^{50}+x^{30}` (≥ 120 px, max 600 px wide) over a violet bar `÷ (x^2-2x+1)`, then an arrow to a chip `ax + b` whose b is a teal "?" box.
No choices, no −78, no 80, no (x−1)², no t. Check at scale 0.25.
