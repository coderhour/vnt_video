# Build brief: 2026-11-29-straw-two-snips

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-579` (difficulty 5). Answer **2/11** (choice B,
index 1). Variant (10 cm straw, marks 1–9) answer **1/6**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (captions map in narration.json). Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A straw is \(12\) cm long, with marks at \(1, 2, 3, \ldots, 11\) cm. Two
different marks are chosen at random, and the straw is cut at both marks. What is the probability that the three pieces
can form a triangle?"
Choices (in this order, lettered A–E): 1/11, 2/11, 1/5, 1/4, 1/3 (use `\dfrac`).

Hook pattern: **real-world setup with a person** ("Priya snips her straw at two marks. Will the three pieces close into a
triangle?"). No size claim, no method, no choice ruled out. The bank has no `choice_notes`: all trap stories are worded
"what you'd get if…" or are exact facts (55 isn't divisible by 4 or 3), all checked in verify.py.

## Global rules
- **Timing:** the full question card AND the A–E choice row are on screen by ~8 s (card + choices appear together on
  question L1 "Hi, I'm Vantee.", at ~5 s; lines L2–L6 then highlight parts of it).
- Never show 2/11, 10/55, "10 good pairs", "5 or less", "shorter than half", the 55-dot pair triangle with green dots, or
  a ✓ on choice B before sol1-answer L3. "55 pairs" first appears in sol1-total L2; "10 good pairs" in sol1-walk L7.
- Pre-pause scenes (intro, question, asked, try1) show no piece lengths, no "6", no "half", no counts.
- Never show the variant's 1/6, 36, 6 good pairs or its shapes before variant-answer (variant + try2 cards show only
  the variant question, no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Fractions with `\dfrac`. No "≤" spoken as words on
  screen beyond what's said: "≤ 5" is fine as a label for "five or less".
- Answer reveals (sol1-answer L3, variant-answer L5): chime at the END of the line; strong motion beat only there.
- Traps in error red `#ef4343`, good pairs/pieces in success `#21c45d`, left cut teal `#0cc281`, right cut purple `#7b61ff`.

## Shared figure: the straw (drawn TO SCALE on purpose)
The marks are the content, so the straw is a true ruler: x = 360 → 1560 (100 px per cm), y = 380–440 (60 px tall,
rounded ends, pale yellow `#fde9a8` fill, thin stripes optional). Ticks at x = 360 + 100k for k = 1..11 (short dark
ticks, labels 1–11 below at 40 px). Ends labelled 0 and 12 cm in grey. Nothing here can hint at the probability, so no
off-scale concern. Scissors icon + dashed red cut line at a chosen mark. Pieces separate by sliding apart 20 px.
Reuse it scaled 0.7 at the top (y ≈ 150) in solution scenes.
Pair map (sol1-walk, sol1-answer): a triangle of 55 dots, row = left cut x (1..10), column = right cut y (x+1..11),
dot spacing 56 px, origin ~ (980, 230); label rows "left 1..10" and columns "right 2..11". The 10 good pairs form a small
triangle (rows 2–5, columns 7–10).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the straw, big, centered. On "snips" scissors cut at marks 4 and 9 (dashed lines), the three pieces slide
apart a little; a "△ ?" bubble on "triangle". Pieces do NOT assemble into a triangle (no outcome shown). A small "Priya"
name tag. No numbers besides the tick labels.

### question, 6 lines
Straw slides up (scale 0.7, y ≈ 150); question card + A–E choice row appear on L1 together.
- L2: highlight "12 cm"; the straw's end label 12 pulses. Numbers: 12.
- L3: highlight "marks at 1, 2, 3, …, 11"; the ticks light up left to right. Numbers: 1, 2, 3, 11.
- L4: highlight "two different marks … cut at both". No new numbers.
- L5: highlight "probability … form a triangle".
- L6: choice chips pulse one by one as read. Numbers: 1/11, 2/11, 1/5, 1/4, 1/3.

### asked, 2 lines
"What we know" panel. L1: three generic bars a, b, c and the row "any two together > the third" (no numbers; the
spoken "three" is the pieces, show "3 pieces"). L2: row "probability = good cut pairs ÷ all pairs of marks".

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the question card + choices still visible.

### sol1-rule (chapter "Solution 1: walk the left cut"), 4 lines
- L1: the three bars; the longest one outlined.
- L2: row `longest < other two together`, and `a + b + c = 12`. Numbers: 12.
- L3: row `longest < half of 12` → green pill "every piece ≤ 5 cm". Numbers: 12, 5.
- L4: a flat example: bars 6, 3, 3 lying on one line (the 3 + 3 collapse onto the 6), red tag "flat: no triangle".
  Label the long bar "6" and bracket the two short bars "6 together" (no separate lengths: they aren't said). Numbers: 6.

### sol1-total, 2 lines
- L1: rows `first mark: 11 choices`, `second: 10`. Numbers: 11, 10.
- L2: `11 × 10 ÷ 2 = 55 pairs`; the 55-dot pair map fades in (all grey). Numbers: 11, 10, 2, 55.

### sol1-walk, 7 lines
Straw at top with a teal left-cut marker and a purple right-cut marker; the pair map at right.
- L1: left-cut marker; first piece highlighted; label "left cut ≤ 5". Numbers: 5.
- L2: right-cut marker; last piece highlighted; label "right cut ≥ 7" (last piece = 12 − right ≤ 5). Numbers: 5, 7.
- L3: left cut at 1: other two pieces bracketed "11"; one bracket red "≥ 6"; map row 1 greys out with a red ✗.
  Numbers: 1, 11, 6.
- L4: left 2, right 7: pieces labelled 2, 5, 5 green; map dot (2,7) turns green. Numbers: 2, 5, 7.
- L5: left 3: right steps 7 → 8 (marker hops mark to mark, no smooth slide), dots (3,7), (3,8) green, tag "2";
  then left 4: right 7, 8, 9, dots green, tag "3". Numbers: 3, 7, 8, 2, 4, 9.
- L6: left 5: right 7, 8, 9, 10, dots green, tag "4". Numbers: 5, 7, 8, 9, 10, 4.
- L7: row `1 + 2 + 3 + 4 = 10 good pairs` beside the green staircase. Numbers: 1, 2, 3, 4, 10.

### sol1-answer, 3 lines
- L1: `P = 10 good ÷ 55 pairs`. Numbers: 10, 55.
- L2: `\dfrac{10}{55} = \dfrac{10 ÷ 5}{55 ÷ 5}`. Numbers: 10, 55, 5.
- L3: `= \dfrac{2}{11}`; choice B chip turns green with ✓ (strong beat). Chime at line end. Numbers: 2/11.

### sol2 (chapter "Solution 2: list the shapes"), 6 lines
- L1: three empty slots `□ + □ + □ = 12`, tag "each ≤ 5". Numbers: 3, 5, 12.
- L2: `5 + 5 + 5 = 15`, `15 − 12 = 3` shown as "take 3 away". Numbers: 5, 15, 3.
- L3: three shape cards, each with a mini triangle drawn from those lengths (to scale): {2,5,5}, {3,4,5}, {4,4,4}.
  Numbers: 2, 5, 3, 4.
- L4: under each card, the orders as mini straws: 2-5-5 / 5-2-5 / 5-5-2 (3), the six orders of 3-4-5 (6), 4-4-4 (1).
  Numbers: 3, 6, 1.
- L5: `3 + 6 + 1 = 10` green, "again!". Numbers: 10.
- L6: "When to use it" pill: "small total, only a few shapes". No numbers.

### traps (chapter "Common traps"), 6 lines
One red card per wrong choice, headed by its value; the voiced card full opacity.
- L1–L2 (1/4): a tiny "any spot" stick with a smooth cut; then the marks ruler; row `55 ÷ 4 = ?` → red "not whole",
  strike the 1/4 chip. Numbers L1: 1/4. L2: 55, 1/4 (show 4 inside the row).
- L3 (1/3): `55 ÷ 3 = ?` red "not whole", strike 1/3. Numbers: 1/3, 55.
- L4–L5 (1/11): `11 × 10 = 110` (no ÷ 2, red), then `\dfrac{10}{110} = \dfrac{1}{11}`, then a note "each pair = 1
  choice" and strike. Numbers L4: 1/11, 110. L5: 10, 110, 1/11.
- L6 (1/5): `\dfrac{1}{5} = \dfrac{11}{55}` vs green "we found 10"; strike. Numbers: 1/5, 11, 55, 10.

### variant (chapter "Your turn: a ten-centimeter straw"), 2 lines
New straw 0 → 10 cm (x = 460 → 1460, 100 px/cm, ticks 1–9). L1 numbers: 10, 1, 9. L2: "△ ?" bubble, "probability?"
No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Ten centimeters: the answer"), 5 lines
- L1: `10 ÷ 2 = 5 → each piece ≤ 4`; `9 × 8 ÷ 2 = 36 pairs`. Numbers: 10, 4, 9, 8, 2, 36 (5 shown as the half).
- L2: `4 + 4 + 4 = 12`, take 2 away → shape cards {2,4,4}, {3,3,4}. Numbers: 4, 12, 2, 3.
- L3: 3 mini straws under each card; `3 + 3 = 6 good pairs`. Numbers: 3, 6.
- L4: `\dfrac{6}{36}`. Numbers: 6, 36.
- L5: `= \dfrac{1}{6}` green badge, chime at line end. Numbers: 1/6.

### recap (chapter "Recap"), 3 lines
- L1: card "3 pieces make a triangle ⇔ every piece < half the total" (no other numbers).
- L2: card "good cut pairs ÷ all pairs" (text only).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy snipping!" />`.

## Titles (5 title + thumb-hook pairs)
1. Can 3 Straw Pieces Make a Triangle? | AMC 8 Probability (55) / thumb "Two Snips. Odds?"
2. Cut a 12 cm Straw Twice: Triangle? | AMC 8 Probability (54) / "Will It Close?"
3. 12 cm Straw, Two Cuts: Triangle Odds? | AMC 8 Probability (57) / "Snip, Snip… △?"
4. Snip a Straw Twice: Do the Pieces Fit? | AMC 8 Probability (58) / "Triangle or Not?"
5. Straw Cut at Two Marks: Triangle? | AMC 8 Probability (53) / "Will It Close?"
Picked 1: it carries "triangle" and the question a kid would ask in plain words; 2 is close but "Triangle?" alone is vaguer.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Two Snips. Odds?"**. Figure: the straw (to scale, ticks 1–11) with two red
scissors cuts at 4 and 9 and a dashed "△ ?" outline above it. Never 2/11, no choice row, no counts.

## meta.json
Written at `videos/2026-11-29-straw-two-snips/meta.json` (chapters left out: add them from tts.py).
