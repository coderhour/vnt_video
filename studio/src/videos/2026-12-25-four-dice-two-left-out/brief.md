# Builder brief: 2026-12-25-four-dice-two-left-out

Question `amc_practice_amc10_counting_template:c2-043` (AMC 10, level 4, no bank figure).
"Four fair six-sided dice are rolled. What is the probability that the four numbers are all different and their sum is a multiple of 4?"
Choices A 1/324 / B 1/27 / C 5/72 / **D 2/27** (correct_index 3) / E 4/15.
Core trick: four different numbers from 1–6 leave out two; sum = 21 − (left-out pair), so count the left-out pairs, then × 24 orders.
Contract: `narration.json` + `verify.py` (runs from anywhere, asserts every number below). Variant: multiple of 5 → **1/18**.
Hook pattern: **surprise** (assigned; true: P(some match) = 13/18, called back in sol2-chance line 3). Sign-off: `SignOff text="Keep that pencil rolling!"`.
Nearest video: `2026-12-21-different-dice-even-total` (AMC 8, three dice, even sum, parity). Different method: no left-out pair there.

## Packaging
Title (59 chars): **4 Dice, No Repeats: What's the Chance? | AMC 10 Probability**. Thumb hook: **"Lucky roll?"**.
Pairs considered: (1, chosen) "4 Dice, No Repeats: What's the Chance?" / "Lucky roll?"; (2) "Can You Beat This Four-Dice Puzzle?" / "All different?";
(3) "4 Dice, Two Rules: How Likely?" / "Pass both?"; (4) "It Looks Easy: Four Different Dice" / "Count again?"; (5) "The Four-Dice Shortcut" / "Who's missing?".
(1) beats (3): it says what the rule is and reads on its own in 38 characters. (5) gives away the key idea.
Thumb (`ThumbFrame`): chip "AMC 10 Practice"; lines "Lucky", "roll?" ("roll?" in red #ef4343); figure = four big dice, slightly tumbled, showing 6, 3, 1, 2.
No total, no left-out numbers, no fraction, no choices.

## Shared figures
- **Die**: white rounded square, dark pips in the standard layout (six = two columns of three). 150 px in the opening scenes, 96 px in lists.
  Four dice in a row at 150 px: centres x = 600, 840, 1080, 1320, y = 400.
- **Number tile**: 100 px rounded square with a numeral ≥ 56 px, used for SETS (order doesn't matter), so sets never look like rolls. The six tiles 1–6 in a row:
  centres x = 460, 660, 860, 1060, 1260, 1460, y = 260.
- Colours: rolled / in the set = green #0cc281; left out = purple #7b61ff outline, tile dimmed; fails = red #ef4343.
- **Pair grid** (15 cells, sol2-pairs): for left-out pair a < b, cell 120 × 100 with top-left corner x = 1000 + 130(b − 2), y = 230 + 110(a − 1). Column headers b = 2…6 at y 185,
  row headers a = 1…5 just left of each row's FIRST cell. Each cell shows "a, b" (≥ 40 px). Cells with a ≥ b are not drawn. Right edge 1640, bottom 770.
- Everything above y 860; maths ≥ 48 px; fractions with `\dfrac`.

## Scenes (line indices 0-based)
- **intro** (0–1): four dice on screen from frame 0. Line 0: they settle on 5, 2, 5, 4; the two 5s glow, "match". Line 1: they turn to 6, 3, 1, 2; chips "no match" and "special total?".
  Turn each die by discrete face changes, no face between numbers.
- **question** (0–2): full question card at once, dice small above it. Line 0 underlines "Four fair six-sided dice". Line 1 highlights "all different" and "sum is a multiple of 4",
  then the choices row A–E. Line 2 = shared name line.
- **asked** (0–2): three rows, one per line, columns "all different?" / "multiple of 4?". Line 0: 6 3 1 2, "6 + 3 + 1 + 2 = 12", tick, tick.
  Line 1: 3 5 3 1, "= 12", red cross (the two 3s glow red), tick. Line 2: 2 4 5 6, "= 17", tick, red cross.
- **try1**: pause card, `<Countdown seconds={5}>`, question and choices visible.
- **sol1-totals** (0–3): line 0: dice turn into tiles, label "set = which numbers, any order". Line 1: "1 + 2 + 3 + 4 = 10". Line 2: "3 + 4 + 5 + 6 = 18".
  Line 3: number line 10 … 18 (centres x = 480 + 120(n − 10), y = 650), 12 and 16 circled green.
- **sol1-twelve** (0–3): header "total 12", tile row 1–6. Line 1: tile 1 struck, "2 + 3 + 4 + 5 = 14, too big"; then 1 back and tile 2 struck, "1 + 3 + 4 + 5 = 13, too big".
  Line 2: tiles 1 and 2 lock green, "12 − 3 = 9". Line 3: sets {1, 2, 3, 6} and {1, 2, 4, 5} appear, each on its words.
- **sol1-sixteen** (0–3): mirror layout, header "total 16", the two sets from before kept small at the left. Line 1: tile 6 struck, "5 + 4 + 3 + 2 = 14, too small"; then tile 5 struck,
  "6 + 4 + 3 + 2 = 15, too small". Line 2: 5 and 6 lock green, "16 − 11 = 5". Line 3: sets {1, 4, 5, 6} and {2, 3, 5, 6}; counter "4 sets".
- **sol1-orders** (0–4): line 0: set {1, 2, 3, 6} lands on four dice in three different orders (6312, 1236, 3621), then four slots "die 1 … die 4" get "4 choices, 3, 2, 1" on their words.
  Line 1: "4 × 3 × 2 × 1 = 24". Line 2: "4 × 24 = 96". Line 3: "6 × 6 × 6 × 6 = 1296" (≥ 48 px, own row).
  Line 4: "96/1296 = 2/27" with "÷ 48" on top and bottom, Answer badge, choice D, chime at the END of the line.
- **sol2-leftout** (0–3): line 0: tiles 1–6; 6, 3, 1, 2 go green onto the dice, "?" over the rest. Line 1: tiles 4 and 5 turn purple, label "left out".
  Line 2: "1 + 2 + 3 + 4 + 5 + 6 = 21", then "dice total = 21 − left-out pair", example "21 − (4 + 5) = 12". Line 3: "21 = 20 + 1" (20 in green, "multiple of 4"), then
  21 dots as five groups of 4 and one single: taking away a pair that also has one single leaves whole groups of 4. Text "left-out pair = (multiple of 4) + 1".
- **sol2-pairs** (0–4): pair grid at right, text at left (x 160–920). Line 0: "smallest 1 + 2 = 3, largest 5 + 6 = 11"; strip 3 … 11 with 5 and 9 circled.
  Line 1: cells (1,4), (2,3), then (3,6), (4,5) turn green on their words, "= 5" and "= 9". Line 2: "4 out of 15" as 4/15 with the note "when all four differ".
  Line 3: two sample cells send out their four numbers, "24 orders" under each: (4,5) → 1 2 3 6 and (1,2) → 3 4 5 6. Line 4: all 15 cells pulse once, "equally likely".
- **sol2-chance** (0–5): line 0: four empty dice slots. Line 1: slots get "6/6" (first die, silent label "anything"), 5/6, 4/6, 3/6 on their words. Line 2: "5/6 × 4/6 × 3/6 = 5/18". Line 3:
  "5/18 < 1/3" and the intro's 5 2 5 4 roll small, "match: 13/18". Line 4: "5/18 × 4/15 = 20/270 = 2/27", labels "all different" and "good pair" under the factors, chime at end.
  Line 5: tip card "Taking most of a small group? List who's left out."
- **traps** (0–4): red trap cards. Line 0: A, "4/1296 = 1/324", "× 24 orders" dashed. Line 1: B, "2 × 24 = 48, 48/1296 = 1/27". Line 2: C, "5/18 × 1/4 = 5/72".
  Line 3: on the same card, "4/15 > 1/4" with a 15-cell bar, 4 filled, and the quarter mark at 3.75 cells. Line 4: E, "4/15", the factor "× 5/18" dashed.
- **variant** (0–1): card "Four fair six-sided dice are rolled. What is the probability that the four numbers are all different and their sum is a multiple of 5?"
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-sol** (0–5): line 0: number line 10 … 18, 10 and 15 circled. Line 1: "21 − 10 = 11", purple tiles 5, 6. Line 2: "21 − 15 = 6", pairs 1, 5 and 2, 4.
  Line 3: 3, 3 struck in red. Line 4: "3 × 24 = 72", "72/1296". Line 5: "= 1/18", Answer badge, chime at end.
- **recap** (0–2): line 0: tiles 1–6, four green, two purple ("count these"). Line 1: "same 4 numbers → 4 × 3 × 2 × 1 = 24 orders".
  Line 2: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil rolling!" />`.

## Global rules
- Never show 2/27 as an answer before sol1-orders line 4 (only as a neutral choice); never mark D early. Never show 1/18 before variant-sol line 5.
- Never show the left-out idea (purple tiles, 21, the pair grid) before sol2-leftout; not on the thumb, the pause card or in solution 1.
- 5/18 appears first in sol2-chance line 2 and 13/18 in line 3, never in the intro.
- "24" appears first in sol1-orders line 1; "4 sets" first in sol1-sixteen line 3.
- Always label 4/15 "when all four differ": it is Choice E, not the answer.
- The stories for wrong choices describe the calculation, never what students do.
- Chapters: The question / Solution 1: list the sets / Solution 2: who's left out? / Common traps / Your turn: a variant / Recap (≥ 10 s: raise the recap `hold` if `tts.py` warns).
- Replace the "CHAPTERS" line in `videos/2026-12-25-four-dice-two-left-out/meta.json` with the list from `tts.py`. No mp4 is rendered (`"mp4": "pending"`).
