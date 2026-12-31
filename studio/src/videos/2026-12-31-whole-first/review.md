# Review: 2026-12-31-whole-first

Checked: verify.py, challenge_verify.py, every line still at 0.93 and 0.5, scene starts, the poster, words.json cues. The maths is right.

1. MUST · ex2-solve 5–6: the bar labelled 22 | 11 is drawn 3 : 1. Fix: slide to 2 : 1 when 22 is spoken.
2. MUST · traps 0–1: the 11 is one of four equal pieces of 33. Fix: draw the pieces 6, 7, 9, 11 to scale.
3. MUST · traps 0, 2, 4: the label gives the trap up to 2.3 s before the voice. Fix: "Trap N" first, the rest on its word.
4. MUST · ex3 0–1: the card says "radius 12" / "bottom side 12" about 2–3 s before the voice. Fix: key them to their words.
5. MUST · demo 0, tips 0: empty screen for about 2 s. Fix: a short title until the figure comes.
6. NICE · ex1 0, ex2 0, tips 4: empty for 1.4–1.8 s. Fix: frame / scale / shelf from the first word.
7. NICE · intro 3: nothing moves for the last ~4 s. Fix: the three pieces light up in turn on "It helps in all kinds…".
8. NICE · traps 3: "so ÷ 3" is on screen for under 1 s. Fix: earlier, and the card changes on "Trap three".
9. NICE · safe 2: the half that stays sits off-centre on each pan. Fix: slide it to the middle.
10. NICE · ex3-solve 1–2: "quarter circle = …" starts at x 50, left of its bar. Fix: align both labels with their bars.
11. NICE · poster: no length given, so "How tall?" can't be answered from the picture. Fix: add the 12.
12. NICE · captions: intro 3 leaves out a whole spoken sentence; ex3-solve 1 breaks inside "orange + purple". Listed below, not applied (needs tts.py).

Caption edits proposed (spoken line -> caption), for the orchestrator:
- intro 3 -> "Whole first: use the totals before you hunt for pieces. It helps in all kinds of contest problems."
- ex3-solve 1 -> "The quarter circle is orange + purple. The triangle is blue + purple."

## Fixed
1. Bar slides to 22 : 11 = 2 : 1 as 22 is spoken.
2. Trap 1 pieces drawn 6 : 7 : 9 : 11.
3. Trap labels show "Trap N", then the rest on its word.
4. "radius 12." and "bottom side 12." appear on their words.
5. "Let's try it!" and "3 quick tips" fill the empty starts.
6. Marble frame, scale and shelf are there from the first word.
7. The three pieces light up in turn.
8. "so ÷ 3" comes 10 frames earlier; trap 3's card waits for "three".
9. The remaining half slides to the middle.
10. Labels line up with their bars.
11. The 12 is on the poster; poster.jpg replaced.
12. Not applied: caption edits above.
