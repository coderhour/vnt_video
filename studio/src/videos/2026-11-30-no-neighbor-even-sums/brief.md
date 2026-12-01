# Build brief: 2026-11-30-no-neighbor-even-sums

AMC 10-style explainer (app-first, no full render: meta.json has `"mp4": "pending"`), question
`amc_practice_amc10_counting_template:c2-020` (difficulty 5). Answer **365** (choice C, index 2).
Variant: three numbers from 1-11, no neighbours, even sum: answer **40** (trap 44; not a main-question choice).
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS,
list every reworded line). Line numbers are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on
1920x1080 (y down). Stage above y ~ 860. `caption_digits: true`.

Bank prompt (verbatim on the question card): "Four different numbers are chosen from \(1,2,\ldots,16\) so that no two of
them are consecutive integers. How many such choices have an even sum?" Choices A-E: 350, 358, 365, 385, 715.

Hook pattern: **surprise** (as assigned): "You'd guess half and half. Surprise: it isn't!" (true: 365 even vs 350 odd,
verify.py). Full question card + choice chips up on question L1 (~7 s).
Related earlier video: `2026-11-18-three-numbers-gap-3` uses the same squeeze; this one adds the parity twist (not a duplicate).

## Global rules
- Never show 365, a check on C, or "730/2 =" result before cases L8. Chime at the END of cases L8, couples L8
  (second reveal, softer) and variant-answer L6.
- Never show 715 before pairs L2 (Solution 1 never needs it). Never show 40 before variant-answer L6. variant/try2 show
  only the variant question (no choices).
- Pre-pause scenes (intro..try1) show the 1-16 tiles and the example picks, but no squeeze, no 1-13 row, no odd/even colours.
- Shown == said: every spoken number is on screen at that moment (16, 30, 0/1/2/3, 13, 6, 24, 7, 15, 21, 315, 35, 365,
  715, 18, 17, 730, 350, 358, 385, 20, 11, 9, 3, 5, 4, 30, 10, 40, 44). 84 and 357.5 are NOT spoken: don't show them.
- Colours: picked tiles filled primary `#0cc281` (before the cases scene); in cases/pairs/variant, odd numbers =
  secondary `#7b61ff` tint, even numbers = amber `#f5a524` tint (label a small legend "odd" / "even"); squeeze arrows
  grey; traps red `#ef4343`; correct `#21c45d`. Neighbour clash = red bar between the two tiles.
- Use `\dfrac` for every "over twenty-four" / "over two" fraction, >= 56 px.

## Shared figure: number tiles
- Row A (1-16): tile n centre x = 140 + 108*(n-1) (1 -> 140, 16 -> 1760), y = 300, tile 92x92, numbers 48 px. Rounded
  squares, light grey outline. Picked tiles fill green with white digits.
- Row B (1-13), for the squeezed picks: same x pitch (tile n at x = 140 + 108*(n-1), 13 -> 1436), y = 560.
  Because x is shared, a squeezed number slides straight down then left by 108*k px (k = 0,1,2,3): draw the squeeze as
  a curved arrow from Row A tile to Row B tile with a small "-k" label at its middle. Good: distances on screen equal
  the number taken off, so nothing misleads.
- Gap brackets: a small unlabelled bracket above Row A between consecutive picks (no gap numbers: they aren't spoken).

## Scenes

### intro (chapter "The question" at 0:00), 2 lines
Frame 0: Row A with tiles 2, 5, 9, 14 picked. L1: a "+" between them and "sum = ?" at right (y 420); two
labelled pans "EVEN" / "ODD" (x 700 / 1220, y 620) bob gently. L2: a dashed "half | half" line splits a bar
under the pans, then a red "X" stamps on it ("not 50-50"). Do not tip the scale toward a side.

### question, 3 lines
Row A shrinks to y 180 (tile 64 px, numbers >= 48 px still). Question card at (960, 470), choice chips A-E row at y 760.
L1: highlight "Four different numbers" and "1, 2, ..., 16". L2: highlight "no two ... consecutive" then "even sum".
L3: chips pulse A..E in turn.

### asked, 3 lines
Card fades; Row A back at y 300. L1 ("Hi, I'm Vantee."): nothing new. L2: picks 2, 5, 9, 14 green, gap brackets
above (no numbers), a green check; sum row "2 + 5 + 9 + 14 = 30" at y 520, "even" tag. L3: picks 2, 5, 6, 14:
tiles 5 and 6 turn red with a red bar between them, red "X", label "neighbors".

### try1 (pause, hold 5)
Question card + chips + `<Countdown seconds={5}>`.

### squeeze (chapter "Solution 1: squeeze, then count odds"), 6 lines
L1: Row A with 2, 5, 9, 14 picked. L2: under each pick a "-0", "-1", "-2", "-3" label pops left to right.
L3: Row B appears; four curved arrows: 2->2, 5->4, 9->7, 14->11; Row B tiles 2, 4, 7, 11 fill green.
L4: gap brackets on Row A morph to the shorter Row B brackets: show "-1" on each bracket.
"at least 2 -> at least 1" text at right, y 700. L5: a small "all different" check; any adjacent pair OK tag.
L6: tile 16 highlighted on Row A, arrow "-3" to tile 13 on Row B; "16 - 3 = 13" text; Row B tiles beyond 13 don't exist.

### back, 5 lines
L1: reverse arrows (upward, "+0 +1 +2 +3"): Row B 3, 4, 8, 13 -> Row A 3, 5, 10, 16 (note: 3 and 4 ARE neighbours in Row B,
show them adjacent; after adding they are 3 and 5, apart). L2: a two-way arrow "no-neighbor picks from 1-16 <-> any 4 from 1-13".
L3: "0 + 1 + 2 + 3 = 6" row. L4: "6 is even"; example "30 - 6 = 24" with "even -> even" tag (use the 2,5,9,14 example).
L5: Row A fades; Row B alone with title "4 numbers from 1-13, even sum".

### cases, 8 lines
Row B only (y 300), tiles coloured: odd purple (1,3,...,13), even amber (2,...,12). Right-side table from x 980 to 1860.
L1: count labels "7 odd" / "6 even" under the row. L2: three case cards "0 odd", "2 odd", "4 odd" (y 480, x 360 / 960 / 1560).
L3: card "0 odd": "6x5x4x3". L4: "/ (4x3x2x1) = /24", result 15 (`\dfrac{6\times5\times4\times3}{24}=15`).
L5: card "2 odd": `\dfrac{7\times6}{2}=21` and `\dfrac{6\times5}{2}=15`. L6: "21 x 15 = 315".
L7: card "4 odd": `\dfrac{7\times6\times5\times4}{24}=35`. L8: sum row "15 + 315 + 35 = 365" at y 760, chip C turns green, chime at line end.

### pairs (chapter "Solution 2: partner swap"), 6 lines
L1: Row B (1-13). L2: `\dfrac{13\times12\times11\times10}{24}=715` row at y 700. L3: brackets under 1-2, 3-4, ..., 11-12
(six pair brackets, alternating two greys); 13 alone with a grey "no partner" tag.
L4: picks 2, 3, 4, 9 green; a highlight box starts scanning the pairs. L5: the box stops on pair 1-2 (only 2 picked),
"first split pair"; tile 2 hops to tile 1 (a hop, no slide). L6: sum row "2+3+4+9 = 18" morphs to "1+3+4+9 = 17";
"even -> odd" tag.

### couples, 9 lines
L1: tile 1 hops back to 2; "odd -> even"; "first split pair" reminder. L2: two mini groups side by side linked by a heart-less
plain link icon: "{2,3,4,9} 18 even" <-> "{1,3,4,9} 17 odd". L3: picks 1, 2, 7, 8 (two whole pairs) on Row B; "no split pair".
L4: 13 tile shakes, "13 + 3 others: can't pair up" with red X. L5: six pair chips, choose two: `\dfrac{6\times5}{2}=15`.
L6: each pair bracket gets an "odd" tag; "odd + odd = even"; all 15 tagged "even". L7: "even = odd + 15", "715 + 15" row.
L8: `\dfrac{730}{2}=365`, chime at end. L9: tip card "pick it when you only need even vs odd".

### traps (chapter "Common traps"), 5 lines
Red trap cards, one per line, at (960, 400), choice chips A-E row at y 760 with the trap chip red:
L1: A 350: "715 - 365 = 350 (odd sums)". L2: B 358: "half of 715, rounded up = 358", then "even wins by 15".
L3: D 385: "all-even group from 7 numbers, not 6" with the 7 crossed to 6 in red.
L4: "35 instead of 15", "35 + 315 + 35 = 385", "+20". L5: E 715: "all picks, even + odd".

### variant (chapter "Your turn: three numbers"), 2 lines
Row of tiles 1-11 (same pitch, y 300); variant card: "3 different numbers from 1 to 11, no two consecutive. How many have an even sum?"

### try2 (pause, hold 5)
Variant card + `<Countdown seconds={5}>`.

### variant-answer (chapter "Three numbers: the answer"), 6 lines
L1: labels "-0 -1 -2" over three generic picks (blank tiles with arrows, no numbers), Row B = tiles 1-9 at y 560. L2: "0 + 1 + 2 = 3", "3 is odd", "even <-> odd swap" in red-amber warning.
L3: "even before = odd after". L4: Row B coloured, "5 odd / 4 even".
L5: "1 odd: 5 x 6 = 30" (with `\dfrac{4\times3}{2}=6`) and "3 odd: `\dfrac{5\times4\times3}{6}=10`". L6: "30 + 10 = 40", chime at end;
then a small red card "forget the flip: 44".

### recap (chapter "Recap"), 3 lines
L1: two-row diagram: Row A pick -> squeeze -> Row B pick, "check the sum". L2: two rules: "take off even -> parity stays" (green),
"take off odd -> parity swaps" (purple). L3: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Not 50-50!"** (shares no word with the title
"4 Picks, No Neighbors: How Many Even Sums? | AMC 10 Counting"). Figure: Row of tiles 1-16, big (tile ~70 px), with 2, 5, 9, 14
picked green, small gap brackets between them, and a big "+ ... = ?" under the row. No words besides the hook and chip
(keep "even"/"neighbor" off the thumb: they are title words). No answer, no choices.
