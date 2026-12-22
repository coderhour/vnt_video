# Builder brief: 2026-12-21-drifting-token-two-left

Question `amc_practice_amc10_mock_test_template:c4-137` (AMC 10, level 5). Token at 0 on a number line; each second +1 with
chance 2/3, −1 with chance 1/3, forever. P(ever reaches −2)? Choices A 1/9, B 1/4, C 1/3, D 4/9, E 1/2. **Answer 1/4 (B).**
Variant: right 3/4, left 1/4, ever reach −3? **1/27.** `verify.py` asserts every number below (runs in ~1 s).

Hook pattern: real-world setup (crab on a windy beach). Sign-off: "See you at the next one!" (`SignOff text="See you at the next one!"`).
Title: "Random Walk Forever: Does It Hit -2? | AMC 10 Probability". **Thumb hook: "Two Steps Left?"**

## Shared figure: the number line (`NumberLine`, used in almost every scene)
- Horizontal line at y = 430, integer ticks k = −3 … 5 at x(k) = 760 + 180·k (−3 → 220, 0 → 760, 5 → 1660); labels below
  at ≥ 56 px, use a real minus sign "−2". Arrowheads at both ends (it goes on forever).
- Token: purple (`#7b61ff`) disc r = 34 at its position, sitting on the line.
- Step arrows above the token: a green-ish (`#0cc281`) curved arrow to the right labelled `2/3` (KaTeX `\dfrac23`, ≥ 48 px) and a
  smaller grey/orange curved arrow to the left labelled `1/3`. The right arrow is visibly thicker (it is twice as likely).
- Target −2: a red (`#ef4343`) flag above tick −2. Never mark −1 in red (−1 is a waypoint: draw it with a neutral ring when used).
- When a scene needs a right panel for algebra, shrink the line to the top (y = 260, spacing 140, centered) and put rows at
  x ≥ 260 below it, rows ending before x ≈ 1880, stage above y ≈ 860.
- Token moves ALWAYS hop tick to tick (an arc per step), never a smooth slide through non-integers.

## Scenes
**intro** (2 lines, ≤ 8 s, figure from frame 0): a simple beach strip (sand band + one wind swoosh blowing right) with the number
line drawn on the sand and the crab replaced by / riding on the purple token at 0. Line 0: two wind gusts push right, one left
(show "2 : 1" gust icons, no fractions yet). Line 1: red flag pops on −2 with a "?" chip. No answer, no fractions computed.

**question** (7 lines): question card top (prompt text, KaTeX), number line below with the two arrows.
L1 highlight the right arrow + `2/3`; L2 the left arrow + `1/3`, and an "∞ forever" chip; L3 the red flag at −2 pulses;
L4–5 choices row `A 1/9 · B 1/4 · C 1/3 · D 4/9 · E 1/2` (`Choices`, `\dfrac`, ≥ 48 px). L6 "Hi, I'm Vantee." no new visual.

**asked** (2 lines): L0 a faint ghost trail hopping right (0 → 1 → 2 → 3, then 2, 3, 4: hops only) with a "leans right" tag;
L1 Mark sweep over "ever reaches −2" in the prompt, tag "touch −2 even once, at any time".

**try1**: `PauseCard`, `<Countdown seconds={5}>`, question + figure still visible.

**sol1-split** (chapter "Solution 1: One step left, twice"): L0 brace from 0 to −1 labelled "trip 1"; L1 brace −1 to −2
labelled "trip 2", with "one step left of THAT spot" highlight on −1; L2 slide a copy of trip 1's brace onto trip 2 (same shape,
"same problem, shifted"); L3 define on a card: `x = P(\text{ever one step left})`. x shown in purple.

**sol1-eq**: tree from the first second. L0 branch left (1/3) → token at −1, green check "done". L1 branch right (2/3) → token at +1.
L2 from +1 two braces +1 → 0 and 0 → −1, each labelled `x`, product `x · x`. L3 equation row
`x = \dfrac13 + \dfrac23 x^2`, with the two terms colour-matched to their branches.

**sol1-solve** (rows morph one step at a time, never skip): L0 `3x = 1 + 2x^2`; L1 `2x^2 - 3x + 1 = 0`;
L2 `(2x - 1)(x - 1) = 0` then two chips `x = 1/2` and `x = 1`.

**sol1-pick**: L0 chip `x = 1` gets a "sure?" tag. L1–2 row `\dfrac23 - \dfrac13 = \dfrac13` "step right per second, on average"
with a small right arrow. L3 a counter/time chip "300 s" and a token ghost far right with label "≈ +100 on average" (or exact
"average position 100"); the line may scroll or show a break mark "…" before 100. L4 cross out `x = 1` (red strike), box `x = 1/2`.

**sol1-answer**: L0 the two trip braces each get `1/2`; L1 row `\dfrac12 \times \dfrac12 = \dfrac14`; L2 answer reveal: B 1/4 in
the choices row (`Answer` with chime at END of the line; one strong motion beat).

**sol2-score** (chapter "Solution 2: A fair score"): score chips above each tick: −2: 4, −1: 2, 0: 1, 1: 1/2, 2: 1/4, 3: 1/8.
L0 just the chip at 0 "score 1". L1 an arrow right "÷2", arrow left "×2"; chips at 1, 2, 3 fill in. L2 chips at −1 (2) and −2 (4,
red flag). L3 a "fair game" scale/balance icon. L4 row `\dfrac23 \times \dfrac12 = \dfrac13`; L5 `+\ \dfrac13 \times 2 = \dfrac23`,
total `= 1` with a green check.

**sol2-finish**: L0 "average end score = start score = 1". L1 the token at −2 with score 4 (red flag). L2 the token hops off right,
score chip shrinking (1/8 → 1/16 → … → "≈ 0"). L3 row `4 \cdot P + 0 = 1 \Rightarrow P = \dfrac14`. L4 bonus row for −1:
`2 \cdot x = 1 \Rightarrow x = \dfrac12` linking back to Solution 1's boxed x. L5 tag "pick it when a fair score is easy to find".

**traps** (chapter "Common traps"), one red trap card per choice, sums on each card:
- L0–1 A: `\dfrac13 \times \dfrac13 = \dfrac19` "left, left right away"; then a sample path R, L, L, L (0 → 1 → 0 → −1 → −2), hops
  only, that reaches −2 and is NOT counted.
- L2 C: `\dfrac13` "one left step, once ≠ whole trip to −2".
- L3 D: `\dfrac23 \times \dfrac23 = \dfrac49` with the RIGHT arrow highlighted "wrong direction".
- L4 E: `\dfrac12` = chance of reaching −1 (show brace 0 → −1 only) "need two steps".
- L5 extra card (not a choice): `x = 1 \Rightarrow 1^2 = 1` "sure thing? ignores the drift".

**variant** (chapter "Your turn: a variant"): new line with arrows `3/4` right and `1/4` left, red flag at −3. L1 prompt card.
**try2**: `PauseCard` `<Countdown seconds={5}>`, variant still visible. Do NOT show 1/27 or 1/3 before variant-sol.

**variant-sol**: L0 `y = \dfrac14 + \dfrac34 y^2`; L1 `3y^2 - 4y + 1 = 0`; L2 `(3y-1)(y-1) = 0`, strike y = 1 ("drift");
L3 `y = \dfrac13`, three braces 0 → −1 → −2 → −3 each `1/3`, `\left(\dfrac13\right)^3 = \dfrac1{27}` (chime at end of line);
L4 score chips −1: 3, −2: 9, −3: 27, row `27 \times \dfrac1{27} = 1` with green check.

**recap** (chapter "Recap"): L0–1 key-idea card: "Chance of ever going k steps = (chance of one step)^k" with the two-brace picture
(1/2 · 1/2). L2 `SignOff` text "See you at the next one!".

## Global rules
- Never show 1/4 as the answer, a B highlight, or `\dfrac14` before `sol1-answer` line 1 (the 1/4 score chip at +1 in
  sol2 comes after the reveal: fine). Never show `x = 1/2` before `sol1-solve` line 2.
- Never show 1/27 or y = 1/3 before `variant-sol`.
- Token motion hops tick to tick only.
- No invented statistics; on-screen "≈ +100" must say "on average".
- Spoken fractions are "one over three"; screen uses `\dfrac` at ≥ 48 px.

## Thumb (`Thumb` via `ThumbFrame`, chip "AMC 10 Practice")
Hook "Two Steps Left?" (96 px, "Left?" in red). Figure: big number line −3 … 3, purple token at 0, a thick right arrow `2/3`, a
thin left arrow `1/3`, red flag on −2 with a "?". No answer, no choices, no captions.
