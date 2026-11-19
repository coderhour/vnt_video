# Build brief: 2026-11-18-dice-equal-steps

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-957` (difficulty 5). Answer **7/36, choice D**
(evenly spaced sets: step 1 → 4 sets, step 2 → 2 sets; 6 sets × 6 orders = 36 rolls, + 6 all-same rolls = 42 of 216).
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it).
`caption_digits` is on, and many lines have caption overrides in `narration.json` `captions` (fractions as `7/36`, `×`, `+`). Keep them.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above
y ≈ 860 (captions).

Hook pattern: **which is bigger / guess first**: "better or worse than 1 in 6?". Intro = 1 line, 14 words (~5 s).
The hook is resolved in sol1-add L4 (7/36 vs 6/36: better, by one thirty-sixth) and echoed in traps L1 (forgetting the
all-same rolls lands exactly on 1/6).

The bank has **no figure**. Question text (on screen): "Three fair six-sided dice are rolled. What is the probability that the
three numbers can be put in an order where each step from one to the next adds the same amount? (Adding 0 is allowed.)"
Choices (letters fixed, KaTeX `\dfrac`, ≥ 56 px): A 1/9, B 5/36, C 1/6, D 7/36, E 2/9.

## Visual vocabulary (one meaning each, whole video)
- **Die**: a rounded square with pips (not digits), 3 dice colored brand green `#0cc281`, purple `#7b61ff`, amber `#f5a524`
  (never red: red = traps). Size ~150 px. Under each die a small digit label is optional; the pips must match the number said.
- **Step chain**: three number chips in a row (sorted small → big, ≥ 64 px, e.g. `2  4  6`) with curved hop arrows between
  them labelled `+2` `+2` (green when equal). Unequal hops are labelled in red (e.g. `+0` `+2` ✗).
- **Number line** 1–6 (ticks labelled 1…6, x 260–1660, y ≈ 640) for sol1-sets slides and sol2 ends/midpoints.
  A 7 tick only appears as a faded red ghost "7" off the end when the voice says "no seven" (and 9 likewise in the variant).
- **Set shelf**: found sets collect in a panel (right side, x 1180–1840, y 180–820), grouped by step with a colored header:
  `step 1` (4 rows), `step 2` (2 rows), `step 0` (6 rows, compact: `1 1 1 … 6 6 6`). Persists through sol1 into sol2.
- **Tally**: `rolls: __ / 216` counter top-right appears in sol1-add.
- Correct answer: success green `#21c45d` ring + chime at the END of the reveal line. Traps: ✗ badge + error red `#ef4343`.
- Strike-throughs: a trap's wrong row is struck whole, total included (e.g. `24 + 6 = 30` struck together with `30/216 = 5/36`).

## Scenes (every number listed must be on screen on that line; nothing else numeric)

**intro** (chapter "The question"; on screen from frame 0)
- Frame 0: three dice (pips 4, 2, 6, scrambled order) big in the center, and a chip `evenly spaced?`.
- On "better or worse than one in six": two big buttons appear, `better than 1/6` (green outline) and `worse than 1/6`
  (purple outline), with a `?` between them. Neither is chosen. No answer.

**question** (no chapter)
- L1 ("Hi, I'm Vantee."): the question card + choice row slide up NOW, so the full question is on screen by ~8 s
  (card x 120–1800, top half, ≥ 50 px; choice row under it). Dice shrink to a corner.
- L2 Mark-sweep "Three fair six-sided dice". L3–L4 Mark-sweep "put in an order" and "adds the same amount", then "(Adding 0 is allowed.)".
- L5 each choice chip lights as it's read: 1/9, 5/36, 1/6, 7/36, 2/9.

**asked** (no chapter)
- L1 dice pips 2, 6, 4 → they re-order (slide) to 2, 4, 6; step chain `2 → 4 → 6` with `+2` `+2`. Label "reorder allowed".
- L2 dice 5, 5, 5; chain `5 → 5 → 5` with `+0` `+0`. Then goal card "What fraction of all rolls can do this?" (green outline).
  Numbers shown: L1 2, 6, 4, 2, 4, 6, +2; L2 5, 5, 5, +0.

**try1** pause card `<Countdown seconds={5}>`, question card + choice row visible.

**sol1-total** (chapter "Solution 1: list by step size")
- L1 title tag "make a list". L2 the three colored dice; under each `6` faces; `6 × 6 × 6 = 216` (KaTeX), `216 rolls` boxed.
  Each die colored differently, so the viewer sees order matters.

**sol1-sets** (no chapter). Number line 1–6 on the left/center; set shelf on the right.
- L1 tag "sort small → big". Step chain `1 2 3` sits on the number line at 1, 2, 3 with `+1 +1`; row added to shelf under `step 1`.
- L2 the chain **steps** (dot to dot, no smooth tween) to `2 3 4`, `3 4 5`, `4 5 6`; each lands as a new shelf row.
- L3 one more step: `5 6 7`, where 7 is a red ghost tick off the end of the line; ✗ "no 7 on a die". Shelf header `step 1: 4 sets`.
- L4 chain `1 3 5` (+2 +2) → shelf; steps to `2 4 6` → shelf; steps to `3 5 7` (7 ghost red) ✗. Header `step 2: 2 sets`.
- L5 chain `1 4 7` (+3 +3), 7 ghost red ✗; note "bigger steps → even bigger top number". Header `step 3: 0 sets`.
- L6 side card: `3 3 5` with hops `+0` (red) `+2` (red), "never equal" ✗. Shows 3, 3, 5, 0, 2.
- L7 shelf group `step 0`: `1 1 1`, `2 2 2`, … `6 6 6` (all six shown, compact). Label `6 rolls`.

**sol1-orders** (no chapter). Set `2 4 6` from the shelf comes forward; three colored dice slots.
- L1 slot animation: the `2` can drop onto any of the 3 dice: show 3 arrows from `2` to the green, purple, amber dice; label `3 choices`.
- L2 with the 2 placed (say on green), the `4` has 2 dice left: `2 choices`; the 6 takes the last die: `1 choice`.
- L3 `3 × 2 × 1 = 6 orders`, then all six colored orderings in a small grid (246, 264, 426, 462, 624, 642 as pip dice or chips).
  Text "3 different numbers → 6 rolls".
- L4 `5 5 5` on the three dice: only one picture, `1 way`.

**sol1-add** (no chapter). Shelf visible; tally counter top-right.
- L1 `4 sets + 2 sets = 6 sets` (the step-1 and step-2 groups pulse), then `6 sets × 6 orders = 36 rolls`.
- L2 `36 + 6 = 42` (the step-0 group pulses), tally `42 / 216`.
- L3 `42/216 = 7/36` with `÷6` shown on top and bottom; `7/36` ring green, chime at the END of the line; choice chip D lights green.
- L4 the intro's two buttons return: `1/6 = 6/36` beside `7/36`, a small bar or 36-cell strip (6 cells vs 7 cells filled);
  `better than 1/6` lights green with "just barely!". Shows 1, 6, 6/36, 7/36.

**sol2** (chapter "Solution 2: the ends pick the middle"). Number line 1–6 again.
- L1 tag "sets of different numbers"; a chain `2 ? 6`: the smallest and largest circled, the middle a `?`.
- L2 equal hops from both ends meet at the middle tick (4): brace "same distance each side".
- L3 odd ticks (1, 3, 5) tinted purple, even ticks (2, 4, 6) tinted green; text "both odd or both even → whole-number halfway".
  Optional mini counter-example `1 ? 4`: halfway falls between ticks 2 and 3 (show a hollow dot between them, NOT the number 2.5,
  which is never said).
- L4 arcs over the line linking odd pairs `1–3`, `1–5`, `3–5`; each arc drops a dot on its midpoint tick (2, 3, 4: positions
  only, the tick labels already show them). Label `3 pairs`.
- L5 same for even pairs `2–4`, `2–6`, `4–6` (midpoints 3, 4, 5). Label `3 more → 6 sets`; the six sets match the shelf (tick them off).
- L6 `6 × 6 + 6 = 42` ✓; then a tag "when to pick it: dice with lots of faces".

**traps** (chapter "Common traps"). One trap card per pair of lines; the bad count row on the left, the red ✗ on the choice chip.
- L1 Choice C chip `1/6` ✗; the shelf's step-0 group greys out; tag "adding 0 counts!".
- L2 `36/216 = 1/6` (÷36), then the whole row struck, with the true `42/216` beside it in green.
- L3 Choice A chip `1/9` ✗; only the step-1 group stays lit: `4 sets × 6 = 24 rolls`.
- L4 `24/216 = 1/9` (÷24), struck whole.
- L5 Choice B chip `5/36` ✗; step-2 group greys out: `24 + 6 = 30` (step-1 rolls + all-same rolls).
- L6 `30/216 = 5/36` (÷6), struck whole.
- L7 Choice E chip `2/9` ✗; a fake shelf row `3 5 7` in red, with the number line's red ghost 7; "no 7 on a die!".
- L8 `42 + 6 = 48`, `48/216 = 2/9` (÷24), both struck whole. Shows 1 (extra set), 6, 48, 216, 24, 2/9.

**variant** (chapter "Your turn: eight-sided dice")
- Card: "Roll 3 fair eight-sided dice, numbered 1 to 8. What's the probability now?" with three 8-sided dice (diamond/octahedron
  silhouettes with a digit face, colored green/purple/amber). Same rule reminder: "can be put in an order with equal steps (adding 0 allowed)".
  NO answer choices, no numbers beyond 3, 8, 1.

**try2** pause card `<Countdown seconds={5}>`, variant card visible.

**variant-answer** (chapter "Eight-sided dice: the answer"). Number line 1–8.
- L1 `8 × 8 × 8 = 512 rolls`.
- L2 step 1: a chain start marker sweeps (dot to dot) from 1 to 6 → `step 1: 6 sets`; step 2: starts 1 to 4 → `step 2: 4 sets`.
- L3 chains `1 4 7` and `2 5 8` (+3 +3); `step 3: 2 sets`; `step 4` → `1 5 9` with 9 as red ghost ✗ "needs a 9".
- L4 `6 + 4 + 2 = 12 sets`, `12 × 6 = 72 rolls`.
- L5 `72 + 8 = 80` (eight all-same rolls `1 1 1 … 8 8 8`), `80/512 = 5/32` (÷16); `5/32` ring green + chime at the END of the line.

**recap** (chapter "Recap")
- L1 three-step card: "1. sort the dice  2. check every step size  3. don't forget step 0".
- L2 two tiles: `2 4 6 → 6 ways` and `5 5 5 → 1 way` (numbers on screen: 3, 6, 3, 1 as text: "3 different numbers: 6 ways",
  "3 of a kind: 1 way").
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Grab three dice and try it!" />`.

## Thumb (`Thumb` export, `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Better than 1 in 6?"**. Figure: the three big pip dice 4, 2, 6 (green, purple, amber),
with the sorted step chain `2 → 4 → 6` and `+2  +2` hop arrows under them. No answer, no fraction 7/36, no choices.

## meta.json (videos/2026-11-18-dice-equal-steps/meta.json)
- title: `AMC 8 Practice: Probability with Three Dice — Better Than 1 in 6?` (65 chars)
- description:
  ```
  AMC 8 practice problem on probability with three dice, solved by listing evenly spaced sets by step size and counting their orders. (Level 5 of 5)
  Three dice are rolled. Can the numbers line up with equal steps, like 2, 4, 6 or 5, 5, 5?
  Vantee shows two ways to count them: list by step size, and let the smallest and largest numbers pick the middle.
  Then the traps behind every wrong choice, and an eight-sided-dice version for you to try.

  <chapter lines from tts.py>
  ```
- pinned_comment:
  `Three fair dice are rolled. What's the probability the three numbers can be put in an order where each step adds the same amount (adding 0 is allowed)? A) 1/9  B) 5/36  C) 1/6  D) 7/36  E) 2/9. Comment your answer before you watch the solution!`
- created `2026-11-18`, question_id `amc_practice_amc8_counting_template:c1-957`, posts `[]`.
