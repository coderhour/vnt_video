# Review
Maths: solved again (1, 8, 8, 10, 11, 22 -> 22, C; variant 36), verify.py recomputes by full enumeration. No parent leftovers on screen.
1. MUST sol1-small L5: the chip "1 in seat 1 is better" touches the caption box. Move the chip and `60 - 44 = 16` up.
2. MUST sol2 L3: ">=10" is wider than its seat. Smaller type for three-character seats.
3. MUST traps L7: "but not the largest" sits on the card's bottom border. Move both labels up.
4. NICE sol2 L2: "share 34" was on screen before 34 is spoken. Start it on the word.
5. NICE asked: captions "the middle 2", "6 numbers" read badly, and `= 18` leaves too soon. Caption overrides, hold 1.0.
6. NICE sol1-middle L1 and sol2 L1: an empty scene for 1.5-2.5 s. Seats and ladder appear earlier.
7. NICE seats vanished for a few frames at each colour change. The pop starts at 0.75.
8. NICE traps L3: "sum = 60" flashed for half a second. Removed.
9. NICE thumb: the big seat touched seat 5. Smaller growth. Choice rows in question / traps centred.
10. NICE variant-answer L3: the ghost 14 left seat 5 before its "tie!" label did.

## Fixed
1. Chip and equation moved up, clear of the caption.
2. Three-character seats use 60 px type; ">=10" fits.
3. Labels moved up inside the card.
4. The label starts on "thirty-four"; the brackets still come on "share".
5. Three caption overrides; hold 1.0, `= 18` stays 2.3 s. Chapters in meta.json updated.
6. Seats show from frame 0 (sol1-middle), ladder and seats from "second way" (sol2).
7. Pop floor 0.75.
8. Label removed, brief.md updated.
9. Growth 1.2, rows centred.
10. The 14 turns red and stays until 15 replaces it.
Stills (line ends, half lines, thumb) re-rendered and read; verify.py and meta.json pass. Duration 5:28.
