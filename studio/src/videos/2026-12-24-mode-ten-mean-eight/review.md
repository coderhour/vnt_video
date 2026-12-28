# Review: 2026-12-24-mode-ten-mean-eight
Maths: verify.py passes (21, variant 33); every number, seat, chip and equation on screen checked against the question and voice. No parent leftovers, no leaks.

1. MUST sol1-total L2: the green 21 badge pops onto `1 + 2 + 3 = 6` for about 13 frames. End that equation when the badge starts.
2. MUST variant-answer L5: the 33 badge touches `= 33`. Move badge and confetti right.
3. NICE sol1-share L1 caption: "use 29. 56 minus 29" reads like 29.56. Write "Fifty-six".
4. NICE sol1-share L4 caption: "1 plus 2 plus 3, 6" is hard to read. Write "1 + 2 + 3 = 6".
5. NICE sol1-share L4: the `1 + 2 + 3 = 6` row nearly touches the caption. Move the rows up.
6. NICE traps: the choice row touches the caption. Move it up.
7. NICE try1 / try2: the countdown ring nearly touches the caption. Move it up.
8. NICE sol1-seats L1: blank stage until "seven seats". Show the empty row from the start.
9. NICE sol2 L1: the choices appear after "test the choices". Bring them in on that phrase.

## Fixed
1. The equation fades out just before the badge pops.
2. Badge and confetti moved 60 px right, clear of `= 33`.
3. Caption says "Fifty-six minus 29" (voice unchanged).
4. Caption says "1 + 2 + 3 = 6" (voice unchanged).
5. Rows moved up 18 to 28 px.
6. Choice row moved up 17 px.
7. Countdown moved up 15 px in both pauses.
8. The empty seat row is on screen from the scene's first frame.
9. The choices now appear on "test the choices".
