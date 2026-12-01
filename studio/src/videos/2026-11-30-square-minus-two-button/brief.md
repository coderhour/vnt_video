# Brief: 2026-11-30-square-minus-two-button  (amc_practice_amc10_algebra_template:c6-104, answer B = 4/9)

60 lines (at the cap: do not add lines). Contract: narration.json + verify.py (do not change maths or meaning). `caption_digits: true`.
Hook pattern: real-world setup (a calculator with one button "x² − 2"). Sign-off: "Happy solving!".
Thumb hook (chosen): **"Think It's 2/3?"** ("2/3" in #ef4343 = choice C, the dropped-squares slip). Title: "Ten Giant Terms, One Tiny Ratio | AMC 10 Recursive Sequence" (59 chars; no shared word with the thumb).
Title pairs considered: (1) Square, Subtract 2, Repeat: What's the Ratio? | AMC 10 Sequences / Think It's 2/3? (64, too long)
(2) aₙ₊₁ = aₙ² − 2: The Ratio That Never Moves | AMC 10 Algebra / Think It's 2/3? (gives away "constant" idea, subscripts hard to read in feed)
(3) Ten Giant Terms, One Tiny Ratio | AMC 10 Recursive Sequence / Think It's 2/3?  (4) Start at 5/2, Square, Subtract 2 | AMC 10 Recursive Sequence / Ratio = ?  (5) Think It's 2/3? Square-Minus-Two Chain | AMC 10 Sequences / 600-Digit Terms?
Picked (3): a number from the problem plus the giant-vs-tiny contrast is the puzzle in ~32 chars, and "recursive sequence" is the parent's search phrase; (4) runner-up, but it reads as an instruction with no promise.
meta.json description has a literal `CHAPTERS` line: replace it with tts.py's chapter list. `"mp4": "pending"` (app-first, no full render).

## Notation on screen
a₁ = 5/2, aₙ₊₁ = aₙ² − 2. Terms: a₁ = 5/2, a₂ = 17/4, a₃ = 257/16, a₄ = 65537/256 (only a₁–a₃ are spoken; a₄ may appear faint in the chain of the intro, no digits needed beyond that). Always \(\dfrac{}{}\) at ≥ 48 px.
The question expression: \(\dfrac{(a_1a_2a_3\cdots a_{10})^2}{a_{11}^2-4}\).

## Core figure A: the button calculator (intro, asked, variant, thumb)
A rounded calculator body (left third, x 140→620, y 170→760), display at top showing the current value as a KaTeX fraction, ONE big button labelled \(x^2-2\) (primary #0cc281). Right of it, a "tape" row of terms a₁ → a₂ → a₃ → a₄ (x 700→1820, y ≈ 300) filling in on each press, with arrows labelled "x² − 2". Fractions get visibly longer (5/2, 17/4, 257/16, 65537/256).

## Core figure B: the chain ladder (Solution 2)
Vertical ladder of boxes, top = \(a_{11}^2-4\), each rung down = \(a_{k}^2-4\) for k = 10, 9, …, 1 (show 11, 10, 9, then a "⋮" box, then 1; 5 boxes, x ≈ 300–760, y 140→800). On each step down, a factor chip \(a_{k}^2\) (secondary #7b61ff) peels off to the right and lines up into a product row \(a_{10}^2\,a_9^2\cdots a_1^2\) (x 900→1820, y ≈ 300).

## Scenes
**intro** (2 lines, ≤ 8 s, figure A from frame 0): L1 the button pulses; display shows 5/2. L2 two presses: tape shows 5/2 → 17/4 → 257/16, then a dimmed ratio card \(\dfrac{(a_1\cdots a_{10})^2}{a_{11}^2-4}=\,?\) with a padlock/"never changes" tag. No value.
**question** (L1 name line; L2–7): full question card by ~8 s: \(a_1=\tfrac52\), \(a_{n+1}=a_n^2-2\), the ratio. L2 highlight a₁ = 5/2, L3 the rule, L4 Mark the top \((a_1a_2\cdots a_{10})^2\), L5 Mark the bottom \(a_{11}^2-4\). L6–7 chips A 4/25, B 4/9, C 2/3, D 9/4, E 25/4, each lights as read.
**asked** (3 lines): L1 \(\left(\tfrac52\right)^2=\dfrac{25}{4}\). L2 \(\dfrac{25}{4}-\dfrac{8}{4}=\dfrac{17}{4}=a_2\) (show 2 = 8/4). L3 a long strip for a₁₁ ("617-digit top" ruler that runs off screen, "600+ digits" pill; verify.py checks 617 digits) — no actual digits needed.
**try1** pause: Countdown seconds={5}, question card + chips visible.

**sol1-one** (Solution 1: shrink the problem, 6 lines): header "1 term". L2 \(\dfrac{a_1^2}{a_2^2-4}\). L3 top \(\dfrac{25}{4}=\dfrac{100}{16}\). L4 \(a_2^2=\left(\tfrac{17}{4}\right)^2=\dfrac{289}{16}\). L5 \(\dfrac{289}{16}-\dfrac{64}{16}=\dfrac{225}{16}\) (4 = 64/16 shown). L6 \(\dfrac{100/16}{225/16}=\dfrac{100}{225}=\dfrac{4}{9}\) — the 16s cancel (strike both); result 4/9 in a neutral chip (not the green answer badge yet).
**sol1-two** (10 lines): header "2 terms". L1 \(\tfrac52\cdot\tfrac{17}{4}=\dfrac{85}{8}\). L2 \(\left(\tfrac{85}{8}\right)^2=\dfrac{7225}{64}\). L3 \(=\dfrac{28900}{256}\) (×4/×4 arrows). L4 \(a_3=\dfrac{257}{16}\). L5 \(a_3^2-4=\dfrac{66049}{256}-\dfrac{1024}{256}=\dfrac{65025}{256}\). L6 \(\dfrac{28900}{65025}=\dfrac{4\times7225}{9\times7225}\) (7225 in the same colour twice, then struck). L7 \(=\dfrac49\) chip next to the 1-term chip ("1 term: 4/9", "2 terms: 4/9"). L8 Answer reveal 4/9 (chime at END of L8), chip B glows. L9 small card "pattern ≠ proof → Solution 2".
**sol2-factor** (Solution 2: factor and chain, 6 lines): equation column. L1 title "difference of squares". L2 \(x^2-4=(x-2)(x+2)\). L3 "term = a", \(a_{\text{next}}=a^2-2\). L4 \(a_{\text{next}}-2=a^2-4\). L5 \(a_{\text{next}}+2=a^2\). L6 boxed \(a_{\text{next}}^2-4=(a_{\text{next}}-2)(a_{\text{next}}+2)=a^2\,(a^2-4)\) (two rows if too wide: x ≤ 1880). Quick check chip under it with numbers: \(a_2^2-4=\dfrac{225}{16}=\dfrac{25}{4}\cdot\dfrac{9}{4}\) (optional, it matches L6 visually; verify.py checks).
**sol2-chain** (11 lines): figure B. L1 ladder appears. L2 step 11 → 10, chip \(a_{10}^2\) peels off; then 10 → 9, chip \(a_9^2\). L3 fast steps through "⋮" to \(a_1^2-4\); chips \(a_8^2\cdots a_1^2\) collapse into "⋯". L4 row \(a_{11}^2-4=(a_1a_2\cdots a_{10})^2\) L5 \(\times\,(a_1^2-4)\). L6 the ratio \(\dfrac{(a_1\cdots a_{10})^2}{(a_1\cdots a_{10})^2\,(a_1^2-4)}\), strike the big product top and bottom. L7 \(=\dfrac{1}{a_1^2-4}\). L8 \(\dfrac{25}{4}-\dfrac{16}{4}=\dfrac94\). L9 flip arrow on 9/4 (no value yet). L10 Answer badge \(\dfrac49\) appears with the word "Four" (never before L10); chime at the END of L10. L10 also two small chips "1 term ✓ 2 terms ✓". L11 "pick this when…" card.
**traps** (Common traps, 4 lines): red trap cards:
- A 4/25 (L1): \(\dfrac{1}{a_1^2}=\dfrac{1}{25/4}=\dfrac{4}{25}\) ✗ ("− 4" crossed in red).
- C 2/3 (L2): \(\dfrac{2}{3}\) and \(\left(\dfrac23\right)^2=\dfrac49\): "no squares" tag; small 2-term example \(\dfrac{85/8}{255/16}=\dfrac{170}{255}=\dfrac23\) (verify.py checks).
- D 9/4 (L3): \(a_1^2-4=\dfrac94\) "not flipped".
- E 25/4 (L4): \(a_1^2=\dfrac{25}{4}\) = card A upside down (flip animation from 4/25).
**variant** (Your turn: start at ten thirds, 2 lines): card \(a_1=\tfrac{10}{3}\), \(a_{n+1}=a_n^2-2\), \(\dfrac{(a_1a_2\cdots a_7)^2}{a_8^2-4}=\,?\). Calculator display shows 10/3. **try2** pause 5 s (Countdown seconds={5}).
**variant-answer** (5 lines): L1 \(\dfrac{1}{a_1^2-4}\). L2 \(\left(\tfrac{10}{3}\right)^2=\dfrac{100}{9}\), \(4=\dfrac{36}{9}\). L3 \(\dfrac{100}{9}-\dfrac{36}{9}=\dfrac{64}{9}\), flip arrow. L4 Answer \(\dfrac{9}{64}\) (chime at end of L4). L5 \(a_2=\dfrac{82}{9}\); \(\dfrac{a_1^2}{a_2^2-4}=\dfrac{900/81}{6400/81}=\dfrac{9}{64}\) ✓.
**recap** (3 lines): L1 card \(a_{\text{next}}^2-4=a^2\,(a^2-4)\). L2 \(\dfrac{(a_1\cdots a_n)^2}{a_{n+1}^2-4}=\dfrac{1}{a_1^2-4}\) (ladder collapsing animation). L3 SignOff start={at(recap, 2, 0.1)} text="Happy solving!".

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's 2/3?" (96 px, "2/3" in #ef4343). Figure: the calculator with the big \(x^2-2\) button and the tape 5/2 → 17/4 → 257/16 → ⋯, plus the ratio \(\dfrac{(a_1a_2\cdots a_{10})^2}{a_{11}^2-4}\) big on the right. No 4/9 anywhere, no choice row.
