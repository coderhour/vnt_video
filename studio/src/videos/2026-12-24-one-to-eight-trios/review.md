# Review: 2026-12-24-one-to-eight-trios
Brute force: 20 (choice C), variant 70. verify.py passes. Every trio shown obeys the rule (1,4,5 is the one bad example), and each squeeze matches: 1,4,6 -> 1,3,4; 3,4,6 -> 3,5,8; 1,3,5,7 -> 1,2,3,4.

1. MUST, try1 and try2: "Pause & try it!" ran into the corner of the question card, and the number tiles were missing. Fix: full-width card, tiles added.
2. MUST, asked: the choices were missing. Fix: choice row added, scene moved up.
3. MUST, traps L4 (A): "list stopped here" sat under "smallest 4: 1", the wrong place. Fix: next to "smallest 1: 10".
4. MUST, recap L1: "2," showed about 4.5 s early (cue matched "no two picks"). Fix: cue on "one, two".
5. MUST, squeeze L4: the "1" brace showed for under 1 s. Fix: both braces and "each gap shrinks by 1" stay until "after the squeeze".
6. MUST, results on screen under 2 s: squeeze 8 - 2 = 6; back "at least 2" and 3 x 2 x 1 = 6; traps 8 - 1 = 7 and 8 -> 6; rest 2 + 1 = 3 and the struck "4 ways"; asked 1, 4, 5. Fix: held into the next line.
7. MUST, back L7: tip card almost touched the caption. Fix: moved up.
8. NICE, under 48 px: "?" in the intro slots (40), choice letters in try1 (46). Fix: 48 and 49.
9. NICE, tight gaps: "trios from 1 to 6" and the 1st card, "squeeze again" and the tiles, trap B and variant tags near the caption. Fix: moved apart.
10. NICE, rest L5-L6 sat low under an empty top half; recap arrow sat below its tiles. Fix: moved up.
11. NICE, intro caption breaks at "next-/door". Left: needs a narration.json change for a cosmetic line break.
12. Checked, no fault: badge "C · 20" is up 102 frames (3.4 s), not 1.8 s.

## Fixed
1. try1, try2: card widened, tiles added.
2. asked: choices added.
3. traps A: tag moved to the first row.
4. recap: "2," appears on its word.
5. squeeze: "1" brace now up 3.3 s.
6. all listed results held 2 s or more.
7. back: tip card moved up.
8. both sizes raised.
9. gaps opened.
10. rest total and recap arrow moved up.
11. not changed (cosmetic).
12. nothing to change.
