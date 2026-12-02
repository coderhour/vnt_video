# Builder brief: 2026-12-01-hopping-around-two

Question `amc_practice_amc10_mock_test_template:c4-077` (AMC 10, level 5). a1 = 1, a(n+1) = (a_n + 4)/(a_n + 1). Find a20.
Answer **D = 2(3^20 + 1)/(3^20 − 1)** (= 1743392201/871696100). `verify.py` asserts everything (run it).
Hook pattern: real-world setup (a calculator key). Sign-off: "See you at the next one!". 59 lines. App-first: `"mp4": "pending"`.

**Recurring prop: the KEY.** A rounded calculator-key tile (primary #0cc281 border, white face) labelled with
`\dfrac{a+4}{a+1}` (≥ 56 px). Input number enters on the left, output leaves on the right. A small "presses: n" counter.
Never let a counter or readout run through 2(3^20+1)/(3^20−1) before sol1-solve line 6.

**Recurring figure: the number line** (maths coords, used in sol2 and traps, and the Thumb). Zoomed line from 0.5 to 3.0,
x_px = 200 + (v − 0.5)·560 (so 1 → 480, 2 → 1040, 2.5 → 1320, 3 → 1600), y = 520. Tick at 2 drawn big and green (#21c45d) with
label "2". Terms: a1 = 1 (480), a2 = 5/2 = 2.5 (1320), a3 = 13/7 ≈ 1.857 (960), a4 = 41/20 = 2.05 (1068), a5 = 121/61 ≈ 1.984 (1031).
Hops = arcs, alternately above the line (odd→even, going right) and below (even→odd, going left), each smaller. These are exact
positions, so the shrinking is honest (gap to 2: 1, 1/2, 1/7, 1/20, 1/61). For the "minus two" still point use an inset arrow
"← −2" at the left end (don't stretch the line to −2; it would squash the hops). Label dots a1..a5 above/below, 48 px.

## Scenes

**intro** (The question, ≤ 8 s): the KEY on screen from frame 0, a "1" chip goes in, "5/2" comes out (line 1). Line 2: counter
"× 19" pulses, a big "?" output. No answer.

**question**: full question card by ~8 s: `a_1 = 1`, `a_{n+1} = \dfrac{a_n+4}{a_n+1}`, "What is a_20?" plus the five choices as
`<Choices>` with `\dfrac` (A 2(3^20−1)/(3^20+1), B 2(3^21−1)/(3^21+1), C 2(3^21+1)/(3^21−1), D 2(3^20+1)/(3^20−1), E 2(3^19+1)/(3^19−1)).
Line 5 ("mix powers…"): Mark-highlight the exponents 19/20/21 in one colour and the ± signs in another, across the choice row.

**asked**: line 1 shows `\dfrac{1+4}{1+1} = \dfrac{5}{2}`. Line 2: a row a1 → a2 → … → a20 with "19 presses" brace under the arrows.

**try1**: pause card hold 5, `<Countdown seconds={5}>`, question still visible.

**sol1-table** (chapter "Solution 1: tops and bottoms"): line 2 shows `\dfrac{\frac pq + 4}{\frac pq + 1} = \dfrac{p+4q}{p+q}` (the
"multiply by q" step: show q multiplying top and bottom, then the result row). Line 3: Mark "p + 4q" (new top) and "p + q" (new bottom).
Line 4: build a table, columns n | top p | bottom q, rows n = 1..4: (1,1), (5,2), (13,7), (41,20); each row appears on its word.
Leave room for two more columns.

**sol1-pattern**: line 1 adds column "p + 2q": 3, 9, 27, 81 (one per row, with the small sum "1+2", "5+4", "13+14", "41+40").
Line 2: relabel as 3^1, 3^2, 3^3, 3^4 → "3^n". Line 3 adds column "p − 2q": −1, 1, −1, 1 (red/green alternating). Line 4 label "(−1)^n".
Line 5: row `(p+4q) + 2(p+q) = 3p + 6q = 3(p+2q)`. Line 6: row `(p+4q) − 2(p+q) = −p + 2q = −(p−2q)`. Keep rows ≤ 1880 px.

**sol1-solve**: line 1: two rows `p + 2q = 3^{20}` and `p − 2q = 1`. Line 2: add → `2p = 3^{20} + 1`. Line 3: subtract → `4q = 3^{20} − 1`.
Line 4: `\dfrac pq = \dfrac{(3^{20}+1)/2}{(3^{20}-1)/4}` then `\tfrac12 ÷ \tfrac14 = 2` side note. Line 5: `a_{20} = \dfrac{2(3^{20}+1)}{3^{20}-1}`.
Line 6: `<Answer>` "D" with chime at the END of the line; choice D highlighted green.

**sol2-still** (chapter "Solution 2: the two still points"): KEY again. Line 2: 2 goes in, `\dfrac{2+4}{2+1} = \dfrac63 = 2` comes out (green).
Line 3: −2 in, `\dfrac{-2+4}{-2+1} = \dfrac{2}{-1} = -2` (purple #7b61ff). Line 4: `\dfrac{a+4}{a+1} = a ⇒ a+4 = a^2 + a ⇒ a^2 = 4`
(show the middle row; the voice skips it).

**sol2-ratio**: line 1: `r = \dfrac{a-2}{a+2}`; on a small full line (−3..3) mark a term a and two bars: gap to 2 (green) and gap to −2
(purple). Line 2: `a_{next} - 2 = \dfrac{2-a}{a+1}`. Line 3: `a_{next} + 2 = \dfrac{3(a+2)}{a+1}`. Line 4: divide, strike BOTH `(a+1)`
with `\cancel`, result `r_{next} = -\dfrac13\, r`. Line 5: `r_1 = \dfrac{1-2}{1+2} = -\dfrac13`. Line 6: `r_{20} = \left(-\dfrac13\right)^{20} = \dfrac{1}{3^{20}}`
(Mark the even exponent).

**sol2-solve**: line 1: `\dfrac{a-2}{a+2} = \dfrac{1}{3^{20}}` then the cross-multiplied row `3^{20}(a-2) = a + 2`. Line 2: row
`3^{20}a - a = 2\cdot3^{20} + 2` (moved terms travel). Line 3: `a(3^{20}-1) = 2(3^{20}+1)`. Line 4: `a_{20} = \dfrac{2(3^{20}+1)}{3^{20}-1}`,
choice D badge again (chime at line end). Line 5: small "Rule = fraction → find still points" tip pill.

**traps** (chapter "Common traps"): line 1: the zoomed number line with the 5 hops (coords above); odd dots red-ish below 2, even dots
green above 2; label "odd: below 2", "even: above 2". Trap cards (red #ef4343 border), each with the choice in `\dfrac` form:
- line 2, A: `\dfrac{2(3^{20}-1)}{3^{20}+1} < 2` (top 3^20−1 < bottom 3^20+1, so the fraction < 1, so < 2). Red X: "even term must be > 2".
- line 3, B: `\dfrac{2(3^{21}-1)}{3^{21}+1} = a_{21} < 2` ("20 presses").
- lines 4–5, C and E: Mark the exponents; show "term n ↔ 3^n" and "a_20 ↔ 3^20".
- line 6: E card "19 = presses", C card "21: one too far". Neither C nor E is any term of the sequence (verify.py asserts).
Keep D out of the trap stack.

**variant** (chapter "Your turn: plus nine"): `a_1 = 1,\; a_{n+1} = \dfrac{a_n+9}{a_n+1}`. "Find a_10." (KEY relabelled a+9 over a+1.)

**try2**: pause card hold 5, `<Countdown seconds={5}>`.

**variant-answer** (chapter "Plus nine: the answer"): line 1: `a^2 = 9 ⇒ 3,\ -3`. Line 2: `\dfrac{a-3}{a+3}` gets `× \left(-\dfrac12\right)`
(working, optional small: a_next − 3 = −2(a−3)/(a+1), a_next + 3 = 4(a+3)/(a+1)). Line 3: `r_1 = \dfrac{-2}{4} = -\dfrac12`.
Line 4: `r_{10} = \dfrac{1}{2^{10}} = \dfrac{1}{1024}`. Line 5: `a_{10} = \dfrac{3\cdot1025}{1023}`. Line 6: `= \dfrac{1025}{341}` (green, chime at end).
(Check: a2 = 5, a3 = 7/3, alternating around 3.)

**recap** (chapter "Recap"): line 1: pill "find the numbers the rule leaves alone (2 and −2)"; line 2: `\dfrac{a-2}{a+2}` "× the same number each press";
line 3: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook (96 px): **"Where Does It Land?"** (shares no word with the title "Find the 20th Term Without 19 Steps").
Figure: the KEY tile `\dfrac{a+4}{a+1}` big on the left with a "×19" badge, and the zoomed number line on the right with the shrinking
hops around a green "2" and a big "?" landing marker. No choices, no answer.

## Notes
- Line "a times, three to the twentieth minus one, equals …" starts with the letter a: if TTS mishears, reword to
  "That leaves a times …" and report it.
- Title chosen over runner-up "Press It 19 Times: Find the 20th Term": it promises the shortcut and still carries "20th term" + "AMC 10 Sequences".
