# Review: 2026-12-31-states-first-steps

Checked: every example solved again by hand (2/3, 4/7, 2/7, 18, challenge 14, last answer 280, all wrong choices), verify.py, every line still near its end and at 0.5, a frame every 24 frames up to the end of tips and every 40 after it, the poster.
The maths is right, all chances leaving a state add up to 1, and nothing gives away an answer before its solution (poster included).

1. MUST · intro 3: every coin shows T, yet its arrow says only "win", and never whose win. Fix: "H" on the arrow, "you win" / "friend wins" in turn.
2. MUST · ex1 1: the token jumps from 3 to 1, then walks out of the 0 end after "stop". Fix: each new game starts with a new token popping up at 1.
3. MUST · ex2-solve 3–6, ex2-check 1–2: the B → A arrow and the bug leave the pyramid's edge, and the 1/3 sits on the other side of the edge. Fix: straight along the edge.
4. MUST · demo 1–3: the flipping coin flies over the "p = …" heading and the row above. Fix: a lower toss.
5. MUST · ex3-solve 4: "at the goal: 0" about 0.7 s before "zero". Fix: the 0 on its word.
6. MUST · ex2 0, ex3 0: more than 2 s with only the card; then 4 s without change in ex2 0. Fix: pyramid / faint dots from the start, the bug on its word, a ring on "base corner".
7. NICE · safe 2: 1/4 stands beside its bar, 1/16 above. Fix: both above, one scale for all bars.
8. NICE · demo 5, ex2-solve 4–5, ex3-solve 11: the second term appears on "plus", before its number. Fix: on the number.
9. NICE · ex3 → try3: the choices jump from one row to two. Fix: two rows in both, the chip lower.
10. NICE · demo, safe: "H½" and "T½" are glued together. Fix: a gap.
11. NICE · ex1 9: 4/7 nearly touches "2 states, 2 ends". Fix: that line lower.
12. NICE · signals 0: the first "until" is marked by a fixed delay. Fix: on its word.
13. NICE · traps 0–2: the red label is wide and empty before its text. Fix: it grows with the text.
14. NICE · tips 2: empty for about 1.5 s. Fix: "How do I find the states?" first.
15. NICE · captions: line breaks that read as other numbers ("worth / 0. 2 edges"), "one" beside "2". Listed below, not applied (needs tts.py).
16. NOTE · ex2, ex3: the choices come at about frame 390–410 of their scene, not by 240: the spoken question is that long. Left.
17. NOTE · last-answer 1, 3: the shared `lib/` layout shows the whole step (84 and 20, then 280) at the start of its line, before the numbers are spoken. Left: not this folder.

Caption edits proposed (line -> caption), for the orchestrator:
- signals 0 -> "Signal 1: the word until. They play until someone wins, or a bug walks until it gets home."
- steps 0 -> "Step 1: list the states, the situations you can be in. Give each one a letter."
- safe 2 -> "Could it go on forever? After 2 tails: 1/4, after 4 tails: 1/16. That chance shrinks to 0."
- ex1 1 -> "She plays until she has 3 tokens or none. What's the chance she reaches 3?"
- ex1 5 -> "From 2, she goes up to 3 and wins, or drops back to 1."
- ex2-solve 2 -> "From A, 1 edge goes to the top (worth 0), and 2 edges go to twins. So x = 2/3 of y."
- traps 0 -> "3 traps. Trap 1: the plus one. Average steps need it, because each move costs a step. Chances don't."
- traps 5 -> "If the number of moves is fixed, like exactly 3 moves, nothing runs on. Just follow the moves."

## Fixed

1. `s1.tsx` Intro: "H" on every down arrow, "you win" / "friend wins" in turn.
2. `s2.tsx` Ex1: each new game has its own token, popping up at 1.
3. `kit.tsx` `W_PYR['B>A']`: straight, so arrow, chance and bug stay on the edge.
4. `kit.tsx`: toss height 0.6 × the coin's radius; checked every 8 frames in demo 1-3.
5. `s3.tsx`: ": 0" appears on "it's zero".
6. `s2.tsx` / `s3.tsx`: pyramid and faint dots from frame 4, the bug on "a bug", a blue ring on "base corner".
7. `s1.tsx` Safe: 1/4 above its bar, bars rescaled together.
8. `s1.tsx`, `s2.tsx`, `s3.tsx`: second terms on their numbers.
9. `s3.tsx`: choices 3 + 2 in both scenes, chip at y 690.
10. `kit.tsx` `Ch`: wider gap.
11. `s2.tsx`: "2 states, 2 ends" at y 414.
12. `s1.tsx`: highlight on "until someone".
13. `s3.tsx`: the label holds only "Trap n" until its text.
14. `s3.tsx` Tips: "How do I find the states?" until "ask".
15. Not applied: caption edits are listed above.
16, 17. Left as noted.

After the fixes: type-check of this folder clean, verify.py and challenge_verify.py pass, the touched scenes rendered again and read, poster identical to a fresh render.
