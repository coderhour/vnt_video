# Build brief: 2026-12-24-boxes-riding-belt

Question `amc_practice_amc8_arithmetic_template:c2-143`. Answer **5** = choice **A** (index 0). Variant answer **8**. No parent (NEAR, nothing reused but stock lines).
Prompt (verbatim): "A belt 50 meters long moves 4 meters per second. A new box is put at the start of the belt every 3 seconds, and has been for a long time. A box leaves the belt when it reaches the end. Right after a new box is put on, how many boxes are on the belt, counting the new one?"
Choices: A 5, B 6, C 12, D 13, E 17.

## Global
`narration.json` + `verify.py` are the contract. Line numbers are 1-based within each scene. Level 4 of 5; chip "AMC 8-style". Shown == said.
KaTeX >= 48 px, one idea per row. Traps red #ef4343, correct #21c45d. Choice chips A-E on screen by question L2-3, highlighted as read; no tick before the reveal.
try1 / try2: pause card, 5 s countdown, question + figure still visible. Reveal lines get the one strong motion beat and a soft chime at the end of the line.
## Shared figure
One long belt left to right, x 160 to 1760 (50 m = 1600 px, so 32 px per meter), start at the left. Boxes are green #0cc281 squares, about 70 px, centred on their position; the newest is violet #7b61ff.
**Before the pause only ONE box (the new one, at the start) is shown on the belt, and the rest of the belt is covered by a cloud with "?"**: nothing can be counted or measured.

## Scenes
- intro L1: a box drops on at the start; the end of the belt sticks out of the cloud and one box leaves there.
- question L2-6: verbatim card; L2 "50 m" and "4 m/s"; L3 "every 3 s"; L4 the end; L5 underline "counting the new one"; L6 chips.
- asked L1: a box leaving at the end. L2 freeze frame, violet box at the start.
- sol1-ride: one box only. L1 "4 m each second". L2 row 50 / 4 = 12.5 s. L3 it leaves. L4 freeze, speech bubble "How long ago?".
- sol1-count: boxes appear as they are named, age tags. L1 0 s. L2 3, 6, 9, 12 s (at 12, 24, 36, 48 m). L3 compare 12 < 12.5. L4 a ghost box past the end, "15 s", red cross. L5 older ghosts fade. L6 the tags light up one by one (no counter showing 5). L7 **5 boxes**, chip A ticks.
- sol2: clean belt with a meter scale. L1 bracket 3 x 4 = 12 m. L2 spot at 0. L3 spots 12, 24, 36, 48. L4 60 past the end at 50. L5 five spots, "2 m left" after 48. L6 note.
- traps: red cards. B 6 = counting the 15 s box, which would be at 60 m > 50 m (L1-2). D 13 = 12.5 rounded up (L3). C 12 = 12.5 rounded down (L4); L5 "seconds, not boxes". E 17 = 50 / 3 rounded up (L6); L7 "3 s, not 3 m".
- variant: new belt "75 m", "2 m/s", "every 5 s", cloud again and only the new box. No choices.
- variant-answer: 75 m = 1600 px. L1 5 x 2 = 10 m. L2 spots 0, 10, ..., 70; 80 past the end at 75. L3 "1 + 7". L4 **8 boxes**. L5 75 / 2 = 37.5 s, oldest box 35 s.
- recap: L1 "how long does one stay?" then "how many arrive in that time?". L2 highlight the box at 0. L3 SignOff "Happy counting!".

## Not on screen before
Any second box on the belt, 12 m, 12.5 s: sol1 / sol2. The count 5: sol1-count L7. The count 8: variant-answer L4.
## Thumb
Hook "Count the Riders?"; figure: belt with the new box at the start, a cloud with "?" over the rest, tags "50 m" and "every 3 s". Never five boxes, or any countable row.
