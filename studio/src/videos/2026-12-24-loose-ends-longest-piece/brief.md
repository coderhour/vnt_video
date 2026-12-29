# Build brief: 2026-12-24-loose-ends-longest-piece
AMC 8-style · Level 4, question `amc_practice_amc8_geometry_template:c1-937`. Answer **10** (choice D, index 3). Variant (40 cm, cut 3 cm from the loose ends) **14**.
Nearest: `2026-12-14-letter-fold-snip` (NEAR: counts pieces; borrow its strip, stack and choice-row helpers). Line numbers are 1-based in each scene.

Prompt (verbatim): "A strip of paper 24 cm long is folded in half, and then folded in half again. The folded strip is cut straight across, 1 cm from the end where the two loose ends of the strip are. What is the length of the longest piece, in cm?"
Choices: A 2, B 6, C 8, D 10, E 12.

## Global
- Badge "AMC 8-style · Level 4".
- Before the pause (OFF-scale): solid folded packet with the cut at 0.3 of its length, labelled "1 cm" from the end tagged "two loose ends"; "not to scale" tag. The open strip has only its "24 cm" label: no marks, no creases, no 12 or 6 (both are wrong choices) as lengths. Asserted in verify.py.
- After the pause: true scale.
- Not on screen before: ruler ticks 0, 12, 24 sol1-folds; marks sol1-marks L2-L3; any gap length L5; 10 and a tick on D L7 (on L6 only highlight the two matching gaps, with "?").
  Variant: only 40 cm and 3 cm on the card; 7 on variant-answer L1; 14 not before variant-answer L3.
## Figures
- Open strip on a ruler: x = 240 + 60 per cm (0 at 240, 24 at 1680). Creases 12 at 960 (purple), 6 at 600 and 18 at 1320 (teal). Marks 1, 11, 13, 23 at 300, 900, 1020, 1620.
- Side view of the packet, 6 cm long: four lines; LEFT end = loose ends 0 and 24 on the outer lines + the bend at 12 on the two inner lines; RIGHT end = the bends at 6 and 18.
- Variant ruler: x = 240 + 36 per cm (40 at 1680). Creases 10, 20, 30; marks 3, 17, 23, 37.
## Scenes
- intro: solid packet and scissors, no numbers.
- question: card + choice row by L2; L2 the two folds with "24 cm"; L3 the "two loose ends" tag and the "1 cm" cut; L4 chips pulse.
- asked: L1 both strip ends get coloured tips, folding shows them landing together (packet stays solid); L2 goal pill. try1 5 s.
- sol1-folds: L1 ruler 0 to 24; L2 fold at 12, tips 0 and 24 meet; L3 half = 12, stack = 6; L4 a dot walks 0 to 6 to 12 in the side view; L5 the bend at 12 and the loose tips glow at the same end.
- sol1-marks: L1 the cut drops through the four lines; L2 marks 1 and 23; L3 marks 11 and 13; L4 the five pieces between marks and strip ends get tints; L5 "1", "1", "2"; L6 brackets 1-11 and 13-23 with "?"; L7 both become 10, D green (chime at line end); L8 `1 + 10 + 2 + 10 + 1 = 24`.
- sol2: side view. L1 `24 / 4 = 6`; L2 part of 5 beside the snipped 1; L3 bends at 6 and 18; L4 one bent piece opens: `5 + 5 = 10`; L5 snipped bits, the bent one opens to `1 + 1 = 2`; L6 "Pick it when" card.
- traps: L1 A the 11-13 piece; L2-3 B `24 / 4 = 6`, crease with a "still joined" link; L4 C marks at 2 and 10 in red, 8; L5 E half strip 0-12 = 12, one off each layer end leaves 10; L6 habit card.
- variant: card + solid packet, off-scale, "3 cm" cut at 0.4 of the packet. try2 5 s.
- variant-answer: L1 `40 / 4 = 10`, 3 off, 7 left; L2 bent piece with "?"; L3 `7 + 7 = 14` (chime); L4 marks; L5 the five lengths, sum 40.
- recap: L1 marks on the strip, then the five pieces (the two end pieces run from a mark to a strip end); L2 a bent bar opens to twice its length; SignOff "Happy measuring!".
## Traps
A the short middle piece · B one quarter of the strip · C as if cut 2 cm from the end · E half the strip, no cut loss.
## Thumb
Chip "AMC 8 Practice", hook "Which One Wins?". Solid packet with a cut near the end tagged "loose ends", a few faded paper bits with "?". No lengths, no numbers.

## As built (Composition.tsx, fold.ts)
- Side view is the real fold engine (`fold.ts`, 60 units/cm, levels bottom to top: piece 0-6, 18-24, 12-18, 6-12). So the LOOSE ENDS sit on the two lower lines and the bend at 12 on the two upper lines of the left end; at the right end the bend at 6 spans all four lines and the bend at 18 the two inner ones. (The earlier "outer lines" wording was wrong.)
- Folds are drawn front-view by `FoldStrip` (flat strip is one plain rectangle until the first fold; no creases, no marks). Cut at 0.3 (question) / 0.4 (variant) of the packet, "not to scale" tag.
- sol1-folds: ruler strip on top (0, 24, 12, creases 6/18 teal without numbers), live side view below with tips and a walking dot; "6 + 6 = 12" at L4; end glow on L5.
- sol1-marks: marks coloured amber (loose-end layers: 1, 23) and green (bend layers: 11, 13) on strip and on the dots of the stack; end pieces tinted amber at L4; D chip green on "ten".
- sol2: stack at 2x; "joined" label at L3 (bends 6/18 are not numbered, the voice does not say them); bent bar opens (OpenBar) `5 + 5`, then `1 + 1`.
- variant-answer: stack at 2x with 10 / 3 / 7 braces, bent bar opens to `7 + 7 = 14`, then the 40 cm ruler (marks 3, 17, 23, 37; creases 10, 20, 30) and the five lengths.

## After review
- Choices sit right of the packet before the pause; "not to scale" on every off-scale packet; `asked` cuts only after the second fold; try1 tags the LEFT end.
- sol1-marks layers are grey (amber / green = marks only); the sol1-folds dot follows the bend at 6 and leaves when the bend at 12 glows.
- sol2 bars open in the right column (outer crease teal + violet, snipped middle bit amber + violet); trap C reads 10 - 2; trap E stays until "put".
- recap: lines join "mark to end" to both end pieces and "mark to mark" to the three pieces between marks.
