# Review: 2026-12-14-third-seed-final (Opus reviewer)

Verdict: FIXES 3 MUST + 6 NICE. Math is correct: re-solved blind, 2/7 (B); variant 4/35; verify.py passes. Every trap story
is true as spoken. No answer leak before either pause; question card + choices are on screen at 6 s; the intro is 6 s; the bank has no figure, so there is no off-scale risk. Thumb ("Can #3 Sneak In?") reads at phone size and shows no answer.
Title is 59 chars; the chapters are all ≥ 10 s; meta.json is valid; runtime is 5:25.
Builder's worries: the sol2 "again!" tick (L7) and the variant-answer "matches!" tick (L6) are fully drawn before their lines end (frames 5395 / 9245), so both are OK.
Trap card 4 (choice D): see items 1 and 7.

1. MUST: traps L8 ("But two outcomes aren't always equally likely…"), frames ~7040–7150: the card is empty apart from
   the crossed-out D chip. The coin fades out at the line start (`strike={INF}`, so it is never struck), and the bars only arrive at "both away".
   Fix: keep the `Coin` through L8 and strike it at `wf(scene, 7, "aren't")` (set `strike` to that frame, fade it out
   ~20 frames after). Start the "both away" bar there too, so the stage never sits empty.
2. MUST: sol1-place L3 ("…only three of them are in the other group"): the "4 seats" label over the Other group stays
   up while #1 sits in it and the voice says 3. Fix: at `at(scene, 2)` swap the label text to "3 seats" (same x/y, purple),
   or fade "4 seats" out and fade "3 open" in on the word "three".
3. MUST: sol2 L5–L6 ("all three come from players four to eight"): badges 5 and 8 stay faded (left over from the L3 trio
   fill), right under the green "players 4 to 8" bracket, so they read as excluded. Fix: at `at(scene, 4)` restore all
   7 top badges to full opacity before the ✗ marks / bracket come in. Only #1 and #2 change state.
4. NICE: caption digits are mixed in four captions: "ranked from one, the best, down to 8" (question L2), "Only players one and 2"
   (sol1-who L1), "unless one or 2 is in it" (sol1-who L2), "no player one and no player 2" (sol2 L5). Add `captions`
   overrides that use digits: "…ranked from 1, the best, down to 8…", "…Only players 1 and 2…", "…unless 1 or 2 is in it.",
   "…no player 1 and no player 2…".
5. NICE: sol1-place: #1 and #2 lose their threat red (they turn slate) once this scene starts, but the brief's vocabulary keeps
   them red from sol1-who L1 on. Keep `#ef4343` fill on #1/#2 badges in sol1-place (waiting row and seated).
6. NICE: variant-answer L3–L5: the "5 seats left" label stays after #3 is seated (only 4 open). Fade it out at `at(scene, 2)`.
7. NICE: traps L7: the "half and half" label only fades in on the last words. It is barely visible at the line's end. Start it at
   `wf(scene, 6, 'or not')` so it is readable while "Half and half!" is spoken.
8. NICE: variant-answer L6, kid test: "That's four trios" has no "where from". On screen under "all 3 from players 5 to 8"
   add a small row (≥ 48 px) "pick 3 of 4 = leave 1 out → 4 ways" at `wf(scene, 5, 'four trios')`. No narration change is needed.
9. NICE (near-twin `2026-11-17-knockout-ann-bo`): the visuals are clearly different (stacked strips, rank badges, tree, trio counter).
   But recap L1 nearly copies the twin's recap ("The big idea: list every stage that must happen… and multiply their
   chances"). Suggested reword (re-voice): "Here's the key: spot every placement that has to happen, and multiply those chances."
   Also, "Bet you can't…" opens 3 other hooks in this batch (two-clue-digits, letter-fold-snip, jumps-average-thirty). It is the
   assigned pattern, so leave it, but space these videos apart when publishing.

## Fixed
1. done: traps L7-L8 keep the Coin through "aren't" (struck there), fade at "Here", "both away" label/bar start at "Here".
2. done: sol1-place "4 seats" swaps to "3 open" at line 3.
3. done: sol2 badges 4-8 restored at line 5 (new `undimAt` on RB).
4. done: digit caption overrides (4 captions).
5. done: #1/#2 stay red in sol1-place.
6. done: "5 seats left" fades at variant-answer L3.
7. done: "half and half" starts at "or not".
8. done: "pick 3 of 4 = leave 1 out → 4 ways" row at "four trios".
9. done: recap L1 reworded and re-voiced ("Here's the key: spot every placement that has to happen, and multiply those chances."); chapters unchanged; spacing note left for publishing.
