# Builder brief: 2026-12-25-plus-minus-powers-of-two

Question `amc_practice_amc10_mock_test_template:c2-065` (AMC 10, level 4).
Prompt: How many polynomials P(x) = a₉x⁹ + a₈x⁸ + ⋯ + a₁x + a₀, where every coefficient aᵢ is either 1 or −1, have P(2) divisible by 3?
Choices A 256, B 341, C 342, D 343, E 512. **Answer 342 (C)**.
Core trick: P(2) = ±512 ± 256 … ± 1 = −1023 + 2N, where N is a ten-digit binary number, so each total is a different odd number; count N = 0, 3, …, 1023.
Variant: six coefficients, P(2) divisible by 5 → **12**.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **real-world setup** (ten switches, as assigned).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Captions with maths are overridden in `narration.json` (`captions`); if you reword a line, reword its caption key too.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "Ten ± Signs: Is P(2) Divisible by 3? | AMC 10 Polynomials". **Thumb hook: "Think it's 341?"**
Pairs considered: (1) the chosen one; (2) "Every Coefficient ±1: How Many Work? | AMC 10 Polynomials" + "Divisible by 3?"; (3) "Ten Switches, 1024 Totals | AMC 10 Number Theory" + "A third of them?"; (4) "Plus or Minus 512, 256, … 1 | AMC 10 Polynomials" + "Multiples of 3?"; (5) "1024 Polynomials, One Test | AMC 10 Algebra" + "Which pass?".
(1) beat (2) because it names the condition in search words and the hook is the real off-by-one trap.

57 narration lines. Line refs are `scene[line]`, 0-based.

## Global rules
- The **switch panel** (reused prop): ten equal toggles in one row, left to right 512, 256, 128, 64, 32, 16, 8, 4, 2, 1, value printed under each at 48 px (row spans x 120–1800, 168 px per toggle). Up = **+**, green `#0cc281`; down = **−**, purple `#7b61ff`. Always print the + or − on the toggle, so colour is never the only cue. A "total" readout sits under the row.
- Red only for traps and ✗. Winners (multiples of 3) get an orange ring.
- Outside the choice row, **never show 342 or highlight C before `sol1-count[4]`**. 341 is allowed from `sol1-count[0]`, as the factor in 1023 = 3 × 341, not as a count.
- **Never show 1023 before `sol1-flip[0]`, or "−1023 + 2N" before `sol1-flip[4]`.** In intro and asked the readout shows "?" or is hidden.
- **Never show the sequence 0, 2, 2, 6, 10, … before its line in `sol2-chain`.** 
- **Never show −63 before `variant-a[0]`, any list of multiples of 5 before `variant-a[2]`, or 12 before `variant-a[4]`.**
- When a toggle animates, change the total only when it lands: no in-between totals (they would be impossible values).
- Any number line from −1023 to 1023 is not to scale: draw break marks (//).
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. In JS strings double the KaTeX backslashes.

## Scenes
**intro** (≤ 8 s). Frame 0: the panel with all ten values and mixed signs, e.g. + − + + − − + − + −, large, centred at y ≈ 430.
- line 0: two or three toggles flip, their signs changing.
- line 1: readout box "total = ?" and a pill "multiple of 3?". No count, no total value.

**question**: FULL question card up from line 0 (P(x) = a₉x⁹ + a₈x⁸ + ⋯ + a₁x + a₀, aᵢ = 1 or −1, "How many have P(2) divisible by 3?", choice row).
- line 0 highlights the ten coefficients with a "10 coefficients" bracket; line 1 the condition 1 or −1, sweeping a₉ → a₀; line 2 underlines "P(2) divisible by 3"; line 3 lights each choice as read; line 4 (name line) nothing new.

**asked**
- line 0: x = 2 drops in; x⁹, x⁸, …, x, 1 turn into 512, 256, …, 2, 1. Light 1, 2, 4, 8 and then 512 as they are said.
- line 1: P(2) = ±512 ± 256 ± ⋯ ± 2 ± 1 ; each ± turns into a toggle, giving the panel. a₉ sits over 512 and a₀ over 1.
- line 2: goal pill "count the settings with total = multiple of 3" ; small example chips … −6, −3, 0, 3, 6 … tagged "multiples of 3" (this is the definition, not the totals we get).

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-small** (chapter): only two toggles, 2 and 1.
- line 1: four rows, one per setting: −2 − 1 = −3 ; −2 + 1 = −1 ; +2 − 1 = 1 ; +2 + 1 = 3. Each appears on its number.
- line 2: the four totals as dots on a number line −3…3, arcs "+2" between neighbours ; pill "ten switches?".

**sol1-flip**: full panel, all toggles down.
- line 0: 512 + 256 + 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 1023.
- line 1: total = −1023, tag "lowest".
- line 2: toggle 4 flips up ; −4 → +4 ; bracket "+8" ; total −1023 → −1015 (swap, no counting through).
- line 3: flip 4 back; small table value → jump: 1 → 2, 2 → 4, 4 → 8, …, 512 → 1024 ; "jump = 2 × value".
- line 4: boxed **total = −1023 + 2N**, tag "N = sum of the values flipped to +". Keep a small copy in the corner to the end of sol1-count.

**sol1-binary**
- line 0: under each toggle its place value 2⁹ … 2⁰ ; up reads as digit 1, down as 0.
- line 1: toggles 4 and 2 up ; N = 4 + 2 = 6 ; binary 0000000110.
- line 2: strip N = 0, 1, 2, 3, …, 1023 ; under it 0000000000, 0000000001, 0000000010, …, 1111111111 ; tag "1024 settings ↔ 1024 values of N".
- line 3: strip of totals aligned below: −1023, −1021, −1019, …, 1021, 1023 ; arcs "+2".

**sol1-count**
- line 0: 1023 = 3 × 341, so −1023 = 3 × (−341), tag "multiple of 3 ✓".
- line 1: total = −1023 + 2N ; −1023 gets the ✓ ; so 2N must be a multiple of 3 ; 2 has no factor 3 → N is a multiple of 3.
- line 2: N = 0, 3, 6, …, 1023 (orange rings on the strip).
- line 3: the same list as 3 × 0, 3 × 1, 3 × 2, …, 3 × 341, multipliers highlighted.
- line 4: "0" boxed apart (+1), "1 to 341" boxed (341) ; 341 + 1 = 342 ; answer chip **342 · C**, light confetti, chime at the END of the line.

**sol2-rule** (chapter)
- line 0: the panel empties; toggles arrive from the right, 1 first (order 1, 2, 4, …).
- line 1: 1, 2, 4, 8, 16 … ; tag "only factor: 2, never 3".
- line 2: two worked rows: +4 = 3 + 1 → remainder 1 ; −4 = −6 + 2 → remainder 2. Second small pair, showing the signs can trade places: +2 → remainder 2 ; −2 = −3 + 1 → remainder 1.
- line 3: "total so far: remainder 0" ; 0 + 1 → 1 ✗ ; 0 + 2 → 2 ✗.
- line 4: "remainder 1 + 2 = 3 ✓" ; "remainder 2 + 1 = 3 ✓" ; tag "exactly one sign".
- line 5: orange ring, "winner = multiple of 3".
- line 6: old settings split in two boxes: old winners → 0 new winners ; old losers → 1 new winner each. Boxed rule **new winners = old settings − old winners**.

**sol2-chain**: table with columns "switches", "settings", "winners", filling row by row.
- line 0: 1 | 2 | 0 ; totals 1, −1.
- line 1: 2 | 4 | 2 − 0 = 2 ; totals −3, −1, 1, 3 with −3 and 3 ringed.
- line 2: 3 | 8 | 4 − 2 = 2.
- line 3, each on its number: 4: 8 − 2 = 6 ; 5: 16 − 6 = 10 ; 6: 32 − 10 = 22 ; 7: 64 − 22 = 42 ; 8: 128 − 42 = 86 ; 9: 256 − 86 = 170. The arrow from the previous row's settings and winners must be visible (settings above are 8, 16, 32, 64, 128, 256). Use two table columns of 5 rows so digits stay ≥ 48 px.
- line 4: 10: 512 − 170 = 342 ; check "= 342 from solution 1" ; chime at the END of the line.
- line 5: two tip cards: "divisor 3 → one switch at a time" / "other divisors → list the totals".

**traps** (chapter): choice row on top from the first frame, C green. Order B, D, A, E.
- line 0, B 341: "N = 3, 6, …, 1023 → 341" ; ✗ N = 0 missing: all minuses → −1023 = 3 × (−341).
- line 1, D 343: "171 positive + 171 negative + zero = 343" ; ✗ totals … −3, −1, 1, 3 … skip 0 (all odd). (Positive: 3, 9, …, 1023 is 171 numbers.)
- line 2, A 256: eight toggles 512 … 4 free, 2⁸ = 256 ; toggles 2 and 1 tagged "forced?" (one finish each).
- line 3: first eight a multiple of 3 → finishes −2 − 1 = −3 and +2 + 1 = 3 both work ; ✗ "two ways, not one".
- line 4, E 512: 1024 ÷ 2 = 512 ; ✗ totals strip −9, −7, −5, −3, −1, 1, 3, 5, 7, 9 with every third one ringed (−9, −3, 3, 9).

**variant-q** (chapter): new card. line 0: P(x) = a₅x⁵ + a₄x⁴ + a₃x³ + a₂x² + a₁x + a₀, each 1 or −1. line 1: "How many have P(2) divisible by 5?" (the 5 highlighted: it's the twist).

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**: six-toggle panel 32, 16, 8, 4, 2, 1, all down.
- line 0: 32 + 16 + 8 + 4 + 2 + 1 = 63 ; lowest total −63.
- line 1: strip −63, −61, …, 61, 63, tag "odd, once each".
- line 2: 5, 15, 25, 35, 45, 55 on their words ; tag "6" ; side note "10, 20, 30 … are even: out".
- line 3: mirrored −5, −15, −25, −35, −45, −55 ; one example setting with all its signs swapped: 5 = 32 − 16 − 8 − 4 + 2 − 1 and −5 = −32 + 16 + 8 + 4 − 2 + 1 ; tag "6".
- line 4: 6 + 6 = 12 ; badge **12**, chime at the END of the line. No choice letter.

**recap** (chapter)
- line 0: ± 1 ± 2 ± 4 ± 8 ± ⋯ with a few settings pointing to different odd totals.
- line 1: strip of odd totals, no gaps, lowest and highest labelled; multiples of 3 ringed.
- line 2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", hook "Think it's" / "**341?**" (second line red, 96 px).
Figure, big: five large toggles from the panel, 512 · 256 · 128 · … · 2 · 1 (dots between 128 and 2), mixed + and −, above a pill "total = ?". No 342, no choice row.
