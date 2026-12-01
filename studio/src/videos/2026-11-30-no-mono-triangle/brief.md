# Build brief: 2026-11-30-no-mono-triangle

AMC 10-style explainer, question `amc_practice_amc10_counting_template:c2-025` (difficulty 5). Answer **12** (choice B,
index 1). Variant (same 5 points, segment AB must be red) answer **6**.
`narration.json` (55 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860. App-first: no full render (meta `"mp4": "pending"`).

Bank prompt (verbatim on the question card): "Each of the \(10\) segments that join \(5\) points (every two points are joined)
is colored red or blue. How many colorings have no triangle whose three sides are all the same color?"
Choices (A–E): A 10, B 12, C 24, D 30, E 60 (>= 48 px).

Hook pattern: **surprise** (as assigned): with 6 points every red/blue coloring has a one-color triangle (true: R(3,3)=6,
brute-forced over all 2^15 colorings in verify.py); with 5 some escape. Sign-off: "See you at the next one!"
Thumb hook (chosen with the title): **"How Many Escape?"**

## Figure and colours
- The five points = regular pentagon, centre (960, 430), radius 260 (main stage version):
  A (960, 170), B (1207, 350), C (1113, 640), D (807, 640), E (713, 350). Dots r = 14 px, dark `#333`, labels A–E at
  >= 48 px just outside each dot (radially outward ~50 px). The bank has no labels; adding them is fine.
  When the figure shares the stage with a right-hand panel, use the same shape scaled 0.75 around centre (560, 430).
- Segments: red `#ef4343`, blue `#3b82f6`, 8 px, round caps; uncoloured = grey `#c8cdd3` 5 px. Red is also the trap colour:
  trap cards use a red border/tag only, never a red segment as decoration, so the two don't blur.
- "One-color triangle" highlight = that triangle's interior filled in its colour at 25 % + a pulsing outline.
- "Good" pentagon/star coloring (used often): red = pentagon A-B-C-D-E-A (the 5 outer sides), blue = star
  A-C, C-E, E-B, B-D, D-A. This coloring is valid (verify.py). Note: it is ONE of the 12; never label it "the answer".
- Never show "12" as a result, a check on B, or 120/5/2 = 12 before sol1-count L6. Never show 6 as the variant result before
  variant-answer L4 (in sol2 the "6" is the number of partner pairs: keep the label "A's partners: 6 ways", not a result slot).

## Scenes

### intro (chapter "The question" at 0:00), 2 lines
Frame 0: left half a hexagon of 6 points (centre (500, 430), radius 230) with all 15 segments coloured (fixed seeded
colouring), right half the pentagon of 5 points (centre (1420, 430), radius 230) with all 10 segments grey.
- L1: the six-point drawing's segments colour in quickly (any fixed red/blue colouring); then one one-color triangle in it
  flashes (fill + pulse) with a tag "always!". Pick the colouring from code: ANY colouring works (verify.py), just find and
  highlight one mono triangle in it. Number said: six (show "6 points" chip).
- L2: the five-point drawing colours in as the good pentagon/star coloring; a tag "no one-color triangle" + a big "How many?"
  chip. Show "5 points" chip. No count.

### question, 5 lines
Hexagon fades; pentagon moves to the left (scale 0.75, centre (560, 430)), segments back to grey. Prompt card on the right
(x 980..1860) slides in during L1–L2 so the full question is up by ~8 s. Choice row A–E under the card (y ~ 760), visible by L5.
- L1 "Hi, I'm Vantee.": card slides in.
- L2: highlight "5 points … every two points are joined"; the 10 grey segments draw in one by one (fast). Numbers 10 (AMC 10), 5.
- L3: highlight "10 segments … red or blue"; a counter "10 segments" ticks 1..10 as each segment flashes. Numbers 10.
- L4: highlight "no triangle whose three sides are all the same color".
- L5: choices pulse one by one as said: 10, 12, 24, 30, 60. No colouring of any choice.

### asked, 3 lines
Pentagon (left, scaled) with the good pentagon/star coloring.
- L1: one triangle, A-C-D (sides AC blue, CD red, AD blue in the pentagon/star coloring), lights up with a soft fill.
  Text "triangle = any 3 points".
- L2: that triangle gets a green check "both colors"; then a second small example at right: a mini triangle with all three
  sides red and a red cross "not allowed".
- L3: chip "2^10 = 1024 colorings" (KaTeX `2^{10} = 1024`), then "which survive?". Numbers 2, 10, 1024.

### try1 (pause), hold 5
PauseCard `<Countdown seconds={5}>`, question card shrunk with the figure and choices still visible.

### sol1-point (chapter "Solution 1: two of each at every point"), 7 lines
Main pentagon (centre (960,430), r 260) on the left half is fine too; right panel for text rows. All segments grey to start.
- L1: zoom/glow on point A; label "A".
- L2: the four segments from A (AB, AC, AD, AE) thicken and pulse one by one; chip "4 segments at A".
- L3: AB, AC, AD turn red (as each is named). AE stays grey. Number 3: chip "3 red?".
- L4: triangle B C D outlined dashed. Then its side BC flashes red briefly → triangle A-B-C fills red with a red X "red
  triangle!"; reset BC to grey dashed. (Show the "any side red" idea with one example side.)
- L5: BC, BD, CD all turn blue → triangle B-C-D fills blue + red X "blue triangle!".
- L6: row "no point has 3 red" then "no point has 3 blue" (stacked rows on the right panel).
- L7: reset; at A: AB, AC red, AD, AE blue (2 + 2), row "4 = 2 red + 2 blue at EVERY point". Numbers 4, 2, 2.

### sol1-loop, 7 lines
Pentagon, start with grey segments.
- L1: tiny "2 red" badges appear at each of the five points.
- L2: draw the red path A→B→C→D→E→A segment by segment with a moving dot (a walker) along red; it returns to A.
  (Use the pentagon order so the loop is easy to read.)
- L3: side panel: a red triangle loop on 3 points (mini figure) with red X "red triangle".
- L4: side panel: a mini figure, red 4-loop A-B-C-D-A with E outside; E's two dashed red tries go to B and C, which glow
  "already has 2"; red X. Numbers four, five said only as words "four points", "fifth": show chips "4" and "5th".
- L5: main figure: red pentagon A-B-C-D-E solid, label "red loop = pentagon".
- L6: the other 5 segments draw in blue as a star (A-C, C-E, E-B, B-D, D-A), label "blue = star, no triangle".
- L7: two-way arrow row: "red loop ⇄ good coloring".

### sol1-count, 6 lines
Right panel KaTeX rows; left a row of 5 empty slots for "the order the loop visits".
- L1: slots fill A B C D E; the loop is drawn in that order.
- L2: under the slots "5 × 4 × 3 × 2 × 1 = 120" appearing factor by factor as said. Numbers 5,4,3,2,1,120.
- L3: show the same loop written 5 ways (rotations): ABCDE, BCDEA, CDEAB, DEABC, EABCD in a small list, "÷ 5".
- L4: a reverse arrow around the pentagon: "ABCDE = AEDCB", "÷ 2".
- L5: row `\dfrac{120}{5 \times 2}` (no result yet).
- L6: "= 12", answer chip, choice B check, chime at the END of the line.

### sol2 (chapter "Solution 2: pick the partners"), 7 lines
Pentagon on the left (scaled), right panel rows.
- L1: point A glows.
- L2: dashed lines from A to B, C, D, E; "pick 2 of 4".
- L3: chip `\binom{4}{2} = 6` labelled "A's partners: 6 ways"; AB and AC turn red (example). Numbers 2, 4, 6.
- L4: D and E glow; a curved bracket "between B and C" along the far side.
- L5: two small mini-figures side by side: loop A-B-D-E-C-A and loop A-B-E-D-C-A (red), each with its blue complement
  faint. (In the regular pentagon these red loops cross themselves; that's fine, they're still loops: label each with its
  order "A B D E C" / "A B E D C".) Chip "2 ways". Numbers 2.
- L6: row "6 × 2 = 12" with a green check. Numbers 6, 2, 12.
- L7: tip card "No repeats to divide out".

### traps (chapter "Common traps"), 5 lines
Trap cards with a red border, one per choice, each showing its sum:
- L1: "24 = 120 ÷ 5" with a pentagon loop drawn twice (two arrows, clockwise + counterclockwise), tag "same loop twice".
- L2: "60 = 120 ÷ 2" with the five rotations listed, tag "same loop, new start".
- L3: "30 = 60 ÷ 2" tag "halved for swapping colors".
- L4: under the 30 card: two mini figures: red pentagon + blue star  ⇄  red star + blue pentagon, arrow "swap" and tag
  "different coloring". Both are valid.
- L5: "10 = segments = triangles" with the 10 segments and a chip `\binom{5}{3} = 10`, tag "not a count of colorings".

### variant (chapter "Your turn: segment A B is red"), 2 lines
- L1: pentagon fresh (grey segments), rule chip "no one-color triangle".
- L2: AB turns red with a lock icon "must be red". Question text "How many colorings now?".

### try2 (pause), hold 5
PauseCard `<Countdown seconds={5}>`, figure with AB red still visible.

### variant-answer (chapter "Segment A B red: the answer"), 6 lines
- L1: AB red; chip "good coloring = red loop". "loop uses AB".
- L2: from B, three slots "_ _ _" then back to A: the loop A-B-?-?-?-A. Letters C, D, E hover above the slots.
- L3: "3 × 2 × 1" under the slots as said (no product yet).
- L4: "= 6", answer chip, chime at the end of the line.
- L5: the swap mini-pair again (pentagon/star ⇄ star/pentagon); the segment AB flips red ⇄ blue in it.
- L6: row "12 ÷ 2 = 6" with a green check. Numbers 12, 2, 6.

### recap (chapter "Recap"), 3 lines
- L1: key-idea card: "Avoid a pattern? Zoom in on one point first." with the A-with-four-segments mini figure.
- L2: "2 red + 2 blue at every point → count the loops" with the red pentagon / blue star figure.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (export `Thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"How Many Escape?"** (shares no key word with the title "5 Points, No One-Color Triangle? | AMC 10 Counting").
Figure: the big pentagon of 5 labelled-free dots with all 10 segments; colour the 5 outer sides red and the 5 star
segments blue EXCEPT leave two segments grey with a "?" on them (e.g. AC and BD), so it reads as an unfinished puzzle and
does not show a finished answer. Optional small red one-color triangle crossed out in a corner. No numbers 12 or 6.

## Title choice (5 pairs considered)
1. "5 Points, No One-Color Triangle? | AMC 10 Counting" / "How Many Escape?"  <- chosen
2. "Six Points Always Fail. What About Five? | AMC 10 Counting" / "Red or Blue?"
3. "Red & Blue Segments, No Triangle? | AMC 10 Counting" / "Dodge Them All"
4. "It's Not 24! The Two-Color Triangle Puzzle | AMC 10 Counting" / "5 Dots, 10 Lines"
5. "10 Segments, 2 Colors, 0 Bad Triangles | AMC 10 Counting" / "Can You Escape?"
Why: #1 names the exact search idea (points, one-color triangle) in under 40 chars; #2 is a fun hook but doesn't name the
triangle condition a parent would search for.
Query test: "AMC 10 coloring problem" (title "AMC 10" + description "coloring"), "no monochromatic triangle 5 points"
(description line 3: "monochromatic triangle", title "5 Points"), "red blue triangle counting" (description lines 1, 3).
