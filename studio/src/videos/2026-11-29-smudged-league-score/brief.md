# Build brief: 2026-11-29-smudged-league-score

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-357` (difficulty 5). Answer **0** (choice A,
index 0). Variant (three teams finish with 7, 5 and 2) answer **1**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Four teams each play every other team once. A win gives \(3\) points, a loss
gives \(0\), and a tie gives each team \(1\) point. Three of the teams finished with \(7\), \(5\) and \(4\) points. How many
points did the fourth team have?"
Choices (in this order, lettered A–E): 0, 1, 2, 3, 4.

Hook pattern: **real-world setup** ("Somebody smudged the last score on this league table. Can the other three bring it
back?"). No size claim, no choice ruled out, no method named.

**No geometric figure.** Nothing is drawn to scale, nothing can act as a ruler: there is no off-scale concern. The visuals
are a league table, per-team W/T/L record cards, a 6-game "points pool" and equation rows.

## Team names (important)
Never label teams A, B, C, D (the narration says "Choice A…E"). The narration calls them "the seven-point team / seven
team", "the five team", "the four team", "the mystery team". On screen: colored team badges with the score as the name:
Team 7 = primary `#0cc281`, Team 5 = secondary `#7b61ff`, Team 4 = amber `#f5a524`, mystery team = grey `#9aa3ad` with a
"?" badge. Keep these colors in every scene.

## The smudge (important: the answer is ZERO)
The mystery team's points cell is covered by an **irregular, ragged ink blot** (splattery outline, 3–4 lobes, slightly
tilted). Never a round or oval shape, never an empty cell, never a dash or "0"-like ring: a round smudge reads as 0.
Same blot on the Thumb.

## Global rules
- Before the pause (intro, question, asked, try1) the table shows ONLY team badge + Pts (7, 5, 4, blot). No W/T/L columns,
  no "3 games" per team beyond asked L1, no "6 games", no 18, no 16, no tie counts.
- First appearances: records (2W 1T, 1W 2T, 1W 1T 1L) in sol1-records per line; "6 games" in sol1-total L1; 18 in L3;
  "4 tie spots" L4; "at least 2 tied games" L5; 16 L6; the mystery team's 0 only on sol1-total L8 ("Zero points!").
  Choice A chip turns green ✓ on that line, chime at the END of it (strong motion beat; the blot wipes away to reveal 0).
- Variant: never show 5 spots, "3 tied games", 15, 14 or the answer 1 before variant-answer; 1 only on variant-answer L7
  ("One point!"), chime at line end. The variant and try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use "+", "−", "×", "=".
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.
- Reveal lead-in lines end in "…" (sol1-total L7, variant-answer L6); the answer is the next, separate line. Keep it.

## Shared visual: league table
Card, left-center (x 160–860, y 180–760 when full size). Header row "Team | Pts". Rows: Team 7 / 7, Team 5 / 5,
Team 4 / 4, Team ? / blot. From sol1-records on it gains columns W, T, L (filled per line) and shrinks to the left third
(x 60–620) so the right side is free for equations.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the league table, big and centered, blot already on the last cell (a small "smudge" splat animation in the first
10 frames is fine). On "bring it back?" the blot gently pulses. Numbers on screen: 7, 5, 4.

### question, 5 lines
At L1 ("Hi, I'm Vantee.") the table slides left/shrinks and the full prompt card + the five choice chips (A 0, B 1, C 2,
D 3, E 4) appear together, so the full question and the choice row are on screen by ~8 s.
- L2: highlight "each play every other team once".
- L3: highlight "win 3 / loss 0 / tie 1 each": a small legend chip row "W = 3, L = 0, T = 1 each" under the table.
- L4: highlight "7, 5 and 4" and "fourth team".
- L5: each choice chip pulses as it is read (A … E). Numbers: 0, 1, 2, 3, 4.

### asked, 2 lines
"What we know" panel on the right.
- L1: row "Each team: 3 games" with three small game dots under each team badge. Numbers: 3.
- L2: row "Known: 7, 5, 4 → want: ?" with an arrow to the blot. Numbers: 7, 5, 4.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-records (chapter "Solution 1: read each record"), 5 lines
Table on the left gains W T L columns. Right side: a record card for the team being read, three game slots each showing
W (3), T (1) or L (0).
- L1: Team 7 card, three empty slots, "7 points, 3 games". Numbers: 7, 3.
- L2: try "1 win at most": slots W, T, T → `3 + 1 + 1 = 5`, red tag "5 < 7, not enough" (no strike: the sum is true).
  Numbers: 3, 1, 5.
- L3: slots W, W, T → `3 + 3 = 6`, then a green "+1 tie" chip on the third slot; table row Team 7 fills W 2, T 1, L 0.
  Numbers: 3, 6 (the 1 is the tie point).
- L4: Team 5 card. Rows `3 + 3 = 6` red tag "too many", `1 + 1 + 1 = 3` red tag "tops out at 3", then slots W, T, T and
  table fills W 1, T 2, L 0. Numbers: 6, 3, 5.
- L5: Team 4 card: `1 + 1 + 1 = 3` ("no wins") and `3 + 3 = 6` ("two wins") both red tags, then slots W, T, L =
  `3 + 1 + 0 = 4`; table fills W 1, T 1, L 1. Numbers: 3, 6, 4.

### sol1-total, 8 lines
Right side: a "points pool" of 6 game tiles (2 rows × 3), one per pair of teams (each tile shows two team-color dots).
- L1: `4 × 3 = 12`, then pairs pop: 12 team-games merge into 6 game tiles, `12 ÷ 2 = 6 games`. Numbers: 4, 3, 12, 6.
  (Write "12 ÷ 2 = 6" — the voice says "each game has two teams".)
- L2: a decisive tile shows "3"; a tied tile shows "1 + 1 = 2". Numbers: 3, 1, 2.
- L3: all 6 tiles show 3 → `6 × 3 = 18`; then a note "each tie: −1". Numbers: 6, 3, 18, 1.
- L4: T column of the table glows: `1 + 2 + 1 = 4 tie spots`. Numbers: 1, 2, 4.
- L5: 4 spots pair up into tied tiles (two dots per tile) → "at least 2 tied games". Numbers: 2.
- L6: `18 − 2 = 16` ("at most"), then `7 + 5 + 4 = 16` underneath, the two 16s glow. Numbers: 18, 2, 16, 7, 5, 4.
- L7: an arrow from the two 16s to the blot with the text "nothing left over" (no "0" yet). Numbers: none new.
- L8: the blot wipes away, the cell reads **0**, choice A chip green ✓. Chime at line end. Numbers: 0.

### sol1-check, 2 lines
A 4×4 crosstable (or the 6 game tiles labelled with results).
- L1: tile Team 7 – Team 5 "tie", tile Team 5 – Team 4 "tie".
- L2: tile Team 7 – Team 4 "Team 7 wins", tiles 7–?, 5–?, 4–? "win" for the known team; points recount 7, 5, 4, 0 with
  green ticks. Numbers: 7, 5, 4, 0.

### sol2 (chapter "Solution 2: wins and losses"), 6 lines
- L1: one game tile: winner side "W", loser side "L", linked by a bar.
- L2: a balance scale "Wins = Losses".
- L3: from the table's W and L columns: `2 + 1 + 1 = 4 wins`, `1 loss`. Numbers: 2, 1, 4 (1 shown as the loss).
- L4: the scale tips (4 vs 1); mystery row "L − W = 3", "3 games". Numbers: 3.
- L5: mystery row fills W 0, T 0, L 3, points 0; scale balances 4 = 4. Numbers: 0, 3, 4.
- L6: "When to use it" pill: "You know every team's wins and losses but one". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its choice letter + value; voiced card full opacity, others dimmed.
- L1 (C, 2): `18 − 16 = 2`, tag "ties ignored". Numbers: 2, 18, 16.
- L2 (B, 1): `17 − 16 = 1`, tag "only 1 tie; records need 2". Numbers: 1, 17, 16, 2.
- L3 (E, 4): tag "+2 tie points, not −2", then `20 − 16 = 4`. Numbers: 4, 2, 20, 16 (no 18 row: the line doesn't say it).
- L4: tie tile "1 + 1 = 2" next to a win tile "3", tag "a tie gives 1 fewer". Numbers: 2, 1.
- L5 (D, 3): mystery record W 1, L 2 → 3 points. Numbers: 3, 1.
- L6: two mini-records with mismatch tags: "W 1, L 2 → wins 5, losses 3 ✗" and "T 3 → wins 4, losses 1 ✗".
  Then strike the 3 card. Numbers: 5, 3, 4, 1.
(Everything these stories claim is checked in verify.py.)

### variant (chapter "Your turn: seven, five and two"), 2 lines
New table: Team 7, Team 5, Team 2 (teal-blue `#2b9fd9` instead of amber), Team ? with the ragged blot.
L1: rows 7, 5, 2 appear. L2: blot pulses, "How many points?". Numbers: 7, 5, 2.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Seven, five and two: the answer"), 7 lines
- L1: table fills Team 7 W 2 T 1 L 0, Team 5 W 1 T 2 L 0. Numbers: 7, 2, 1, 5.
- L2: Team 2 fills W 0 T 2 L 1, tag "no win". Numbers: 2 (and the 1 loss).
- L3: `1 + 2 + 2 = 5 tie spots`; spots pair up, one spot left alone, glowing, tag "odd!". Numbers: 1, 2, 5.
- L4: the lone spot links to the mystery team ("tied at least once"); "at least 3 tied games". Numbers: 3.
- L5: `18 − 3 = 15`, `7 + 5 + 2 = 14`. Numbers: 18, 3, 15, 7, 5, 2, 14.
- L6: "at most 1" and "at least 1" brackets on the blot. Numbers: 1.
- L7: blot wipes, cell reads **1**, green badge. Chime at line end. Numbers: 1.

### recap (chapter "Recap"), 3 lines
- L1: card "Every game hands out 3 points, or 2 for a tie." Numbers: 3, 2.
- L2: card "Read each record → count the ties → the total tells you what's left." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you next season!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Under the Smudge?"**. Figure: the league table big (Team 7 / 7, Team 5 / 5,
Team 4 / 4, Team ? / ragged blot), colored badges. Never 0, no choice row, no W/T/L, no 16/18.

## Title options (title + thumb hook)
1. `The Missing League Score: 7, 5, 4, ? | AMC 8 Logic Puzzle` (57) + "Under the Smudge?"  ← picked
2. `Win 3, Tie 1: What Did the Fourth Team Score? | AMC 8 Logic` (59) + "Smudged Score?"
3. `Teams Scored 7, 5 and 4. What About the Last? | AMC 8 Logic` (59) + "Who's Missing?"
4. `7, 5, 4 Points... and the Fourth Team? | AMC 8 Tournament` (57) + "Read the Blot?"
5. `Scored 7, 5 and 4. What Did the Last Team Get? | AMC 8 Logic` (60) + "Smudged Out?"
Picked 1 over 2: it carries the three numbers a kid can start on and "League Score" (a search word) while matching the
smudge figure; 2 leads with the rules, which read as generic.

## meta.json
Written already at `videos/2026-11-29-smudged-league-score/meta.json` (chapters to be appended by the builder after TTS).
