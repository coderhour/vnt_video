# Review: 2026-12-24-ninths-digits-added-up

Re-solved: 12 + 6 + 4 = 22 = C (bank right); variant 20 + 10 + 5 = 35. Every drawn digit (three rows, sum row, three variant rows) matches long division in code; columns line up.

1. MUST question, variant, try2: the big fractions touch or cross their card borders. Fix: smaller fractions.
2. MUST question card (question, asked, try1): the fraction row touches the text above and the card's bottom edge. Fix: more room.
3. MUST sol1-decimals L3-L5: each division replaces the last and nothing says why 100 ÷ 99 uses two places, so the unspoken 1000 ÷ 999 looks like it comes from nowhere. Fix: keep all three divisions side by side, build the third one step by step on "same way", and add "2 zeros: 2 places at a time" / "3 zeros: 3 places at a time".
4. MUST sol2 L1: "2 ones in this column" but the two ones are never ringed (the cue is overridden by the row count), and the sum digit stays ringed all scene. Fix: one gold frame around the column, only in L1.
5. MUST traps: "only 4 fit" touches the card border; the cards touch each other. Fix: chip beside the struck label, 20 px gaps.
6. MUST variant-answer L1: "no column can reach ten" has no reason on screen. Fix: chip "3 rows: at most 3 ones in a column".
7. NICE sol2, traps: a counted digit shrinks to a dot before its ring pops. Fix: gentle bump at full size.
8. NICE sol1-add: the last repeated digit comes after "…"; label "sum" lacks "= 0."; a grey bar doubles the frame edge. Fix all three.
9. NICE equations read "1 +2 +2". Fix: even spaces around each plus.
10. NICE question card, variant: the part to be highlighted starts in a lighter weight than its sentence. Fix: same weight.
11. NICE asked: the job labels crowd the choices. Fix: side by side on one row.

## Fixed

1. Fractions reduced; clear space inside every card.
2. Question card taller, fractions on their own row; choices moved down in all three scenes.
3. Three divisions stay side by side, 1000 ÷ 999 builds up on "works the same way", zeros-to-places labels added. Narration unchanged.
4. Gold frame around the column with its sum digit, gone when the row count starts.
5. Chip moved beside the struck label; cards 20 px apart.
6. Chip "3 rows: at most 3 ones in a column, no carry" added.
7. Counted digits keep their size and bump gently.
8. Repeated digits land before "…"; label is "sum = 0."; grey bar removed from this scene.
9. Even spacing around every plus; the variant's answer box moved right to fit.
10. Same weight until the highlight arrives.
11. Job 1 and Job 2 side by side with space above.
12. verify.py also asserts the drawn digit rows against long division.
