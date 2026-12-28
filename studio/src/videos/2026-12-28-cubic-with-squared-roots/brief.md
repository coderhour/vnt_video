# Build brief: 2026-12-28-cubic-with-squared-roots

Question `amc_practice_amc10_algebra_template:c1-694` (AMC 10, level 4). Answer **D = 9** (index 3). Variant (x³ − 2x² − x + 5, Q(4)) answer **27**.
Parent: `2026-12-01-roots-squared-minus-three` (quartic, product of r² − 3 = 49). Same bracket boxes, sign-gathering beat and solution 2 machine.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, x 40-1880,
KaTeX rows >= 56 px, other text >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible,
chime at the END of sol1-finish L3 and variant-answer L3. The bank has no figure.

Prompt (verbatim): "The roots of \(x^3 - 3x^2 + 4x - 1 = 0\) are \(r\), \(s\) and \(t\). A cubic \(Q(x)\) with leading coefficient \(1\) has roots \(r^2\), \(s^2\) and \(t^2\). What is \(Q(1)\)?"
Choices: A \(-9\), B \(-1\), C \(1\), D \(9\), E \(10\).

## What differs from the parent (leftovers to avoid)
- THREE roots named r, s, t (not r₁…r₄), so three sign flips leave ONE minus sign (the parent's four cancel).
- The brackets are 1 − r² = (1 − r)(1 + r), not r² − 3. At x = 1 nothing flips; only x = −1 flips. No √ anywhere on screen except the crossed `\sqrt3` in sol2 L12.
- Only one root is real. Do not reuse the parent's number line with four dots, and never call the roots "real".
- The prompt defines Q from the start; solution 2 builds that same Q. Intro, asked, traps B/C/E, variant and recap are new.

## Not on screen too early
- 9 as a result: `+9` for the plus brackets on sol1-finish L2 (it is said there); `Q(1) = 9` and the tick on D only on L3. Before that 9 is only in the choice row, and −9 only there and on sol1-finish L1.
- Expanded Q (y³ − y² + 10y − 1) is never said: never show it. Values of the roots: never shown.
- 25 not before sol2 L9, 16 not before L10. Variant: 3 not before variant-answer L1, −9 not before L2, 27 not before L3.

## Figure: locked roots (intro, question, asked, variant, recap)
Schematic, no scale. Top row: three violet `#7b61ff` chips `r`, `s`, `t` with a lock glyph, centres x = 560, 960, 1360, y = 330. Under each an arrow marked
"square" to a green `#0cc281` chip `r^2`, `s^2`, `t^2` at y = 610. Left labels: "roots of P" is not said yet, so label the rows "first cubic" and "Q". The chips are equally spaced and
equal in size: they carry no values. In question they scale into the left half (x 60-800) beside the prompt card (x 860-1860), choice row under the card.

## Scenes
- **intro**: L0 chip "Q(1) = 1 ?" with a red cross next to the figure. L1 the three locks shake and stay shut.
- **question**: full card and choices up at L0. L0 r, s, t light. L1 underline the equation. L2 the arrows run r -> r², s -> s², t -> t². L3 ring `Q(1)`. L4 pulse each choice as read. L5 nothing new.
- **asked**: L0 `r` dropped into the equation, `r^3 - 3r^2 + 4r - 1 = 0`. L1 `Q(x) = x^3 + \dots`, x³ ringed, "nothing else in front". L2 tags "messy decimal", "complex", "complex" beside the three locks (not tied to a letter).
- **try1**: card + countdown.
- **sol1-split**: L1 `Q(x) = (x - r^2)(x - s^2)(x - t^2)`, green chips fly into the brackets. L2 each x becomes 1: `Q(1) = (1 - r^2)(1 - s^2)(1 - t^2)`. L3 `1 - r^2 = 1^2 - r^2`, tag "difference of two squares".
  L4 `= (1 - r)(1 + r)`, minus bracket green, plus bracket violet. L5 all six brackets regroup into two boxes: green box `(1 - r)(1 - s)(1 - t)`, violet box `(1 + r)(1 + s)(1 + t)`. Boxes stay to the end of sol1-finish.
- **sol1-key**: L0 `P(x) = x^3 - 3x^2 + 4x - 1`. L1 `P(x) = (x - r)(x - s)(x - t)`. L2 `P(1) = (1 - r)(1 - s)(1 - t)`. L3 arrow to the green box, label `= P(1)`. L4 `P(-1) = (-1 - r)(-1 - s)(-1 - t)`, first bracket ringed.
  L5 `-1 - r = -(1 + r)`, then the same for s and t. L6 three minus signs drop out and gather: `(-)(-)(-) = -`. L7 `P(-1) = -(1 + r)(1 + s)(1 + t)`, then arrow to the violet box, label `= -P(-1)`.
- **sol1-finish**: L0 `P(1) = 1 - 3 + 4 - 1 = 1`, green box shows 1. L1 `P(-1) = -1 - 3 - 4 - 1 = -9`; show each source term over its number (x³ gives −1, −3x² gives −3, 4x gives −4). L2 `-(-9) = +9`, violet box shows 9.
  L3 `Q(1) = 1 \times 9 = 9`, D green with tick.
- **sol2**: L1 terms of the equation slide apart, odd powers left (orange), even powers right. L2 `x^3 + 4x = 3x^2 + 1`. L3 `x(x^2 + 4) = 3x^2 + 1`. L4 both sides squared, `x^2(x^2 + 4)^2 = (3x^2 + 1)^2`, each x² lights and turns into y.
  L5 `y(y + 4)^2 = (3y + 1)^2`. L6 `y(y + 4)^2 - (3y + 1)^2 = 0`, tag "starts with y³". L7 green chips r², s², t² drop onto the row as its roots. L8 `Q(y) = y(y + 4)^2 - (3y + 1)^2`.
  L9 `1 \times 5^2 = 25` (the 5 comes from 1 + 4, light it). L10 `3 + 1 = 4`, `4^2 = 16`. L11 `25 - 16 = 9`, small tick, no chime. L12 `Q(3)`: solution 1 would need `\sqrt3` (crossed), solution 2 just y = 3.
  Why the squares differ (for the reviewer, not said): verify.py checks the discriminant of Q is not 0.
- **traps** (red cards, strike the idea, never a true equation): L0 C: green box lit, violet box grey, "only P(1)". L1 A: `1 \times (-9)`, "no flip". L2 E: `1 + 9 = 10`, the + ringed. L3 B: `Q(0) = 0 \times 4^2 - 1^2 = -1`, "wrong input: 0".
- **variant**: figure again with new equation `x^3 - 2x^2 - x + 5 = 0`, then `Q(4) = ?` ringed. **try2**: card + countdown.
- **variant-answer**: L0 `4 - r^2 = 2^2 - r^2 = (2 - r)(2 + r)`. L1 `P(2) = 8 - 8 - 2 + 5 = 3`. L2 `P(-2) = -8 - 8 + 2 + 5 = -9`. L3 `-(-9) = 9`, `Q(4) = 3 \times 9 = 27`. (P here is the new cubic: write `P(x) = x^3 - 2x^2 - x + 5` at the top from L0.)
- **recap**: L0 `a^2 - r^2 = (a - r)(a + r)`. L1 chips `P(a)` and `P(-a)`, then three small minus signs. The locks are still shut. L2 `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

## Traps in one line each
A −9: P(1) × P(−1) with no sign flip · B −1: that is Q(0) · C 1: only P(1), the minus brackets · E 10: 1 + 9.

## TTS notes
"P of one" / "Q of one" must keep the letters apart; "r" heard as "are" is a real mismatch only if the word changes the meaning: say "the letter r" if it fails.
"y, times the square of y plus four" is y(y + 4)²; keep the comma pause.

## Thumb
Chip "AMC 10 Practice", hook **"Locked for Good?"** ("Good?" red). Figure: three locked chips r, s, t with arrows to r², s², t². No brackets, no choices, no 9.
Title: "Square All 3 Roots. What's Q(1)? | AMC 10 Polynomials". Beat "Three Locked Roots, One Value | AMC 10 Algebra": it names the action and the unknown.

## As built (differences from the plan above)
- Both boxes (green minus, violet plus) are fixed at the top (y 130-390) from sol1-split L5 to the end of sol1-finish; the algebra rows sit below them, left-aligned. Their side labels (`= P(1)`, `= -P(-1)`) update to `= P(1) = 1` and `= -(-9) = 9` in sol1-finish.
- The six brackets appear inside the boxes (no flight); the r², s², t² chips do fly into the three brackets of Q(x) in sol1-split L1.
- sol1-key: arrows are routed (right of the row, up, into the box). sol1-finish: term tags `x³ -> -1`, `-3x² -> -3`, `4x -> -4` under the P(-1) row.
- sol2: Q(3) shown as two cards (Solution 1 with a crossed sqrt3, Solution 2 with y = 3). Thumb: "Locked for Good?" with the three locked chips and their squares.

After review: asked L2 has two tags ("1 messy decimal", "2 complex numbers") that point at no letter; sol1-split L5 also shows Q(1) as all six brackets under the boxes;
sol1-finish keeps P(x) on screen beside P(1); sol2 L7 adds x = r => y = r^2; traps ring the wrong part in red instead of striking it; the variant answer tags P(2) "minus brackets" and -P(-2) "plus brackets".
