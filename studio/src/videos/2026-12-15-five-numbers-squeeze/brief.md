# Build brief: 2026-12-15-five-numbers-squeeze

AMC 10-style explainer, question `amc_practice_amc10_algebra_template:c2-062` (difficulty 5). Answer **25** (choice C,
index 2). Variant (seven reals, sum 0, squares 12) answer **7**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin (same topic only, NOT the same problem): `2026-11-30-sum-six-squares-fourteen` (x+y+z=6, squares 14, max xyz) and
`2026-11-30-xy-plus-2yz-max`. Keep visuals different: no circles/tangent lines, no 3-variable tables. This video lives on
a **number line**.

Bank prompt (verbatim on the question card): "Five real numbers add to \(0\), and the sum of their squares is \(30\). Let
\(D\) be the largest of the five numbers minus the smallest. What is the smallest possible value of \(D^2\)?"
Choices (A–E, in this order): 20, 24, 25, 30, 36.

Hook pattern: **surprise claim** ("Cedric's five numbers cancel out to zero, yet their squares still make thirty!"). It
shows a valid line-up with D = 7 (D² = 49, not a choice; nearest choice 36, far from 25), makes no size claim, rules out
no choice and names no method.

## Global rules
- **Full question card AND the choice row on screen by ~8 s** (by question L1 at the latest; the voice reads them later).
- Never show 25, a ✓ on choice C, the line-up −3, −3, 2, 2, 2, "D = 5", "2 and 3 split", "6/5", "24 floor" or "√6"
  before the pause ends. Pre-pause scenes (intro, question, asked, try1) show only Cedric's line-up (−4, −1, 0, 2, 3),
  its D = 7, and the prompt numbers (0, 30, 5 numbers) and choices.
- 25 first appears as the reveal at sol1-splits L7 ("Twenty-five! That's choice C."): strong motion beat + chime at the
  END of that line; the choice C chip turns green with ✓. D = 5 may appear from sol1-splits L5 on (it is not the answer number;
  show "D = 5", never "D² = 25", before L8).
- Variant: never show 7 as an answer, "49", "84", "3 and 4" or "12/7" before variant-answer. The variant and try2 cards
  show only the variant question (no choices). Chime at the end of variant-answer L4 ("Seven!").
  Note: Cedric's D = 7 (asked) is a different number role; keep it off screen in the variant scenes.
- Shown == said: numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
  Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Fractions with `\dfrac`
  (never `\tfrac`). Never write chained equations that are false as a chain (e.g. not `−4LH ≥ 24 ≥ …`): one relation per row.
- Low end = **L**, high end = **H** on screen and in speech (never m/M: TTS can't tell them apart). L in teal `#0cc281`,
  H in violet `#7b61ff` consistently.
- Traps use error red `#ef4343`; the correct result success `#21c45d`.

## Shared visual: the number line
A horizontal number line, ticks every integer from −6 to 6 (stage width ~1500 px, centered, y ≈ 520 by default; scale
1 unit ≈ 110 px). Each of the five numbers is a filled circle (r ≈ 26) ON the line; stacked numbers at the same value
are drawn as a little vertical stack of circles above the tick (never overlapping outlines). A bracket above the line
from the leftmost to the rightmost dot carries the label "D = …". A small "sum = 0" chip and a "squares = …" chip sit
top-right.
**Off-scale rule:** pre-pause the only figure is Cedric's line-up, drawn at its true positions (−4, −1, 0, 2, 3), D = 7.
That's exact and harmless (7 / 49 are far from 25). No other pre-pause lengths.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the number line with Cedric's five dots (−4, −1, 0, 2, 3) already there, labelled with their values. On
"cancel out to zero" the chip `−4 + (−1) + 0 + 2 + 3 = 0` appears; on "squares still make thirty" a second chip
`16 + 1 + 0 + 4 + 9 = 30` (small pop, a "!" beat). A tiny "Cedric" name tag above the line.
Numbers: 5, 0, 30 (plus the dot values, which are the figure).

### question, 4 lines
Number line shrinks to the top (scale 0.6, y ≈ 170). Prompt card + choice row (A 20, B 24, C 25, D 30, E 36) appear at
L1 so both are on screen by ~8 s.
- L1 "Hi, I'm Vantee.": card + choices appear.
- L2: highlight "add to 0" and "sum of their squares is 30". Numbers: 10 (in "AMC 10"), 5, 0, 30.
- L3: highlight "largest … minus the smallest" and "\(D^2\)".
- L4: choice chips pulse one by one as read: 20, 24, 25, 30, 36.

### asked, 2 lines
Number line back to center (scale 0.85), prompt card hidden, choice row kept small at the bottom.
- L1: Cedric's dots; bracket from −4 to 3 with row `D = 3 − (−4) = 7`. Numbers: −4, −1, 0, 2, 3, 7.
- L2: a "goal" pill: "Squeeze all 5 as close as we can (fractions and negatives allowed)". Dots give a small
  squeeze-in wobble (do not move them to any new values). Numbers: 5.

### try1 (pause, hold 5)
PauseCard / `<Countdown seconds={5}>`, prompt card + choices visible, calm.

### sol1-flip (chapter "Solution 1: push to the ends"), 2 lines
- L1: a flip card: "Fix D. How big can the squares get?" Numbers: none.
- L2: Cedric's dots (unlabelled) and a ×2 copy below them on a second, wider unlabelled line (dots spread out from 0).
  Rows: "sum stays 0", "D ×2", "squares ×4". Numbers: 2, 0, 4 only (no 14 / 120: not spoken).

### sol1-push, 5 lines
Generic number line with two end markers: teal post "L" and violet post "H" (no numeric labels), five dots between.
- L1: two inside dots glow; arrows push the lower one left and the higher one right by the same step (step shown as equal
  brackets). Numbers: 2.
- L2: mini example row: `1² + 2² = 5` → `0² + 3² = 9`, green "grows!" tag; "sum stays 0" check mark. Numbers: 0, 1, 2, 3,
  5, 9.
- L3: keep pushing until one dot hits a post (snap); repeat with the next pair; one dot left inside. Text "at most 1
  inside". Numbers: 1.
- L4: the last inside dot slides to the H post, then all five dots
  shift left together a little (a "shift" arrow over the whole group) and the "sum = 0" chip re-checks. D bracket stays the
  same length. Numbers: 5, 0.
- L5: rows "D: same" and "squares: not lower"; then all dots pulse on the two posts: pill "every number at an end".
  Numbers: 5.

### sol1-splits, 7 lines
Two number lines stacked: top "2 low, 3 high", bottom "1 low, 4 high" (scale 0.75 each, ticks −5..3).
- L1: chips "1 + 4" and "2 + 3" (and a faint "3 + 2 = mirror" chip). Numbers: 5, 2, 1, 4, 3.
- L2: top line: two stacked dots at −3, three stacked dots at 2; row `2 × (−3) + 3 × 2 = 0`. Numbers: 2, 3, −3, 0.
- L3: row `9 + 9 + 4 + 4 + 4 = 30` with a green ✓ "exactly 30". Numbers: 9, 4, 30.
- L4: bottom line: one dot at −4, four stacked dots at 1; row `16 + 4 = 20`. Numbers: 1, 4, 16, 20.
- L5: both lines get a bracket `D = 5` (first time D = 5 appears; never "D² = 25" yet); a row "squares: 30 vs 20". Then
  the bottom line zooms out (dots move outward from 0, its D bracket grows, label "D > 5") while its squares chip climbs
  `20 → 30`. Numbers: 5, 30.
- L6 ("So the smallest possible D squared is…"): row `D² = ?` under the top line. No new numbers.
- L7 ("Twenty-five! That's choice C."): the row becomes `D² = 5² = 25` (big, green), choice C chip turns green with ✓.
  Strong motion beat; chime at the END of L7. Numbers: 25.

### sol2 (chapter "Solution 2: the sandwich bound"), 10 lines
Small number line at top (scale 0.5) with posts L (teal) and H (violet) and one dot x between them. Equation rows below,
one per line, left-aligned at x ≈ 260.
- L1: posts labelled "L (low)" and "H (high)". Numbers: none.
- L2: rows `x − L ≥ 0` and `H − x ≥ 0` (the two gaps drawn as brackets on the line). Numbers: 0.
- L3: `(x − L)(H − x) ≥ 0` then the next row `x² ≤ (L + H)x − LH`. Numbers: 0.
- L4: `x₁² + … + x₅² ≤ (L + H)(x₁ + … + x₅) − 5LH`; the bracket sum turns into `0` (strike-to-0 morph), then row
  `30 ≤ −5LH`. Numbers: 5, 0, 30.
- L5: row `−LH ≥ 6`; then row `D² = (H − L)² = (H + L)² − 4LH`. Numbers: 6, 4.
- L6: `(H + L)²` gets a "≥ 0" tag; row `D² ≥ 4 × 6`; then the separate row `4 × 6 = 24` (two rows, no chain).
  Numbers: 4, 6, 24.
- L7: conditions card: "= 24 needs: every number at an end, and H = −L". Numbers: 24.
- L8: the small line with symmetric posts (H = −L): 2 dots stacked at each post and the 5th dot hovering between with a
  "?"; caption chip "equal counts?" then a big "5 is odd" stamp. Numbers: 5.
- L9: interval row: `24 < D² ≤ 25` with "24: impossible", "25: our line-up"; the choice row lights only C. Numbers: 24, 25.
- L10: "When to use it" pill: "Timed test: a quick floor + one example near it". Numbers: none.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its letter and value; the voiced card full opacity, others dimmed.
Each card has a mini number line.
- L1–L2 (B, 24): dots split "2½ at each end": draw 2 full dots + a half dot at each end, at ±√6. Rows `5 × 6 = 30`
  and `D² = (2√6)² = 24`; then a red "5 can't split in half" stamp. Numbers L1: 24, 2½ (spoken "two and a half"); L2:
  √6 (spoken "root six"), 5.
  (These rows ARE spoken implicitly; keep them small. If shown == said is strict, show only `±√6` and the stamp.)
- L3–L4 (D, 30): dots −a, −a, 0, a, a. Rows `4a² = 30` and `D² = 4a² = 30`; the middle dot greyed with tag "wastes its
  square". Numbers L3: 30, 2, 0; L4: 4, 30.
- L5 (A, 20): a vertical "floor" line at 24 on a small D² axis (0–40), 20 sits below it in red. Numbers: 20, 24, 2
  ("Solution 2").
- L6 (E, 36): on the same axis 36 is above 25; "possible, not smallest" tag; 25 in green. Numbers: 36, 25.

### variant (chapter "Your turn: seven numbers"), 2 lines
Variant card: "7 real numbers add to 0, and their squares add to 12. Smallest possible \(D^2\)?" with an empty number
line and seven "?" dots floating above it. Numbers: 7, 0, 12. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Seven numbers: the answer"), 4 lines
- L1: number line: three stacked dots at −4, four stacked dots at 3 (chip "3 + 4: most even split"). Numbers: 3, −4, 4.
- L2: row `3 × (−4) + 4 × 3 = 0`, bracket `D = 7`, row `48 + 36 = 84`. Numbers: 0, 7, 48, 36, 84.
- L3: rows `84 ÷ 7 = 12` and `D² = 49` then `49 ÷ 7 = ?`. Numbers: 12, 7, 49.
- L4: the `?` becomes `7`, green badge "D² = 7". Chime at line end. Numbers: 7.

### recap (chapter "Recap"), 3 lines
- L1: card "Fixed sum of squares → push the numbers to both ends" (text only).
- L2: card "Then pick the most even split: 5 numbers → 2 and 3". Numbers: 5, 2, 3.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Push them to the edges!" />` (line: "Next time numbers must share a
  fixed total, push them to the edges. See you soon!").

## Title + thumb options (pick: #1)
1. `Sum 0, Squares 30: The Tightest Spread | AMC 10 Algebra` (55) · thumb **"Squeeze Them Closer?"**
2. `Five Numbers, Sum 0: How Close Can They Get? | AMC 10 Algebra` (61, too long)
3. `Squares Add to 30: Smallest Max Minus Min? | AMC 10 Algebra` (58) · thumb "How Tight?"
4. `Sum Zero, Squares 30: Min Range Squared? | AMC 10 Algebra` (56) · thumb "Squeeze 5 Numbers"
5. `Cedric's Five Numbers: Tightest Spread? | AMC 10 Algebra` (55) · thumb "Push to the Edges?" (leaks method)
#1 beats #4: the problem's own numbers (0, 30) lead, and "Tightest Spread" reads in plain words for a parent; #4's
"Min Range Squared" is jargon.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Squeeze Them Closer?"**. Figure: Cedric's number line (−4, −1, 0, 2, 3), big,
with inward arrows from both ends and a "D = ?" bracket, plus small chips "sum = 0" and "squares = 30". Never 25, no
choice row, no −3/2 line-up, no "2 and 3".

## meta.json
Written in `videos/2026-12-15-five-numbers-squeeze/meta.json` (builder adds chapter lines to the description).
