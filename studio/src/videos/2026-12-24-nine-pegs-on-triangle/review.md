# Review: 2026-12-24-nine-pegs-on-triangle
Blind solve: 84 - 12 = 72 (B); variant 220 - 30 = 190. Agrees with the bank, narration and scenes.
sol2 L2 compared with HEAD: "None:" became "With no big corners,"; same meaning and maths.

1. MUST sol2: the denominators 6 and 2 run through the bottom border of their cards. Fix: taller first two rows.
2. MUST sol1-*, sol2, variant, try2, variant-answer: the long chapter pill covers the top corner dot. Fix: move the apex down.
3. MUST traps D and C: only "81" / "78", no sign where the number comes from. Fix: show the subtraction.
4. MUST sol2 L5, L7: "13" stays about 1 s and "4 choices" under 1 s. Fix: hold both.
5. MUST sol1-flat L3, L4: "4 flat groups" and "in at most 2 spots" stay under 2 s. Fix: hold into the next line.
6. NICE traps L3-L4: the "last three" bracket dims after about 0.9 s; the four brackets draw over each other. Fix: dim later, shift the posts.
7. NICE question, asked, try1: tags, text and countdown ring almost touch the caption. Fix: move up.
8. NICE variant-answer: rows nearly touch, "190 triangles" fills its pill. Fix: spacing, wider pill.
9. NICE recap: the two cards nearly touch. Fix: gap.
10. NICE sol2 L4: 15 has no unit. Fix: "pairs" beside it.
11. NICE verify.py checked its own coordinates, not the drawn ones. Fix: read the corners from Composition.tsx.
12. NICE traps E, D: the second text line is up for under 2 s. Fix: earlier cue.

## Fixed
1. Done: rows resized, both fractions inside their cards.
2. Done: apex y 130 -> 170, sweep line maths follows the corners.
3. Done: 81 = 84 - 3 x 1, 78 = 84 - 3 x 2.
4. Done: 15 - 2 = 13 stays above 3 x 13 = 39; "4 choices" is a tag under the figure held through L8, the four dots ringed in L7.
5. Done: both held into the next line.
6. Done: first two brackets dim at "skip one", posts shifted sideways.
7. Done: moved up.
8. Done: rows spaced, pill 640 px wide.
9. Done: gap of about 28 px.
10. Done.
11. Done: asserts added for figure and thumb, 9 and 12 dots; no old assert changed.
12. Done: cued at "group" (E) and "flat group" (D).

## Not checked
- Motion and audio: judged from stills (two per line) and the voice log only, never played.
- After the last tweak (the "4 choices" tag moved up 12 px) only sol2 was rendered again, near the end of each line.
