# Builder brief: 2026-12-24-polynomial-swaps-1-and-2026

Question `amc_practice_amc10_mixed_template:c4-075` (AMC 10, level 4).
P(x) has integer coefficients, P(1) = 2026, P(2026) = 1. How many different integers r can be a root of such a polynomial, that is, P(r) = 0 for some such P? Choices A 0, B 1, C 2, D 3, E 4. **Answer 1 (B)**: only r = 2027, from P(x) = 2027 − x.
Variant: P(0) = 6, P(4) = 2, same question → **3** (roots 2, 3, 6).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **surprise** (as assigned).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Captions are already overridden in `narration.json` (`captions`); if you reword a line, reword its caption key too.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "P(1) = 2026, P(2026) = 1: Where's 0? | AMC 10 Polynomials". **Thumb hook: "How many roots?"**
Pairs considered: (1) the chosen one; (2) "Swap 1 and 2026: Then Find the Roots | AMC 10 Polynomials" + "Think it's 2?"; (3) "A Polynomial That Swaps 1 and 2026 | AMC 10 Algebra" + "Where's zero?"; (4) "Two Clues, Any Degree: Which Roots? | AMC 10 Polynomials" + "P(r) = 0?"; (5) "Is 2025 a Root? | AMC 10 Polynomial Problem" + "Or 2027?".
(1) beat (3) because the two equations are the puzzle at a glance; (2) points at a trap answer that the title doesn't set up; (5) gives the suspects away.

56 narration lines. Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: inputs purple `#7b61ff`, outputs green `#0cc281`, the root r and the output 0 orange. Red only for "out" suspects and traps. A gap between inputs is a purple bracket, a gap between outputs a green bracket.
- The **machine** (reused prop): a rounded box labelled "P", input card on the left, arrow, output card on the right.
- Outside the choice row, **never show the count 1, highlight B, or mark an answer before `sol1-build[4]`**.
- **Never show 2025 or 2027 before `sol1-suspects[3]`** (no number line near 2026 with those ticks earlier, none on the thumb).
- **Never show 2027 − x, or any example polynomial for this question, before `sol1-build[2]`.** Extra machines in intro/asked stay blank boxes "P", with no formula inside.
- **Never show Q(1) = −1 before `sol2-finish[2]`**.
- **Never show the variant's suspects before `variant-a[1]`, the polynomials before `variant-a[3]`/`[4]`, or the count 3 before `variant-a[5]`.**
- Any gap picture with 1 and 2026 is not to scale: draw a break mark (//) on the line.
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. In JS strings double the KaTeX backslashes. Write "divides" as a word on screen, not the bar symbol.

## Scenes
**intro** (≤ 8 s). Frame 0: the machine in the centre (box about 420 × 260 at x 750–1170, y 330–590), two tracks through it: 1 → 2026 and 2026 → 1, and a pill "integer coefficients" above it (the claim is only true with it).
- line 0: the cards travel through; faint blank machine copies fan out behind, label "infinitely many P".
- line 1: third track "? → 0" in orange, with an open-hand icon or five empty slots. Don't fill any slot.

**question**: the FULL question card (text, P(1) = 2026, P(2026) = 1, choice row) is up from line 0.
- line 0 highlights "integer coefficients"; line 1 the two equations in turn; line 2 underlines "How many different integers r"; line 3 lights each choice as read; line 4 (name line) nothing new.

**asked**
- line 0: machine with r → 0, tag "root: P(r) = 0".
- line 1: three blank machines (tags "P", "another P", "another P"), each dropping "?" cards into ONE shared basket "all possible integer roots"; goal pill "how many different ones?".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-rule** (chapter): machine x² + 3x on the left, rows on the right.
- line 0: P(x) = x² + 3x, tag "a small example" (NOT the question's P).
- line 1: P(2) = 4 + 6 = 10 ; P(5) = 25 + 15 = 40.
- line 2: purple bracket 5 − 2 = 3 ; green bracket 40 − 10 = 30 ; row 30 = 3 × 10. "Luck?" pill.
- line 3: 5² − 2² = (5 − 2)(5 + 2) = 3 × 7 = 21.
- line 4: 3·5 − 3·2 = 3(5 − 2) = 9. The factor (5 − 2) glows in both rows; small total 21 + 9 = 30.
- line 5: a² − b² = (a − b)(a + b) ; a³ − b³ = (a − b)(a² + ab + b²) ; "and so on". Plus a plain-number chip: "+ 7 and + 7: 7 − 7 = 0".
- line 6: boxed rule "a − b divides P(a) − P(b)" with the pill "integer coefficients". Aha beat. Keep a small copy in the corner for the next two scenes.

**sol1-suspects**
- line 0: P(r) = 0.
- line 1: two columns: inputs r and 2026 (bracket "r − 2026"), outputs 0 and 1 (bracket "0 − 1 = −1", tag "1 apart").
- line 2: r − 2026 divides 1 → r − 2026 = 1 or −1 (small note: "only 1 and −1 divide 1").
- line 3: number line with 2025, 2026, 2027, one step each way from 2026; two suspect cards 2025 and 2027. 2026 itself is grey with "P = 1".

**sol1-test**
- line 0: inputs r and 1 (bracket "r − 1"), outputs 0 and 2026 (bracket "2026 apart", 0 − 2026 = −2026).
- line 1: r − 1 divides 2026.
- line 2: card 2025: 2025 − 1 = 2024.
- line 3: a bar of 2026 holding one block of 2024 and a leftover of 2 (draw the leftover wider than scale, tag "2 left over"); 2026 = 1 × 2024 + 2 ; card 2025 gets a red ✗ "out".
- line 4: card 2027: 2027 − 1 = 2026 ; 2026 = 1 × 2026 ; tag "still possible" (not yet a green check).

**sol1-build**
- line 0: card 2027 with "still possible" → "need a real P".
- line 1: small table 1 → 2026, 2026 → 1; sums 1 + 2026 = 2027 and 2026 + 1 = 2027 at the row ends.
- line 2: P(x) = 2027 − x ; 2027 − 1 = 2026 ✓ ; 2027 − 2026 = 1 ✓.
- line 3: 2027 − 2027 = 0 ✓, card 2027 turns green.
- line 4: answer chip **1 · B**, light confetti, chime at the END of the line. Make clear it is the COUNT: "possible roots: {2027} → 1 integer".

**sol2-factor** (chapter)
- line 0: P(x) = (x − r) · Q(x), (x − r) in orange, side note "P(r) = 0 → factor x − r".
- line 1: Q gets the pill "integer coefficients too"; side note "x − r starts with 1·x, so each division step divides by 1".
- line 2: (2026 − r) · Q(2026) = 1, tag "integer × integer".
- line 3: 1 × 1 or (−1) × (−1) ; 2026 − r = 1 → r = 2025 ; 2026 − r = −1 → r = 2027.

**sol2-finish**: P(1) = (1 − r) · Q(1) = 2026 stays on top; two columns r = 2025 and r = 2027.
- line 0: 1 − 2025 = −2024. line 1: −2024 · Q(1) = 2026 has no integer Q(1) ; note "2026 = 1 × 2024 + 2" ; red ✗.
- line 2: 1 − 2027 = −2026 ; −2026 · Q(1) = 2026 → Q(1) = −1.
- line 3: small check (2026 − 2027) · Q(2026) = 1 → Q(2026) = −1 as well ; choose Q(x) = −1 ; P(x) = (x − 2027) · (−1) = 2027 − x ✓.
- line 4: two tip cards "build P → factor" / "cut the list → gap rule".

**traps** (chapter): choice row on top from the first frame, B green. One card per line, order C, A, D, E.
- line 0, C 2: "2025 and 2027" → 2 ; ✗ 2025: 2024 does not divide 2026.
- line 1, A 0: 2025 ✗, "2027 forgotten" → 0 ; ✓ 2027 − x has the root 2027.
- line 2, D 3: 2025, 2026, 2027 → 3 ; ✗ P(2026) = 1, not 0.
- line 3, E 4: divisors 1, 2, 1013, 2026 → 4 ; ✗ "P(2026) = 1 not used". (2026 = 2 × 1013.)

**variant-q** (chapter): new card. line 0: P(0) = 6, P(4) = 2, pill "integer coefficients". line 1: "How many different integers can be a root?" (tag "for some such P").

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**
- line 0: P(r) − P(4) = 0 − 2 = −2 → r − 4 divides 2 ; r − 4 = 1, 2, −1, −2.
- line 1: 4 + 1 = 5, 4 + 2 = 6, 4 − 1 = 3, 4 − 2 = 2 ; suspect cards 2, 3, 5, 6 on a number line around 4.
- line 2: r − 0 divides 6 ; 6 = 2·3, 6 = 3·2, 6 = 6·1 ✓ ; card 5 red ✗.
- line 3: 6 − x: 6 − 0 = 6, 6 − 4 = 2, 6 − 6 = 0 ; card 6 green.
- line 4: (x − 2)(x − 3): at 0, (−2)(−3) = 6 ; at 4, 2 · 1 = 2. Show it is a second, different P. (Side note on where it comes from: (x − 2) · Q(x) with Q(0) = −3, Q(4) = 1, so Q = x − 3.)
- line 5: cards 2 and 3 green ; count badge **3**, chime at the END of the line. No choice letter here.

**recap** (chapter)
- line 0: the boxed rule "a − b divides P(a) − P(b)", with one input bracket and one output bracket.
- line 1: three steps "suspects → test → build", with the final card 2027 and P(x) = 2027 − x.
- line 2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", hook "How many" / "**roots?**" (second line red or purple, 96 px).
Figure, big: the machine "P" with three tracks 1 → 2026, 2026 → 1, ? → 0 (the last in orange). No 2025, no 2027, no choice row, no count.
