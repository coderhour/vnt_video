# Build brief: 2026-11-30-red-used-up-second

AMC 10-style explainer, question `amc_practice_amc10_counting_template:c2-058` (difficulty 5). Answer **17/56** (choice B,
index 1). Variant (2 red, 3 white, 5 blue; P(red second)) answer **2/7**.
`narration.json` (56 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860. App-first: no full render (meta `"mp4": "pending"`).

Bank prompt (verbatim on the question card): "A bag has \(3\) red, \(4\) white and \(5\) blue marbles. All \(12\) are drawn one
at a time at random, without replacement. A color is used up when its last marble is drawn. What is the probability that
red is the second color to be used up?"
Choices (A–E): A 1/4, B 17/56, C 1/3, D 25/56, E 31/56 (render with `\dfrac`, >= 48 px).

Hook pattern: **surprise** (as assigned): "Red has the fewest marbles, yet it runs out first less than half the time."
True: P(red first) = 25/56 < 28/56 (verify.py). It doesn't show the answer. Sign-off: "Happy solving!"

## Words and colours
- Marbles: circles r = 30 px with a soft highlight. Red `#ef4343`, white = `#ffffff` fill with `#9aa3ad` 3 px outline (must
  read on the light background), blue `#3b82f6`. NOTE red is also the trap colour: trap cards use a red border/tag, never
  a red marble shape, so the two don't blur.
- "The row" = the 12 marbles in draw order, left to right: slots 1..12 at x = 300 + 120(k−1) (k = 1..12, so x 300..1620),
  y = 330 (centre), small grey slot numbers 1..12 under them at y = 390 (36 px). An arrow "draw order →" above the row.
  The LAST slot (12, x = 1620) gets a dashed `#7b61ff` ring "last marble" whenever the backward idea is in play.
- "Used up" marker: a small dark tag "out" with a down-tick on a colour's last marble. The ranking strip = three pills
  "1st out / 2nd out / last out" at y = 520, x centres 660 / 960 / 1260; the colour that fills each pill is a mini marble.
  The middle pill ("2nd out") is primary `#0cc281` outlined = the goal.
- "Cover up a colour" = that colour's marbles fade to 15 % and get a grey cross-hatch; they stay in place (no reshuffle).
- Probability rows: KaTeX on the right or below the row, `\dfrac`, rows >= 56 px, each ends before x ~ 1880.
- Never show 17/56 big, a check on B, or the sum 7+10=17 before sol1-sum L3. Never show 2/7 as a result before
  variant-answer L5 (the 2/7 factor in L1 is a different quantity: label it "red outlasts blue" so it isn't read as the answer;
  put the result slot as "?" until L5). Never show 25/56 as "red first" in the intro (hook says only "less than half":
  show a bar under 1/2, no number).

## Example rows (checked in verify.py)
- ROW_W = B R W B W B R B W B R W (slots 1..12). Last marble white. Last blue = slot 10, last red = slot 11, last white = 12
  → blue 1st out, red 2nd out, white last out.
- ROW_B = W R B W B R W B W R B B. Last marble blue. Last white = slot 9, last red = slot 10, last blue = 12
  → white 1st, red 2nd, blue last.
Both have exactly 3 R, 4 W, 5 B (asserted).

## Scenes

### intro (chapter "The question" at 0:00), 2 lines
Frame 0: the bag (rounded sack shape, centre (960, 420), ~420 px wide) with 12 marbles visible inside (3 red, 4 white, 5
blue, fixed seeded positions), a count chip under it: "3 red · 4 white · 5 blue".
- L1: a horizontal bar "P(red runs out first)" at y ~ 720, x 560..1360 with a tick at the midpoint labelled "1/2"; the fill
  grows to just short of the tick (25/56 of the bar ≈ 44.6 %) and stops; a red marble icon on the bar's left. Pop "less
  than half" tag. NO number on the fill. Numbers said: none (fractions only as "half"); "1/2" tick ok.
- L2: bar fades; three pills "1st out / 2nd out / last out" appear, a red marble drops into "2nd out" with a "?" on it.

### question, 6 lines
Bag shrinks to the left (centre (330, 420), scale 0.6); prompt card on the right (x 700..1860) slides in by L1–L2 so the full
question is up by ~8 s. Choice row A–E under the card (y ~ 760), visible by L6.
- L1 "Hi, I'm Vantee.": card slides in.
- L2: highlight "3 red, 4 white and 5 blue". Numbers 10 (AMC 10), 3, 4, 5.
- L3: highlight "All 12 … one at a time … without replacement"; one marble hops out of the bag. Numbers 12.
- L4: highlight the "used up" sentence.
- L5: highlight "red … second color to be used up".
- L6: choices pulse one by one as said: 1/4, 17/56, 1/3, 25/56, 31/56. No colouring of any choice.

### asked, 3 lines
- L1: the 12 marbles fly out of the bag one by one into the row as ROW_W (slots 1..12, left to right, ~4 frames apart).
- L2: walk left to right: at slot 10 (last blue) an "out" tag + blue fills the "1st out" pill; at slot 11 (last red) "out"
  + red fills "2nd out"; at slot 12 (last white) "out" + white fills "last out". (This is just an example row; a small grey
  "one possible order" chip top-right.)
- L3: the "2nd out" pill glows primary; goal text "Goal: P(red is 2nd out)".

### try1 (pause), hold 5
PauseCard `<Countdown seconds={5}>`, question card shrunk with choices still visible.

### sol1-last (chapter "Solution 1: read it backward"), 5 lines
Row = ROW_W again (fresh, no tags).
- L1: a big "←" arrow sweeps right-to-left over the row; label "read from the END". Slot 12 gets the purple dashed ring.
- L2: slot 12's white marble glows; the "last out" pill fills white from it. Text: "last marble's color = last color used up".
- L3: all 12 slots flash briefly in turn (fast shimmer) with "any marble: 1 in 12 to be last". Numbers 12.
- L4: a three-bar split of the last slot: three stacked chips at right (x ~ 1500..1860, y 520..760):
  red "3/12", white "4/12", blue "5/12", appearing as said. (12 tiny marbles grouped 3/4/5 under the chips is a nice touch.)
- L5: the red chip gets a grey strike + "red last, not 2nd" tag. Numbers 3/12 stays visible.

### sol1-white, 6 lines
Row = ROW_W, slot 12 white highlighted with "case 1: last = white", chip "4/12" pinned top-right.
- L1: all 4 white marbles fade + hatch (covered). Numbers 4/12 (chip).
- L2: the remaining red/blue marbles; text "red 2nd ⇔ red runs out after blue".
- L3: the red and blue marbles slide together into a compact strip of 8 (keep order: B R B B R B B R from ROW_W minus
  whites → B R B B R B B R; i.e. reds at strip positions 2, 5, 8), y = 560, x = 660 + 90(j−1). The last one (a red) gets
  the purple ring "latest of red & blue".
- L4: small note "white at the end ≠ any change to how red & blue mix" (no numbers).
- L5: strip shuffles ONE time (seeded, step-wise swaps, not a smooth tween through overlaps) to show the latest could be any
  of 8; then chip "3/8" (3 red out of 8). Numbers 8, 3, 3/8.
- L6: row "\dfrac{4}{12} \times \dfrac{3}{8} = \dfrac{1}{8}" at y ~ 760. Numbers 4/12, 3/8, 1/8.

### sol1-blue, 3 lines
Row = ROW_B (cross-fade), slot 12 blue with "case 2: last = blue", chip "5/12".
- L1: the 5 blue marbles covered (hatch). Red/white remain.
- L2: red/white slide into a strip of 7: from ROW_B minus blues → W R W R W W R (reds at strip positions 2, 4, 7), last (red)
  ringed. Chip "3/7". Numbers 7, 3, 3/7.
- L3: row "\dfrac{5}{12} \times \dfrac{3}{7} = \dfrac{5}{28}". Numbers 5/12, 3/7, 5/28.

### sol1-sum, 3 lines
Two case cards side by side (left "last = white": 1/8; right "last = blue": 5/28), struck red-last card faint below.
- L1: under them "\dfrac{1}{8} = \dfrac{7}{56}", "\dfrac{5}{28} = \dfrac{10}{56}". Numbers 1/8, 7/56, 5/28, 10/56.
- L2: "\dfrac{7}{56} + \dfrac{10}{56} = \;?" (no result yet). Numbers 7, 10.
- L3: result "\dfrac{17}{56}" with Answer badge "B", chime at line END. Choice B gets a green check.

### sol2-split (chapter "Solution 2: first, last, and the rest"), 3 lines
- L1: the three pills "1st out / 2nd out / last out" with a red marble hopping into each in turn.
- L2: equation strip "P(1st) + P(2nd) + P(last) = 1" (red marble icons for "red"). Numbers 1.
- L3: "P(last) = \dfrac{3}{12} = \dfrac{14}{56}" under the "last out" pill; tiny ROW with a red marble in slot 12.
  Numbers 3/12, 14/56.

### sol2-first, 8 lines
- L1: "red 1st out ⇔ white and blue both outlast red". Small mini-row example: a row where red is 1st out is optional; keep
  it text + pills (red in "1st out").
- L2: row "\dfrac{4}{12} \times \dfrac{5}{8} = \dfrac{5}{24}" with tag "last = white, blue outlasts red" (5 blue of the 8
  red+blue). Numbers 4/12, 5/8, 5/24.
- L3: row "\dfrac{5}{12} \times \dfrac{4}{7} = \dfrac{5}{21}" tag "last = blue, white outlasts red" (4 white of the 7).
  Numbers 5/12, 4/7, 5/21.
- L4: "\dfrac{35}{168} + \dfrac{40}{168} = \dfrac{75}{168}". Numbers 168, 35, 40, 75.
- L5: "\dfrac{75}{168} = \dfrac{25}{56}" → fills the "1st out" pill: "25/56". Numbers 75/168, 25/56.
- L6: "\dfrac{56 - 25 - 14}{56}" under the "2nd out" pill. Numbers 56, 25, 14.
- L7: "= \dfrac{17}{56}" green, small check "same as Solution 1". Numbers 17/56.
- L8: tip card "Middle place hard? Find first + last, subtract from 1." No numbers.

### traps (chapter "Common traps"), 5 lines
One red-bordered trap card per line, stacked on the right; the three pills strip stays on the left as the reference
(red marble moves into the pill each trap is about).
- L1: card "A  1/4 = P(red LAST)" — red marble in "last out". Numbers 1/4.
- L2: card "D  25/56 = P(red FIRST)" — red marble in "1st out". Numbers 25/56.
- L3: card "E  31/56 = 17/56 + 14/56 = P(red 2nd) + P(red last)" — red marble in both "2nd" and "last" (two ghosts).
  Numbers 31/56 (+ the sum on the card: 17/56 + 14/56 = 31/56).
- L4: card "C  1/3 ← if all 3 places were equally likely" — three pills each tagged "1/3?". Numbers 1/3.
- L5: on card C: "Blue last: 5/12, not 4/12" (4/12 struck). Numbers 5/12, 4/12 ("five in twelve, not four").

### variant (chapter "Your turn: a smaller bag"), 2 lines
Bag again with 10 marbles: chip "2 red · 3 white · 5 blue". L2: pills with red "?" in "2nd out". Numbers 2, 3, 5.

### try2 (pause), hold 5
PauseCard `<Countdown seconds={5}>`, variant card visible.

### variant-answer (chapter "Smaller bag: the answer"), 5 lines
- L1: case card "last = white: \dfrac{3}{10}" then "red outlasts blue: \dfrac{2}{7}" (2 red of the 7 red+blue).
  Numbers 3/10, 2/7.
- L2: "\dfrac{3}{10} \times \dfrac{2}{7} = \dfrac{6}{70}". Numbers 6/70.
- L3: case card "last = blue: \dfrac{5}{10}", "red outlasts white: \dfrac{2}{5}" (2 red of the 5 red+white),
  "= \dfrac{14}{70}". Numbers 5/10, 2/5, 14/70.
- L4: "\dfrac{6}{70} + \dfrac{14}{70} = \dfrac{20}{70} = \;?" Numbers 6, 14, 20/70.
- L5: result "\dfrac{2}{7}" green, chime at line end.

### recap (chapter "Recap"), 3 lines
- L1: the row with the big "←" arrow again; title text "Read the order backward".
- L2: slot 12 ringed → "last out"; then that colour hatched → the next latest ringed → "2nd out". Two-step animation.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`, chip "AMC 10 Practice")
Hook text (96 px): **"Peek at the END"** with "END" in primary `#0cc281` (shares no word with the title "Which Marble Color
Runs Out Second?"). Figure: the 12-marble row ROW_W big (r ~ 38 px, two rows of 6 is NOT ok: keep one row, scale to fit
~1180 px wide) with a curved purple arrow from the right end back toward the left and the purple ring on the last marble;
under the row the three pills "1st / 2nd / last out" with a red marble + "?" in "2nd". No fractions, no answer, no choices.

## Title choice (meta.json)
1. "Which Marble Color Runs Out Second? | AMC 10 Probability" + thumb "Peek at the END"  ← chosen
2. "Red, White, Blue: Who Runs Out Second? | AMC 10 Probability" + "Start at the End"
3. "Fewest Marbles, Yet Not First Out? | AMC 10 Probability" + "Red Gone 2nd?"
4. "Last Marble Tells All: Red Out 2nd? | AMC 10 Probability" + "3 · 4 · 5 Marbles"
5. "Which Color Runs Out Second? | AMC 10 Probability" + "Read It Backward"
#1 beat #2: it carries "marble" (the word parents search for) and the puzzle in 56 chars; #2 has no "marble".
