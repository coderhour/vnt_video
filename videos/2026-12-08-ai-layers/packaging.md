# Packaging: ep 10 "Why AI Needs Layers" (math-ai, designed before the script)

The familiar thing is a puzzle every kid has met in some form: "split these with ONE straight line". Four big dots in a
checker (red at (1, 3) and (3, 1), blue at (1, 1) and (3, 3)) that no single line can split. The AI view = the same
dots on the dark panel, lit up by the episode's REAL two-layer network: decider 1 (across + up ≥ 3) and decider 2
(across + up ≥ 5) draw two parallel glowing lines, and the stripe between them (3 ≤ across + up < 5) holds both reds
(`verify.py` §4–5). So the thumbnail is literally what the episode computes. Real-looking familiar object: a pencil
(`tools/gen_image.py`, dark background, `pencil.png`) that "draws" the failing line, in variant b and in the intro.

## 5 title + thumb-hook pairs (title ≤ 60, hook never repeats the title's key words)

| # | title | chars | thumb hook | why a 12-year-old clicks |
|---|---|---|---|---|
| 1 | Why AI Needs Layers \| The Math Behind AI | 40 | 1 Line ISN'T Enough | short "why" question + a puzzle on the image they want to try themselves |
| 2 | What Is a Neural Network? Build One by Hand \| Math Behind AI | 60 | 1 Line ISN'T Enough | the term they've heard + "you can build one" promise; long, the hook gets cut on mobile |
| 3 | The Dot Puzzle That Needs a Neural Network \| Math Behind AI | 59 | Split Them? | a puzzle in the title; but "needs a neural network" sounds like homework |
| 4 | Why One Decider Isn't Enough \| How AI Works (Math for Kids) | 59 | Need 2 LINES | continuity for ep 4 viewers; "decider" means nothing to a new viewer |
| 5 | Neural Networks Explained \| How AI Works (Math for Kids) | 56 | Split Them? | best search match, reads like homework, no curiosity |

Picked 3 (for the variants): 1, 2, 3.

Query test (searches a kid or parent types): "what is a neural network for kids", "why does AI have layers",
"how do neural networks work simple". Title 1 covers "why … AI … layers" + "math behind AI"; description line 1 says
"layers", line 3 starts "What a neural network is and why AI has layers" (+ "grade 5", "coordinates"); tags add
"neural network", "AI layers", "coordinate plane".

Hook vs title key words: "1 Line ISN'T Enough" shares none of Why / AI / Needs / Layers / Math / Behind.
Honest: the episode proves (midpoint argument + brute force in `verify.py`) that no single straight line splits the four
dots, and builds the two-line fix.

## Thumbnail variants (`Thumb`, prop `v`; dark `AIThumbFrame`, chip off as eps 1 and 9)
All three: grid 0–4 drawn faintly (no axis numbers needed), dots ≥ 90 px wide, red `#ff5a5a`-ish and blue `#4da3ff`-ish
with a soft glow, positions exactly (1, 1), (3, 3) blue and (1, 3), (3, 1) red. Lines are the real lines
across + up = 3 and across + up = 5 (both run from upper left to lower right, slope −1) clipped to the panel.
- **a** (pick) `thumb-a.jpg`: one big panel (≈ 640 px square, right side). The failed try: a single red line, dimmed to
  ≈ 50 %, cutting the dots wrongly (e.g. the vertical line across = 2: one red and one blue on each side) with a big red
  ✗ badge at its end. Over it, the fix glowing: the two green lines and the stripe between them lit in soft green, the
  two red dots inside it, a green ✓ badge. The stripe + red dots are the brightest thing. Hook left:
  "1 Line / ISN'T / Enough" (ISN'T in amber `Glow`), ≥ 110 px.
- **b** `thumb-b.jpg`: a different visual, same hook: puzzle only, no solution. The four dots big, the gen_image
  pencil lying diagonally across the panel with its tip on the end of a red drawn line that fails (red ✗), two faint
  ghost lines that also fail (smaller ✗ each). The kid sees "a puzzle I can try". Hook "1 Line ISN'T Enough".
- **c** `thumb-c.jpg`: a's visual with a different hook: "Split / THEM?" (THEM in green).

## gen_image (for b and the intro)
`python3 tools/gen_image.py` prompt (save as `studio/public/2026-12-08-ai-layers/pencil.png`):
"A realistic photo of a single sharpened yellow wooden pencil with a pink eraser, lying diagonally, seen from above,
isolated on a plain very dark navy background, soft studio light, sharp focus, no text, no logo, no hands."
The pencil is small in the frame and never covers a dot. Description footer: "Images of the pencil in this video are AI-generated."

## Pick and why
**Title 1 + thumb a** (default `poster.jpg`); Test & Compare a / b / c after publishing. The series lesson so far:
the change inside ONE image (problem → AI's answer) beat side-by-side and numbers-only. a shows the failure AND the fix
in one panel, so "why AI needs layers" has a visible answer to wonder about. b is the purest puzzle (the strongest
"I want to try" pull) but has no AI view: keep it as the challenger. c tests a question hook against the claim hook.
Title 1 beat title 2 because it's short enough that the whole title shows on a phone and it pairs with the hook as
question → reason ("why layers?" / "1 line isn't enough"). Title 2 keeps "neural network" search words; if search
traffic is weak after a week, swap to title 2 (the description already carries "neural network").
Feed test + blind check (SKILL.md steps 4–5) are the builder's job after rendering; if the blind check doesn't expect
"a dot puzzle one line can't solve, and how AI solves it with more lines", change the thumbnail, not the agent.

## The episode must deliver (first 15 s)
Frame 0: the thumbnail's panel: the same four glowing dots on the dark grid, same positions and colours. Line 0 asks
the question. Line 1: the pencil draws three tries (vertical across = 2, horizontal up = 2, the diagonal
across + up = 3), each gets a red ✗ ("Nope. Nope."). Line 2 (by ≈ 0:09): the two green lines sweep in and the stripe
lights up with both reds inside: thumbnail a in motion.
