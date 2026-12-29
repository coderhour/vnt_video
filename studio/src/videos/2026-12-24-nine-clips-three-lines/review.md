# Review: 2026-12-24-nine-clips-three-lines
Re-solved: C(9,3) - 1 - 4 = 79 (C); variant C(10,3) - 1 - 1 - 4 = 114. verify.py OK. No hexagon-center-dot numbers left.

1. MUST recap L1: the TOP line's two dots turn red as a "group on one straight line", but that line has no group of 3. Fix: only the middle and bottom lines go red.
2. MUST traps L5: "74 = 84 - 5" (false) stands on screen for over a second before the second "- 5". Fix: the whole right side appears together.
3. MUST traps L1 / L2: "are still counted" shows for 0.9 s, "middle line forgotten" for 1.8 s. Fix: earlier cues, 2 s or more.
4. MUST try1: the countdown ring touches the choice chips above and the caption below. Fix: chips up, ring centred in the gap.
5. MUST question card: "these lines" where the question says "these three lines". Fix: the full wording.
6. MUST intro: the loose "?" sits on the middle clothesline and shows for 1.5 s; "String triangles?" already asks it. Fix: removed.
7. MUST variant-answer: "114 triangles" nearly fills its pill to the border. Fix: wider pill.
8. NICE row tags sit 10 px under the chapter pill and 2 px above the dots. Fix: slimmer tags.
9. NICE sol2 L8: the "Few lines, few cases" pill almost touches the caption. Fix: moved up.
10. NICE asked L2: the voice says "points", the screen "dots". Fix: "different points".
11. NICE traps L4: a true statement in red beside a green tick. Fix: green.
12. NICE verify.py checks a copy of the coordinates, not the drawn ones. Fix: assert that they match Composition.tsx (figure, variant, thumb).
13. MUST asked L2: "even when the shapes match", but the two example triangles had different shapes. Fix: a congruent pair.
14. NICE asked: "vertices = corners" still fades under the next note. Fix: end it 10 frames earlier.

## Fixed
1. Done: the top line stays green in the recap.
2. Done: "= 84 - 5 - 5" appears at once, just before "twice".
3. Done: "are still counted" 2.2 s, "middle line forgotten" 2.1 s; the red lines come with "keeps".
4. Done: chips at y 550, ring clear of the chips and the caption.
5. Done: full wording, still 6 lines.
6. Done: "?" removed, triangle re-checked at 4 frames.
7. Done: pill 660 px wide.
8. Done: slimmer tags, 16 px under the chapter pill, 8 px above the dots.
9. Done: pill moved up.
10. Done: "different points, different triangles".
11. Done: green.
12. Done: verify.py reads the coordinates from Composition.tsx.
13. Done: mirror pair (160,440) (180,660) (800,660) and (820,440) (180,660) (800,660), amber then blue, shared side dashed in both colours, double rings on the two shared dots; verify.py asserts congruent, not flat, different sets of dots.
14. Done.
