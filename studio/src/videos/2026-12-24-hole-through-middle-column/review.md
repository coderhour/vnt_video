# Review: 2026-12-24-hole-through-middle-column

1. MUST, sol2 L3: "8 + 8 = 16" was gone 0.6 s after it was spoken. Fix: keep the front + back panel up into L4, >= 2 s.
2. MUST, sol1-outside L3, sol2 L3, variant-answer L2: the back face was only a word or a flat sketch, never seen on the solid. Fix: turn the solid around on "back".
3. NICE, sol2 L6: two different 16s (one ring's sides, front + back) both in black. Fix: give each the colour of the row it comes from.
4. NICE, sol2 L4: the "front and back: 16" row faded in over the fading "Slice front to back" chip. Fix: the chip goes first, the row then fades in while the rest fades out.

Checked, no fault: the cube renderer (24 and 80 cubes, 64 and 192 exposed squares; its drawing order against an independent ray cast at the video's camera angles: no wrong face at 52,907 points).

## Fixed
1. Panel stays until 16 frames before "around": 75 frames in all.
2. Turns added in all three scenes, with "seen from the front" / "seen from the back" labels; in the variant the 9 red squares show on both sides, then the solid turns on to the front.
3. 3 x 16 in violet, + 16 in amber.
4. Chip ends 6 frames earlier, row starts 7 frames before the panel ends; checked frame by frame.
