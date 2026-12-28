# Build brief: 2026-12-28-chain-of-ten-from-three

Question `amc_practice_amc10_mixed_template:c4-051` (AMC 10, level 5). Answer **C = √5/5** (index 2). Variant (start at 5, eight terms) answer **√21/21**.
Prompt (verbatim): "A sequence has \(a_1 = 3\) and \(a_{n+1} = a_n^2 - 2\) for every \(n \ge 1\). The product \(a_1 a_2 a_3 \cdots a_{10}\) equals \(c\sqrt{a_{11}^2 - 4}\) for a positive number \(c\). What is \(c\)?"
Choices: A \(\dfrac15\), B \(\dfrac13\), C \(\dfrac{\sqrt5}{5}\), D \(\dfrac{\sqrt5}{3}\), E \(\dfrac{\sqrt5}{2}\).
Parent: `2026-11-30-square-minus-two-button` (copy its Composition; same scene ids, button calculator and chain ladder).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px (KaTeX rows >= 56, `\dfrac`),
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. `caption_digits: true`. The bank has no figure.

## What differs from the parent (hunt for leftovers)
- Start is **3**, not 5/2: every term is a whole number (3, 7, 47, 2207). No fractions 5/2, 17/4, 257/16, 65537/256 anywhere; "617 digits" is now **429 digits**.
- The question asks for **c** in `product = c·√(…)`, not for a squared ratio. The parent's `(a₁⋯a₁₀)²/(a₁₁² − 4)` and its answer 4/9 must not appear.
- The answer has a root: 1/√5 is tidied to √5/5 (new step in sol1-two L5 and sol2-chain L7).
- All five choices, all trap cards, the variant (5 and eight terms, not 10/3 and seven) and the sign-off are new.

## Core figures
- **A, button calculator** (intro, asked, variant, thumb): body x 140-620, y 170-760; display on top shows the current whole number; one big button \(x^2-2\) (#0cc281).
  Tape to the right, x 700-1820, y ~ 300: 3 → 7 → 47 → 2207, arrows labelled \(x^2-2\).
- **B, chain ladder** (sol2-chain): five boxes, x 300-760, y 140-800: \(a_{11}^2-4\), \(a_{10}^2-4\), \(a_9^2-4\), ⋮, \(a_1^2-4\). On each step down a chip (#7b61ff) with the LOWER box's term squared
  peels off: 11→10 gives \(a_{10}^2\), 10→9 gives \(a_9^2\). Chips line up in a row, x 900-1820, y ~ 300.
Neither figure is a scale drawing.

## Not on screen too early
- The tape may show 3 in the intro; 7 and 47 not before they are said in asked L0, 2207 only as a faint next term after that (never spoken).
- \(1/\sqrt5\) not before sol1-one L4. \(\sqrt5/5\) (outside the choice list) and any glow or tick on C not before sol1-two L6; sol1-two L5 shows only \(\sqrt5\times\sqrt5=5\), not the finished fraction.
- In sol2-chain \(\sqrt5/5\) not before L8 (L7 shows \(\dfrac{1}{\sqrt5}\cdot\dfrac{\sqrt5}{\sqrt5}=\,?\)).
- \(\sqrt{21}\) not before variant-answer L2, \(\sqrt{21}/21\) not before L3.

## Scenes
- **intro** (figure A from frame 0): L0 display 3, the button pulses. L1 a press counter runs 1 to 10, the display turns into a digit strip running off screen, pill "400+ digits" (dots or blocks, no invented digits).
- **question**: L0 name line. L1 \(a_1=3\). L2 \(a_{n+1}=a_n^2-2\). L3 mark \(a_1a_2a_3\cdots a_{10}\). L4 mark \(=c\sqrt{a_{11}^2-4}\); the root bar must cover all of \(a_{11}^2-4\). L5 mark c, "c > 0". L6-L7 choices light as read.
  Full question card and choices visible by frame 240.
- **asked** (figure A beside the question card): L0 \(3^2=9\), \(9-2=7\) = \(a_2\); then \(7^2=49\), \(49-2=47\) = \(a_3\) (show \(7^2=49\): the voice says 49 without the square). L1 giant terms dim, c circled.
- **try1**: countdown, question card and choices.
- **sol1-one** (header "1 term"): L1 \(3=c\sqrt{a_2^2-4}\). L2 \(a_2=7\), \(7^2=49\), \(49-4=45\). L3 \(45=9\times5\), \(\sqrt{45}=3\sqrt5\). L4 \(c=\dfrac{3}{3\sqrt5}=\dfrac{1}{\sqrt5}\), both 3s struck; neutral chip "1 term: 1/√5".
- **sol1-two** (header "2 terms"): L0 \(3\times7=21\). L1 \(a_3=47\), \(47^2=2209\). L2 \(2209-4=2205\), then \(2205=441\times5\). L3 \(21^2=441\), \(\sqrt{2205}=21\sqrt5\). L4 \(\dfrac{21}{21\sqrt5}=\dfrac1{\sqrt5}\), 21s struck; chip "2 terms: 1/√5" beside the first.
  L5 \(\dfrac1{\sqrt5}\times\dfrac{\sqrt5}{\sqrt5}\), then the bottom \(\sqrt5\times\sqrt5=5\). L6 answer \(\dfrac{\sqrt5}{5}\), chime, C glows. L7 card "pattern ≠ proof".
- **sol2-factor**: as the parent. L1 \(x^2-4=(x-2)(x+2)\). L2 \(a_{\text{next}}=a^2-2\). L3 \(a_{\text{next}}-2=a^2-4\). L4 \(a_{\text{next}}+2=a^2\). L5 boxed \(a_{\text{next}}^2-4=a^2(a^2-4)\); small check with a = 3: \(45=9\times5\) (replaces the parent's 225/16 check).
- **sol2-chain** (figure B): L0 ladder. L1 steps 11→10→9 with chips. L2 fast steps to \(a_1^2-4\). L3 \(a_{11}^2-4=(a_1a_2\cdots a_{10})^2\) … L4 … \(\times\,(a_1^2-4)\), then \(3^2=9\), \(9-4=5\); the last factor turns into 5.
  L5 "all terms > 0", \(\sqrt{a_{11}^2-4}=(a_1a_2\cdots a_{10})\sqrt5\) (label the left side "big root"). L6 \(a_1a_2\cdots a_{10}=\dfrac{1}{\sqrt5}\sqrt{a_{11}^2-4}\), c points at \(\dfrac1{\sqrt5}\). L7 the tidy-up row. L8 answer, chime; chips "1 term ✓", "2 terms ✓". L9 "pick this when…" card.
- **traps**: one red card per line (below); L4 a test strip.
- **variant**: display 5. Card \(a_1=5\), \(a_{n+1}=a_n^2-2\), \(a_1a_2\cdots a_8=c\sqrt{a_9^2-4}\). **try2**: countdown, card with "c = ?".
- **variant-answer**: L0 \(c=\dfrac{1}{\sqrt{a_1^2-4}}\). L1 \(5^2=25\), \(25-4=21\). L2 \(\dfrac1{\sqrt{21}}\times\dfrac{\sqrt{21}}{\sqrt{21}}\). L3 answer \(\dfrac{\sqrt{21}}{21}\), chime.
  L4 \(a_2=23\), \(23^2-4=525=25\times21\), \(\sqrt{525}=5\sqrt{21}\), \(\dfrac{5}{5\sqrt{21}}=\dfrac1{\sqrt{21}}\) ✓.
- **recap**: L0 \(a_{\text{next}}^2-4=a^2(a^2-4)\). L1 the ladder collapses to \(a_1^2-4\). L2 `<SignOff text="Keep exploring!" />`.

## Trap cards
- A 1/5 (L0): \(c^2=\dfrac15\), "square root missing".
- B 1/3 (L1): \(\dfrac1{a_1}=\dfrac13\); wanted \(\dfrac{1}{\sqrt{a_1^2-4}}=\dfrac1{\sqrt5}\).
- D √5/3 (L2): \(\dfrac{\sqrt5}{3}\), the 3 is \(a_1\); the bottom should be 5.
- E √5/2 (L3): the 2 comes from "− 2" in the rule; the bottom should be 5.
- Test strip (L4): "1 term: \(c\cdot3\sqrt5\) must be 3". D: \(\dfrac{\sqrt5}{3}\cdot3\sqrt5=5\) ✗. E: \(\dfrac{\sqrt5}{2}\cdot3\sqrt5=\dfrac{15}{2}=7\tfrac12\) ✗.

## Thumb
Chip "AMC 10 Practice", hook **"Multiply All Ten?"** ("Ten?" red). Figure: calculator with the \(x^2-2\) button showing 3, and \(a_1a_2a_3\cdots a_{10}=c\sqrt{a_{11}^2-4}\) big on the right. No choice row, no √5.
Title: "3, 7, 47, 2207… Can You Find c? | AMC 10 Recursive Sequence" (bare puzzle in the problem's own numbers; no word shared with the thumb).

## As built
Composition.tsx keys every reveal to words.json (`wf`, throws if a phrase is missing). Question card and choices are on screen from the start of `question` (choices light up as read). `asked` shows the question card, choices and calculator with two rows (3^2=9, 9-2=7=a_2; 7^2=49, 49-2=47=a_3). sol1-two: L5-L7 replace the rows with the tidy-up, choices (C glows) and the answer badge; the "pattern ≠ proof" card fades the tidy-up. Traps: A/B/D/E cards with a struck choice; L4 swaps them for the test rows. Thumb: calculator, 3 → 7 → 47 tape, two-line product equation, hook "Multiply All Ten?".
Review pass: the intro is two shorter lines ("Square it, then subtract two." / "Ten presses from three: over four hundred digits!"), so the question card is up by frame 235. sol1-one L0 shows the ten-term equation in grey until the 1-term one replaces it. sol1-two: the pill turns into "10 terms: best guess". sol2-factor L0 shows x^2-4 = x^2-2^2. Trap B shows \(\sqrt{a_1^2-4}=\sqrt5\), tag "the bottom should be √5".
