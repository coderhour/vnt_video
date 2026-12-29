# Review: 2026-12-24-one-third-corners

Blind answer 60 = bank answer, variant 45. verify.py passes; voice and narration unchanged.

1. MUST · intro to try1, variant, try2 · the figures are off-scale (drawn x 50 and 57) with no note. Fix: "Figure not drawn to scale" on each.
2. MUST · all solution scenes · the "thirds" were not thirds (22 of 75, 28 of 105; variant 26 of 80, 31 of 100), so 27 / 33 / 54 / 66 / 60 sat on wrong-sized angles. Fix: to-scale figures after the pause, "Now drawn to scale".
3. MUST · sol1-finish, sol2, traps · x vanished while the helper line was up. Fix: keep x with a wider arc around both pieces.
4. MUST · traps L4 · "= 66°" was up for about 0.5 s. Fix: show it on "thirty-three" and hold the cards to "triangle ABP".
5. MUST · sol2 L5 · "upper" touched the 180/3 fraction, and the last pill nearly touched the caption. Fix: one-line 180 ÷ 3, more row space.
6. NICE · helper scenes · the dashed line ran through the letter P. Fix: draw it behind the letters.
7. NICE · sol1-start · big and small arcs had the same radius, and 99° sat beside x°. Fix: smaller inner arcs, 99° closer to B.
8. NICE · traps L1-L2 · the voice names angles CAP and DBP but only P lit up. Fix: light them at A and B too.
9. NICE · variant-answer · 76, 104, 19, 26 were not on the figure. Fix: label them.
10. NICE · all · given label tight under the chapter pill; sol1-finish rows and pause figure tight; recap question up for 2 s only. Fix: spacing, earlier cue.

## Fixed
1. Notes added in intro, question, asked, try1, variant, try2.
2. TMAIN / TVAR used after each pause; verify.py checks real thirds / fourths, the level helper line, and that each label lies inside its angle.
3. x arc and label stay on in every one of those steps.
4. "= 66°" now stays over 2 s.
5. Row and pill moved, no contact.
6. Helper line drawn first.
7. Radii 100 / 78, 99° moved.
8. Both sectors light up.
9. Four labels added.
10. Label lowered, rows respaced, recap question starts with its line.
