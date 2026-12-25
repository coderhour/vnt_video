# Build brief: 2026-12-24-teacher-of-each-subject

Question `amc_practice_amc8_counting_template:c1-309` (level 4). Answer **288** (choice **C**, index 2). Variant answer **105**.
Nearest video: `2026-12-01-committee-teacher-chair` (NEAR: same topic, other problem; borrow card and people-tile styles only).
Line numbers are 1-based (`at()` is 0-based). `narration.json` and `verify.py` are the contract. Numbers >= 48 px. No figure to scale.

Prompt (verbatim): "A school has \(4\) math teachers, \(4\) science teachers and \(4\) art teachers. A committee of \(4\) teachers must include at least one teacher of each subject. How many committees are possible?"
Choices: A 64, B 144, C 288, D 495, E 576. No bank figure.

## Not on screen too early
- 288 and the check mark on C: only from sol1-total L2 (L1 shows `3 × 96`, no result). Before the pause: no pair, no counts. 105: only from variant-answer L5.

## Scenes
Teachers = 3 rows of 4 tiles: math (green, ruler), science (violet, flask), art (orange, brush). Committee = 4 chairs.
- **intro** (1): the three rows, each reaching for the chairs.
- **question** (4): card, choices. L2 rows appear one by one. L3 the 4 chairs. L4 choices pulse.
- **asked** (3), **try1**: L1 three subject badges, one fades and the committee gets a cross. L2 tag "at least 1 = 1 or more" (no colours on the chairs: "who gets the extra seat" is the method). L3 chairs shuffle: "same committee".
- **sol1-double** (3): L1 three chairs take a colour, the fourth stays grey with "?"; L2 the grey chair cycles through the colours, colour pattern 2 + 1 + 1; L3 three patterns, "3 ways".
- **sol1-pair** (3): math row; L2 `4 × 3 = 12`, a pair shown in both orders; L3 `12 ÷ 2 = 6`, six pair chips.
- **sol1-rest** (2): L1 `4 × 4 = 16`; L2 `6 × 16 = 96` under the math pattern.
- **sol1-total** (2): L1 96 under all three patterns, `3 × 96`; L2 288, big beat.
- **sol2** (9): L2 `12 × 11 × 10 × 9`. L3 `4 × 3 × 2 × 1 = 24` orders, then `÷ 24 = 495`. L4 math row dimmed, `(8 × 7 × 6 × 5) ÷ 24 = 70`. L5 `3 × 70 = 210`. L6 all-math committee gets two marks, "no science" and "no art". L7 `210 − 3 = 207`. L8 `495 − 207 = 288`.
- **traps** (7): A L1, E L2–L4, B L5–L6, D L7. For E: chairs M1 S1 A1 + M2 and M2 S1 A1 + M1 end as the same four people.
- **variant** (2), **try2**: rows of 5 dancers, 3 singers, 2 drummers; 4 chairs. **variant-answer** (5): L1 `10 × 3 × 2 = 60`, L2 `3 × 5 × 2 = 30`, L3 `1 × 5 × 3 = 15`, L4 `60 + 30 + 15`, L5 105.
- **recap** (3): L1 grey chair takes a colour; L2 `pair × one × one`; L3 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next puzzle!" />`.

## Traps
- A 64 = 4 × 4 × 4: only three people. E 576 = 64 × 9: every committee counted twice. B 144 = 576 ÷ 4: halved once too often.
- D 495: any 4 of 12, subject rule ignored.

## Thumb
Hook **"Nobody Left Out!"**. The three subject rows (ruler, flask, brush) above four grey chairs with "?". No counts, no coloured chairs (gives the idea away).
