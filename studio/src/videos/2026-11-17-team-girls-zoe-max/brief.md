# Build brief: 2026-11-17-team-girls-zoe-max

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-306` (difficulty 5). Answer **147, choice B**
(181 teams with more girls − 34 with both Zoe and Max). `narration.json` (50 lines) and `verify.py` are the contract: don't change
maths or meaning (reword only for TTS, and list it). `caption_digits` is on, and the equation lines have caption overrides in
`narration.json` `captions` (they use `×`, `÷`, `−`, `+`). Keep them. Line numbers below are 1-based within each scene.
Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860 (captions).
Hook pattern: **real-world setup** (a coach, a team of five, two kids who won't play together). Intro = 1 line, 14 words, about 5 s.

The bank has **no figure**. Choices (letters fixed): A 146, B 147, C 151, D 177, E 181.

## Visual vocabulary (one meaning each, whole video)
- **Kid tokens**: round head + shoulders silhouettes, 90 px. **Girls** = secondary purple `#7b61ff`, **boys** = teal/primary
  green `#0cc281`. Fixed pools: **girl bench** (5 tokens) on the left, **boy bench** (6 tokens) on the right, each with a label
  `5 girls` / `6 boys` (≥ 48 px).
- **Zoe** = the first girl token with a name tag `Zoe` (≥ 48 px) and a small star; **Max** = the first boy token with tag `Max`.
  They keep the same position in every bench for the whole video. Other kids have no names (never letters A–E).
- **Team slots**: a row of 5 rounded empty slots (dashed outline) in the middle (y ≈ 520), labelled `team of 5`.
- **Sit out**: a kid who "sits out" slides down into a grey `sits out` tray under its bench (greyed, 50% opacity).
- **Bad team**: Zoe and Max both on the team → a red `#ef4343` link between them + small red ✗, tag `both = not allowed`.
- **Case cards** (sol1, sol2, variant): three colored columns, one per case, header chips `3 girls + 2 boys`, `4 girls + 1 boy`,
  `5 girls + 0 boys` (mini token icons in the header: 3 purple + 2 green, etc.). Numbers fill in under each header.
- Correct answer: success green `#21c45d`; traps: error red. Math rows ≥ 56 px; use `\dfrac` if any fraction is typeset.
- "Over two" is shown as `÷ 2` (as in the caption overrides), e.g. `(5 × 4) ÷ 2 = 10`. No `\binom`, no "C(5,3)", no `!`.

## Scenes

**intro** (chapter "The question"; one line; figure on screen from frame 0)
- Frame 0: the two benches (5 girls, 6 boys) and the empty 5-slot team row, a small clipboard icon tagged `Coach`.
- On "Zoe and Max won't play together": Zoe and Max tokens glow, their name tags pop, and a red dashed ✗ link flashes between them
  (`not both!`). No counts.

**question** (no chapter)
- The question card goes up at the START of this scene (during the name line), so the full question is on screen by about 8 s:
  "A team of 5 is chosen from 6 boys and 5 girls. The team must have more girls than boys. Zoe (a girl) and Max (a boy) will not
  both be on the team. How many teams are possible?" (≥ 48 px, x 120–1800, top half). The benches shrink under it (scale ~0.7).
- L2 Mark-sweep `team of 5`, `6 boys`, `5 girls`. L3 Mark-sweep `more girls than boys`, then `will not both`.
- L4 choice row `(A) 146  (B) 147  (C) 151  (D) 177  (E) 181` (≥ 56 px), each chip lighting as it's read.

**asked** (no chapter)
- L1 the 5 team slots: three slots tint purple, tag `at least 3 girls` (and a small `5 players`).
- L2 three mini teams side by side: Zoe-in/Max-out ✓ green, Max-in/Zoe-out ✓ green, neither ✓ green, then a 4th with both ✗ red.
- L3 a team's 5 tokens shuffle positions; tag `same team!` and a goal card "Count the teams" (green outline). Choice row stays.

**try1** pause card `<Countdown seconds={5}>`, the question card + choice row still visible.

**sol1-cases** (chapter "Solution 1: count, then subtract")
- L1 Zoe's and Max's name tags fade to plain tokens (greyed tags, `ignore for now`). The three case headers appear.
- L2 each header lights as it's said: `3 girls + 2 boys`, `4 girls + 1 boy`, `5 girls + 0 boys`.
- L3 column 1 active. Girl bench: three girls rise into the team, the other two slide into the `sits out` tray; tag
  `choose 3 to play = choose 2 to sit out`.
- L4 the two sit-out spots fill one by one: first `5` choices (all five girls glow), then `4`; row `(5 × 4) ÷ 2 = 10`, then the two
  sit-out tokens swap places with tag `same pair` (that's the `÷ 2`: order doesn't matter).
  Column 1 shows `girls: 10`.
- L5 boy bench: rows `(6 × 5) ÷ 2 = 15` → column 1 `boys: 15`, then `10 × 15 = 150` boxed under column 1.
- L6 column 2: one girl slides to the tray, `5` ways; one boy rises, `6` ways; row `5 × 6 = 30` boxed under column 2.
- L7 column 3: all five girls rise, boy bench greys out; `1` boxed under column 3.
- L8 row across the bottom of the columns `150 + 30 + 1 = 181`, tag `more girls` (keep the three boxed numbers visible; they stay
  on screen into sol1-both as the top row of the case table).

**sol1-both** (no chapter)
- Layout: the case table from sol1-cases on top (150 | 30 | 1, total 181), a second row `bad (Zoe + Max)` under it.
- L1 Zoe and Max name tags return; both drop into the team slots first, red link + `both` tag. Second row header lights.
- L2 column 1: Zoe in, two of the *other 4* girls rise (Zoe's token stays highlighted; the other 4 girls labelled `other 4`);
  row `(4 × 3) ÷ 2 = 6`.
- L3 Max in, one of the *other 5* boys rises (`other 5`, `5 ways`); row `6 × 5 = 30` → column 1 bad cell `30` (red).
- L4 column 2: the single boy slot is Max (lock icon `must be Max`); Zoe in, three of the other 4 girls rise.
- L5 one of the 4 other girls slides to the tray: `4` ways → column 2 bad cell `4` (red).
- L6 column 3: the boy bench greys out, Max can't come → bad cell `0`; row `30 + 4 = 34` (red).
- L7 row `181 − 34 = 147`: `147` in success green + chime at the END of the line; the (B) 147 chip lights green.

**sol2** (chapter "Solution 2: is Max on the team?")
- L1 a big yes/no fork: a Max token with two branches `Max out` (left) and `Max in` (right).
- L2 left branch: Max greys out of the boy bench, leaving `5 boys`; girl bench all 5 including Zoe (Zoe glows, tag `welcome!`).
- L3 left branch case rows: `3 girls: 10` (reuse), `(5 × 4) ÷ 2 = 10` boys, `10 × 10 = 100`.
- L4 `4 girls, 1 sits out: 5` (one girl slides to the tray), `1 of 5 boys: 5`, row `5 × 5 = 25`.
- L5 `5 girls: 1`, then `100 + 25 + 1 = 126` boxed under the left branch.
- L6 right branch: Max in a slot, Zoe greys out of the girl bench (`Zoe out`), label `4 girls left`.
- L7 `3 of 4 girls: 4` (one of the four slides to the tray), `1 of the other 5 boys: 5`.
- L8 row `4 × 5 = 20`, then `4 girls + Max: 1`, then a `5 girls` cell crossed out with tag `no room for Max`.
- L9 `20 + 1 = 21` boxed under the right branch, then the joining row `21 + 126 = 147` in success green (quiet chime or none:
  the main chime was in sol1).
- L10 card "One yes/no question splits the problem" (green outline).

**traps** (chapter "Common traps")
- Choice row at the top, every wrong chip red-outlined; each trap lights its own chip. Keep the sol1 case table (more-girls row
  150 | 30 | 1 and bad row 30 | 4 | 0) small in the middle so each trap can strike or skip a cell.
- L1 chip E `181`: the whole bad row is greyed out, tag `forgot the rule`; `181` red.
- L2 chip C `151`: only the bad cell `30` is used; L3 row `181 − 30 = 151`, the bad cell `4` flashes with tag `missed`.
- L4 chip D `177`: only the bad cell `4` is used; row `181 − 4 = 177`, the `30` cell flashes `missed`.
- L5 chip A `146`: the `1` (all-girls) cell is struck out; row `150 + 30 − 34 = 146`. In traps the case table shows bare cells
  only (no `= 181` / `= 34` total rows), so striking the `1` never leaves a false `150 + 30 + 1 = 181` on screen.
- L6 habit card: "Check the rule in EVERY case, even the tiny ones." (the `1` and `4` cells glow as the "tiny ones").

**variant** (chapter "Your turn: a team of four")
- Question card: "A team of 4 is chosen from 6 boys and 5 girls. The team must have more girls than boys. Zoe and Max will not
  both be on the team. How many teams are possible?" (no choices), benches under it, a 4-slot team row. Mark-sweep `team of 4`.
**try2** pause card `<Countdown seconds={5}>`, the variant card still visible.

**variant-answer** (chapter "Team of four: the answer")
- L1 case headers `3 girls + 1 boy` ✓, `4 girls + 0 boys` ✓, and `2 girls + 2 boys` crossed out red with tag `tie`.
- L2 column 1: `10` girls (tag `as before`) `× 6` boys `= 60`; column 2: `5`; row `60 + 5 = 65`.
- L3 a bad team in column 1: Max locked in the boy slot; column 2 header gets `no boys → safe`, bad cell `0`.
- L4 Zoe in + two of the other 4 girls: row `(4 × 3) ÷ 2 = 6`, bad cell `6`.
- L5 row `65 − 6 = 59`, `59` in success green + chime at the END of the line.

**recap** (chapter "Recap")
- L1 card row 1: "Sort the teams into cases by how many girls, and count each case." (mini case-column icons).
- L2 card row 2: "Take away the teams with both of the forbidden pair, case by case." (mini Zoe–Max red link). No 147.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Pick your teams wisely!" />` (0-based line index 2).

## Numbers that must be on screen per line (shown == said)
- question L2: 5, 6, 5; L4: 146, 147, 151, 177, 181. asked L1: 5, 3.
- sol1-cases L2: 3, 2, 4, 1, 5, 0; L3: 3, 5, 2; L4: 5, 4, ÷ 2, 10; L5: 2, 6, (6 × 5) ÷ 2 = 15, 10 × 15 = 150; L6: 4, 1, 5, 6,
  5 × 6 = 30; L7: 5, 1; L8: 150 + 30 + 1 = 181.
- sol1-both L2: 3, 2, 4, (4 × 3) ÷ 2 = 6; L3: 5, 6 × 5 = 30; L4: 4, 1, 3, 4; L5: 3, 4, 1, 4; L6: 5, 0, 30 + 4 = 34; L7: 181 − 34 = 147.
- sol2 L2: 5, 5; L3: 10, (5 × 4) ÷ 2 = 10, 10 × 10 = 100; L4: 4, 1, 5, 1, 5, 5 × 5 = 25; L5: 1, 100 + 25 + 1 = 126; L6: 4; L7: 3, 4, 4, 5, 5;
  L8: 4 × 5 = 20, 4, 1, 5; L9: 21, 126, 147.
- traps L1: 181; L2: 151, 30, 3; L3: 181 − 30 = 151, 4, 4; L4: 177, 4, 181 − 4 = 177; L5: 146, 150 + 30 − 34 = 146.
- variant: 6, 5, 4. variant-answer L1: 4, 3, 1, 4, 2, 2; L2: 10, 6, 60, 5, 65; L3: 4; L4: 4, 2, (4 × 3) ÷ 2 = 6; L5: 65 − 6 = 59.
- Never show 147 (or any choice value) before its line: no running counter passing through 147/151/177/181, and the sol1 total
  row only appears on L8. The variant's 59 never appears before variant-answer L5 (not in traps, not on the variant card).

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Zoe + Max? Not both!"** (the `Not both!` in red). Figure: big team row of 5 slots with
three purple girl tokens and two green boy tokens, Zoe and Max name-tagged with a red ✗ link between them; the two benches small
behind. Never 147, 181, 34 or any choice value; no captions, no choice row.

## meta.json text (step 7)
- **title** (61 chars): `AMC 8 Practice: Counting Teams with a Restriction — Not Both!`
- **description**:
  ```
  AMC 8 practice problem on counting teams with a "more girls than boys" rule and a pair who can't both play, solved by sorting into cases and subtracting, then by splitting on one person. (Level 5 of 5)
  A team of 5 is chosen from 6 boys and 5 girls, with more girls than boys. Zoe and Max will not both be on it. How many teams are possible?
  Vantee sorts the teams by how many girls they have, takes away the ones with both Zoe and Max, then checks with a faster split. Then try a team of 4 yourself.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `A team of 5 is chosen from 6 boys and 5 girls. The team must have more girls than boys. Zoe (a girl) and Max (a boy) will not both be on the team. How many teams are possible?\n(A) 146  (B) 147  (C) 151  (D) 177  (E) 181\n\nComment your answer before you watch the solution!`
