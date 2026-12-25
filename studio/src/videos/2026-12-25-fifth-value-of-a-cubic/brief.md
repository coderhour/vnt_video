# Builder brief: 2026-12-25-fifth-value-of-a-cubic

Question id: `amc_practice_amc10_mock_test_template:c4-126` (AMC 10, level 4)

Prompt: A polynomial \(P(x)\) of degree at most \(3\) has each of \(P(0)\), \(P(1)\), \(P(2)\) and \(P(3)\) equal to \(0\) or \(1\). How many different values can \(P(4)\) take?

Choices: A 6, B 8, C 9, D 12, E 16. **Answer: D, 12.** Variant answer: 15.

Core trick: the fourth difference is 0, so P(4) = 4P(3) − 6P(2) + 4P(1) − P(0); count the distinct on/off sums of {−1, 4, −6, 4}.

- Hook pattern: **surprise** (true: the cubic through 1, 0, 1, 0 has P(4) = −7).
- Sign-off: `<SignOff text="Keep that pencil moving!" />`, on the last recap line.
- `verify.py` checks every number below. `narration.json` has a `captions` map: if a line is reworded, update its key too.

## Global rules
- Never show 12 as a count, a "3 × 4 = 12" or a tick on D before the last line of `sol1-count`. Before that, 12 appears only in the choice row, styled like the others (it is also an ordinary cube difference in `sol1-cubes`, uncoloured).
- Never show the weights −1, 4, −6, 4 before `sol1-rule` line 6, or the list of possible P(4) values before `sol1-count`. −7 alone is fine from the intro on.
- Never show 15 before the last line of `variant-a`.
- Switch colours, same everywhere: P(0) grey-blue, P(1) green `#0cc281`, P(2) purple `#7b61ff`, P(3) green `#0cc281`. P(1) and P(3) share a colour only from `sol2-twins` line 1; before that draw P(3) in teal.
- On screen write P(0), P(1)… in full. Do not rename them a, b, c, d (the voice never says letters).
- Lines below are numbered from 1 in each scene.

## Figure: the curve plot (intro, question, asked)
- Maths coordinates, y up. x from −0.3 to 4.4, y from −8 to 2, integer ticks x = 0…4, y labels 1, 0, −7. x and y may use different scales; label the axes.
- Hook curve: P(x) = −(x − 1)(x − 3)(2x − 1)/3. Dots (0, 1), (1, 0), (2, 1), (3, 0), (4, −7). It stays between −7 and 1.1 on [0, 4]. It also crosses 0 at x = 1/2: draw it truly and put no dot there.
- Plot by formula, never by a hand-made spline.

## Scenes
**intro**: plot on screen from frame 0 with four dots and the curve drawn to x = 3. L1: dots pulse left to right on "one, zero, one, zero". L2: curve runs down to (4, −7); red label "P(4) = −7" lands on "negative seven".

**question**: full card up on L1 (by about 8 s): the prompt in full, choices as a row (A 6, B 8, C 9, D 12, E 16), small plot beside it. L1 highlights "degree at most 3"; L2 highlights the four values and pulses x = 0, 1, 2, 3; L3 highlights "different values can P(4) take"; L4 pulses the choices in order. L5 name line, no change.

**asked**: L1 four toggles labelled P(0), P(1), P(2), P(3), each off = 0 / on = 1; flip a couple. L2 "2 × 2 × 2 × 2 = 16 settings". L3 a fifth box "P(4) = ?" at x = 4, and two different settings with arrows into one "same value?" box (no numbers).

**try1**: `<Countdown seconds={5}>`, question and choices still visible.

**sol1-cubes**: triangular difference table, each entry centred under the gap of its two parents.
- L1 top row 0, 1, 8, 27, 64, label "x³". L2 row one 1, 7, 19, 37 with small "−" links. L3 row two 6, 12, 18, then row three 6, 6 boxed "constant".
- L4 at the side: (x + 1)³ − x³ = 3x² + 3x + 1, x³ terms struck through; under it "degree 3 → 2 → 1 → constant". L5 rule card "degree at most 3 → row three is constant".

**sol1-rule**: same table shape with symbols. The top row stays; rows below fill in as spoken.
- L1 top row P(0), P(1), P(2), P(3), P(4), the last dashed. Row one: P(1) − P(0), P(2) − P(1), P(3) − P(2), P(4) − P(3) (small, or as empty slots with only the first two written).
- L2 the row-two entry with its working: [P(2) − P(1)] − [P(1) − P(0)] = P(2) − 2P(1) + P(0).
- L3 P(3) − 3P(2) + 3P(1) − P(0). L4 P(4) − 3P(3) + 3P(2) − P(1) ("shift every x up by 1").
- L5 put "=" between them, then an in-between row: P(4) = P(3) − 3P(2) + 3P(1) − P(0) + 3P(3) − 3P(2) + P(1).
- L6 boxed: P(4) = 4P(3) − 6P(2) + 4P(1) − P(0). One idea per row, ≥ 48 px, longest row ends before x = 1880; shrink the table to a corner if needed.

**sol1-count**: toggles on top with the boxed rule.
- L1 weight tags under the toggles in order P(0) −1, P(1) +4, P(2) −6, P(3) +4, each on its word. L2 example P(0) and P(2) on: −1 − 6 = −7, "our hook curve!".
- L3 grid row "+0": 0, −1, −6, −7, with the toggles used shown over each column (none, P(0), P(2), both). L4 left labels +0, +4, +8 (none on / one on / both on).
- L5 row "+4": 4, 3, −2, −3. L6 row "+8": 8, 7, 2, 1.
- L7 flash the 12 cells once each, "3 × 4 = 12", D ticked, chime at the end of the line. Optional: the cells drop onto a number line from −7 to 8 (missing −5, −4, 5, 6).

**sol2-block**: L1 four blocks labelled x = 0, 1, 2, 3. L2 small value table for the x = 1 block: x 0 1 2 3 → 0 1 0 0. L3 x(x − 2)(x − 3), each factor lighting its zero (0, 2, 3). L4 at x = 1: 1 · (−1) · (−2) = 2, then the block becomes x(x − 2)(x − 3)/2. L5 at x = 4: (4 · 2 · 1)/2 = 4, tag "+4".

**sol2-all**: L1 three rows with working, revealed as each weight is spoken:
- x = 0: (x − 1)(x − 2)(x − 3)/(−6), at 4: 6/(−6) = −1
- x = 2: x(x − 1)(x − 3)/(−2), at 4: 12/(−2) = −6
- x = 3: x(x − 1)(x − 2)/6, at 4: 24/6 = 4
- L2 toggles 1, 0, 1, 0 → block 0 + block 2; "all 16 settings work". L3 "P(x) − Q(x) = 0 at x = 0, 1, 2, 3". L4 "4 zeros, degree at most 3 → it is 0 everywhere"; "one setting, one polynomial".

**sol2-twins**: L1 P(1) and P(3) glow the same green, "+4" and "+4", "twins". L2 swap animation (0, 1, 0, 0) ↔ (0, 0, 0, 1), both P(4) = 4. L3 four pairs, one per setting of P(0), P(2): both 4; both 3 (P(0) on); both −2 (P(2) on); both −3 (both on). L4 chips 0, −1, −6, −7 with the gaps 1, 5, 6, 7 (never 4 or 8). L5 "16 − 4 = 12" with chime. L6 two mini cards: table = evenly spaced x; blocks = any x.

**traps** (one card per line, in spoken order E, B, A, C; red cross on each):
- E 16: "16 settings − 4 repeats", with (0, 1, 0, 0) and (0, 0, 0, 1) → 4.
- B 8: "4 + 4 = 8 is the largest value, not how many".
- A 6: 3P(3) − 3P(2) + P(1) → −3, −2, 0, 1, 3, 4 (6 values); note "degree at most 2 only".
- C 9: P(0) + 3P(1) + 3P(2) + P(3) → 0 to 8 (9 values); beside it the real row three "−1, +3, −3, +1" and the real weights "−1, +4, −6, +4".

**variant-q**: card "degree at most 2; P(0), P(1), P(2) each 0, 1 or 2; how many values of P(3)?". No choices. **try2**: `<Countdown seconds={5}>`, card still visible.

**variant-a**: L1 row two entries P(2) − 2P(1) + P(0) and P(3) − 2P(2) + P(1), "=" between. L2 P(3) = 3P(2) − 3P(1) + P(0), then 3[P(2) − P(1)] + P(0). L3 "−2, −1, 0, 1, 2" then "× 3" → −6, −3, 0, 3, 6 on a number line from −6 to 8. L4 each anchor grows its group: −6 −5 −4 | −3 −2 −1 | 0 1 2 | 3 4 5 | 6 7 8. L5 "5 × 3 = 15" with chime.

**recap**: L1 four dots and an arrow to the fifth. L2 mini difference table, then "different totals, not settings". L3 SignOff.

## Thumb
Chosen pair: title "Four 0s and 1s. How Many Next Values? | AMC 10 Polynomials" + thumb hook **"Where Does It Land?"** ("Land?" in red), chip "AMC 10 Practice".
Figure: plot with the dots (0, 1), (1, 0), (2, 1), (3, 0), the hook curve drawn from x = 0 to about 3.2, and a dashed vertical line at x = 4 with a big "?". No −7, no weights, no other numbers beyond 0 and 1 on the y axis.

Other pairs considered: "0 or 1, Four Times. What's Next?" + "Guess P(4)"; "Can You Count Every P(4)?" + "On or Off?"; "16 Settings. How Many Values?" + "Any Repeats?" (hands over the trap); "It Looks Easy: Only 0s and 1s" + "Then What?".
Why it won: it names the object and the real question, and its thumb adds the picture of a curve about to fall; the runner-up ("What's Next?") sounds like one answer, not a count.
