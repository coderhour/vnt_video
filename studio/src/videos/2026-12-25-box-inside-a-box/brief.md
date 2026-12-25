# Builder brief: 2026-12-25-box-inside-a-box

Question `amc_practice_amc10_algebra_template:c2-066` (AMC 10, level 4).
Prompt: The polynomial \(p(x)=x^2+bx+c\) has the property that \(p(p(x))\) is divisible by both \(p(x)-1\) and \(p(x)+2\). What is \(p(3)\)?
Choices A 2, B 4, C 10, D 18, E 20. **Answer 10 (C)**, with b = 1, c = −2, p(x) = (x − 1)(x + 2).
Core trick: treat p(x) as one closed box; dividing p(box) by (box − a) leaves the number p(a), so p(1) = 0 and p(−2) = 0.
Variant: p(p(x)) divisible by p(x) − 2, remainder 6 on division by p(x) − 4; p(5) = **12** (b = −3, c = 2).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **real-world setup** (as assigned): a gift box inside a gift box.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "p(x) Inside p(x): Can You Find p(3)? | AMC 10 Polynomials". **Thumb hook: "Box in a Box?"**
Pairs considered: (1) the chosen one; (2) "Two Clues About p(p(x)): Find p(3) | AMC 10 Polynomials" + "Fed to Itself?"; (3) "It Looks Awful: p(p(x)) and p(3) | AMC 10 Algebra" + "Too Messy?"; (4) "4 or 10? What Is p(3)? | AMC 10 Polynomials" + "Which Sign?"; (5) "The Shortcut for p(p(x)) | AMC 10 Polynomials" + "Skip the Mess?".
(1) beat (2) because it shows the odd object at once and the thumb adds a picture of it; (4) and (5) hint at the answer or the method.
Closest existing videos (not duplicates): `2026-11-30-two-remainder-clues` (combines two remainders), `2026-12-22-nested-f-divides` (integers n dividing f(f(n))).

54 narration lines. Line refs are `scene[line]`, 0-based.

## Global rules
- **The box** = p(x): a closed purple (`#7b61ff`) gift box with a ribbon and the small tag "p(x)". In equations it is a purple rounded square `□` in the text line (min 56 px) that stands for p(x). After `sol1-box[1]` it opens only in `sol1-zero[0]`, to show the x² inside, then closes again. Do not introduce a letter such as u: the voice says "the box".
- Colours: the divisor box − 1 and everything from it green `#0cc281`; the divisor box + 2 and everything from it orange. Red only for traps.
- The first leftover is 1 + b + c, the second is 4 − 2b + c. Leftover numbers go into a tray labelled "left over" at the bottom right of the stage.
- Never show p(1) or p(−2) before `sol1-leftover[4]` / `sol1-second[1]`; never "= 0" next to them before `sol1-zero[1]` / `sol1-second[2]`.
- Never show b = 1 before `sol1-solve[1]`, c = −2 before `sol1-solve[2]`, or 10 as the answer before `sol1-solve[3]` (the choice row is fine).
- Never show (x − 1)(x + 2) before `sol2[1]`, and never 12 as the variant's answer before `variant-answer[4]`.
- `p(x) − 1` must never look like p(x − 1): put the −1 clearly outside the brackets, with a normal gap.
- Proper minus signs, brackets around negative inputs: p(−2) = (−2)² + b(−2) + c.
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. In JS strings double the KaTeX backslashes.
- No graph anywhere. All figures are boxes and rows, so there is nothing to draw to scale.

## Scenes
**intro** (≤ 8 s). Frame 0: a small purple gift box (about 220 px wide, centre (960, 520)) stands in front of a larger open box (about 520 px wide).
- line 0: the small box goes into the large one, lid still ajar so the small one is visible.
- line 1: the small box's tag reads "p(x)", the large one's "p( )"; together they become p(p(x)) under the picture. No other maths.

**question**: the FULL question card is up from line 0 (all three facts and the choice row), nested boxes small at the right.
- line 0 highlights p(x) = x² + bx + c. line 1 highlights p(p(x)). line 2 lights p(x) − 1 (green), then p(x) + 2 (orange). line 3 highlights "p(3) = ?" and each choice as read. line 4 (name line): nothing new.

**asked**
- line 0: p(p(x)) ÷ (p(x) − 1) → "left over: 0"; the same with p(x) + 2.
- line 1: p(x) − 1 with "p(x)" boxed and an arrow to the outside −1; beside it a struck-through p(x − 1), labelled "not this".
- line 2: x² + **b**x + **c** with b and c as question marks, and p(3) = 9 + 3b + c.

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-box** (chapter)
- line 0: the written-out row, grey: x⁴ + 2bx³ + (b² + b + 2c)x² + (b² + 2bc)x + (c² + bc + c). Set it on two rows if it is too wide at 48 px.
- line 1: the mess fades; the box closes over p(x) with its tag.
- line 2: p(□) = □² + b·□ + c, each term landing as spoken (small p(x) = x² + bx + c above it for comparison).
- line 3: p(x) − 1 becomes □ − 1 (green), p(x) + 2 becomes □ + 2 (orange).

**sol1-leftover**: p(□) = □² + b·□ + c stays on top; "÷ (□ − 1)" at its right. Three rows, tray at the bottom right.
- line 1: □² = (□ − 1)(□ + 1) + 1. The +1 drops into the tray. Small note under the row: (□ − 1)(□ + 1) = □² − 1.
- line 2: b·□ = b(□ − 1) + b. The b drops into the tray.
- line 3: c = c. It drops into the tray, which now reads 1 + b + c. The green (□ − 1) groups get a tick: "goes in evenly".
- line 4 (aha beat): under 1 + b + c write 1² + b·1 + c = p(1); a number 1 glides onto the box in p(□).

**sol1-zero**
- line 0: □ − 1 = x² + bx + c − 1, the x² glowing; beside it "7 ÷ (□ − 1)" with a red cross and "not a polynomial".
- line 1: "0 ÷ (□ − 1) = 0 ✓", then **p(1) = 0**, i.e. 1 + b + c = 0, in a green frame that stays.

**sol1-second**: same layout as sol1-leftover, orange, faster.
- line 0: □ + 2 = 0 when □ = −2 (small: □ − 1 = 0 when □ = 1).
- line 1: three rows quickly: □² = (□ + 2)(□ − 2) + 4; b·□ = b(□ + 2) − 2b; c = c. Tray: 4 − 2b + c = (−2)² + b(−2) + c = p(−2).
- line 2: **p(−2) = 0**, i.e. 4 − 2b + c = 0, orange frame that stays.

**sol1-solve**
- line 0: the two equations stacked, c circled in both and cancelled: (1 + b + c) − (4 − 2b + c) = 0.
- line 1: −3 + 3b = 0 → 3b − 3 = 0 → b = 1.
- line 2: 1 + 1 + c = 0 → c = −2. Then p(x) = x² + x − 2.
- line 3: p(3) = 9 + 3 − 2 = 10 → answer chip **10 · C**, light confetti, chime at the END of the line.

**sol2** (chapter)
- line 0: p(1) = 0 and p(−2) = 0 as two dots, "1" green and "−2" orange, labelled "zeros of p".
- line 1: p(x) = (x − 1)(x + 2), each bracket flying out of its zero; tag "starts with x² ✓".
- line 2: p(3) = (3 − 1)(3 + 2) = 2 × 5 = 10 → chip **10 · C**, chime at the END of the line.

**sol2-check**
- line 0: box chain 3 → p → 10 → p → ?, i.e. p(p(3)) = p(10).
- line 1: p(10) = (10 − 1)(10 + 2) = 9 × 12 = 108.
- line 2: p(3) − 1 = 9 (green), p(3) + 2 = 12 (orange); 108 ÷ 9 = 12 ✓, 108 ÷ 12 = 9 ✓. Label it "a test at x = 3", not a proof.
- line 3: tip card: "both leftovers 0 → use the zeros / leftovers not 0 → use the equations".

**traps** (chapter): choice row on top from the first frame, C green. Cards in the order B, A, E, D.
- line 0, B: ✗ "flipped both signs". line 1: zeros −1 and 2: (3 + 1)(3 − 2) = 4 × 1 = 4.
- line 2, A: ✗ zeros 1 and 2: (3 − 1)(3 − 2) = 2 × 1 = 2.
- line 3, E: ✗ zeros −1 and −2: (3 + 1)(3 + 2) = 4 × 5 = 20.
- line 4, D: ✗ p(4) = (4 − 1)(4 + 2) = 3 × 6 = 18. ✓ we need p(3).
- line 5: safety card: □ − 1 = 0 → 1 ; □ + 2 = 0 → −2.

**variant** (chapter): new card. line 0: "New p(x) = x² + bx + c". line 1: p(p(x)) ÷ (p(x) − 2) → "left over 0". line 2: p(p(x)) ÷ (p(x) − 4) → "left over 6" (the 6 highlighted), then "p(5) = ?".

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-answer**: rows.
- line 0: p(2) = 0. line 1: p(4) = 6, the 6 highlighted.
- line 2: 4 + 2b + c = 0 ; 16 + 4b + c = 6.
- line 3: subtract the first from the second: 12 + 2b = 6 → 2b = −6 → b = −3; then 4 − 6 + c = 0 → c = 2.
- line 4: p(5) = 25 − 15 + 2 = 12 → chip **12**, chime at the END of the line.

**recap** (chapter): line 0: closed box, p(□) ÷ (□ − a) → "left over: p(a)". line 1: "left over 0 → p(a) = 0". line 2: `SignOff`.
Check that this chapter is ≥ 10 s after TTS (raise the hold if not).

## TTS notes
Words at risk: "p of p of x", "b x", "two b". `question[2]` keeps the commas ("p of x, minus one") so it is not heard as p(x − 1). If a line mishears, reword around it without changing the maths, and change its key in `captions` too.
Copy the sfx files and `FREESOUND-CREDITS.md` into `public/<slug>/sfx/`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Box in / a Box?" at 96 px, "Box?" in red. Figure: a large open gift box labelled "p( )" with a smaller purple gift box labelled "p(x)" half inside it, ribbon bows, and a big "?" above. No divisors, no equation, no choices, no 10.
