# Build brief: 2026-12-01-chess-trophy-club

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-354` (difficulty 5). Answer **7** (third choice,
index 2, choice C). Variant (9 players, 6 or more wins) answer **5**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin: `2026-11-17-tournament-four-wins` (7 teams, 4 wins, "count every win" / "look at the top teams"). This video
deliberately uses different routes (losses inside the group; the weakest player) and a chess-club look, not teams.

Bank prompt (verbatim on the question card): "Ten players each play every other player once in a chess tournament, with
no ties. What is the greatest number of players who could each win \(6\) or more games?"
Choices (in this order): 5, 6, 7, 8, 9 (lettered A–E as usual).

Hook pattern: **real-world setup** (one story line, then the question): "At Zainab's chess club, six wins earn a trophy.
How many trophies, at most?" No size claim, no method, rules out no choice.

**No lengths, no bank SVG.** The figure is a ring of player tokens (pawn icons or plain dots, NO labels: no letters,
no numbers on them, so nothing unsaid appears). Nothing is to scale, so there is no off-scale concern.
Player ring: 10 tokens on a circle, center (560, 470), radius 270, first token at the top, evenly spaced (36°).
Token = 64 px circle, neutral grey `#9aa3ad`; trophy players turn primary `#0cc281` with a small gold trophy badge.

## Global rules
- Never show 7 as the answer, a ✓ on the 7 chip, or "greatest = 7" before sol1-build L7. "7" may appear as the group
  size being tested from sol1-spots L3 on (it's said there), but no success color on it before sol1-build L7.
- Never show the variant answer 5 (or "5 ✓", or the five-ring) before variant-answer L6 for the answer, L3 for the test
  "try 5". The variant and try2 cards show only the variant question (no choices).
- Pre-pause scenes (intro, question, asked, try1): no 28, 24, 21, 45, "losses inside", or any group highlighted.
- The intro shows NO question card text beyond the hook; the full question card AND the choice row must be on screen by
  ~8 s (enter on question L1 "Hi, I'm Vantee.", choice row on L1 too, its chips highlight one by one on L4).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Fractions with `\dfrac`
  (never `\tfrac`). Never chain relations: one equation or comparison per row (e.g. `8 × 3 = 24` on one row, `28 > 24` on the next).
- Answer reveals (sol1-build L7, variant-answer L6): chime at the END of the lead-in, strong motion beat on the answer line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- Wins/losses arrows: an arrow from winner to loser, secondary `#7b61ff`, 4 px, arrowhead at the loser.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 10-token ring, center stage, plus a chessboard-pattern backdrop tile (subtle) and a big gold trophy icon
at (1350, 420) with "6 wins" under it (60 px). On "How many trophies, at most?" a "?" pops on the trophy.
Numbers: 6.

### question, 4 lines
Ring shrinks to scale 0.6, moves left (center 330, 420). Prompt card (KaTeX/plain text) on the right, x 700–1860.
- L1 ("Hi, I'm Vantee."): card + choice row (5, 6, 7, 8, 9 with A–E letters) slide in. Full question on screen by ~8 s.
- L2: highlight "Ten players each play every other player once". Numbers: 10 (in the card).
- L3: highlight "no ties" and "6 or more games". Numbers: 6.
- L4: choice chips pulse in order 5, 6, 7, 8, 9.

### asked, 2 lines
"What we know" panel. Ring left; one token highlighted with 9 faint lines to all others.
- L1: row `9 games each`, then row `6 wins → at most 3 losses`. Numbers: 9, 6, 3.
- L2: row "as many players as possible, all at once" with several tokens flashing green at the same time, then back to grey.
  Numbers: 6 (repeat ok).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices still visible, calm.

### sol1-inside (chapter "Solution 1: count the losses inside"), 3 lines
Ring at center-left (center 560, 470, r 270). Right panel for equations (x 1050–1860).
- L1: 8 tokens turn green with trophy badges (the 8 consecutive from the top), a green dashed hull/label "trophy group"
  around them; 2 stay grey. Numbers: 8, 6.
- L2: draw the 28 inside games as thin faint lines between the 8 green tokens (draw in quickly, staggered); row
  `8 × 7 ÷ 2 = 28 games`. Numbers: 8, 7, 2, 28.
- L3: one inside line flashes; a small red "L" (loss) tag drops onto one of its two tokens. Then a counter "losses inside: 28".
  Numbers: 28 (repeat).

### sol1-spots, 4 lines
- L1: each green token gets 3 empty loss slots (small boxes) under/next to it; row `8 × 3 = 24 loss spots`.
  Numbers: 3, 8, 24.
- L2: animate loss tags filling the slots; all 24 fill and 4 tags are left over in red, bouncing. Big red ✗ over the
  group; row `28 > 24` in red. Numbers: 28, 24. (Do NOT write "4 left over" as text: it isn't said.)
- L3: reset: 7 tokens green (one turns grey). Rows `21 games inside` and `7 × 3 = 21 spots`. Numbers: 7, 21, 3.
- L4: the 21 tags fill the 21 slots exactly, slots outline turns neutral (not success green yet), a "fits on paper" tag.
  No new numbers.

### sol1-build, 7 lines
Ring of 7 green tokens on a circle center (520, 470), r 240; the 3 others as grey tokens in a small triangle at right
(1250, 400) / (1450, 400) / (1350, 570).
- L1: one token (the top) highlighted; 3 arrows from it to the next 3 clockwise. Then slide this "beats the next three"
  pattern to the next token, leaving faint ghosts; counter "× 7" (use `Slide`-style stepping, token to token, no tween
  through between-positions). Numbers: 3.
- L2: show one pair 1 step apart, one 2 steps, one 3 steps (going clockwise), each with its single arrow. Numbers: 1, 2, 3.
- L3: a small table/badge under each ring token: "3 W · 3 L". Numbers: 3.
- L4: arrows from every ring token to all 3 grey tokens (draw one token's 3 arrows clearly, then the rest fast and faint);
  each badge updates "3 + 3 = 6 wins". Numbers: 3, 3, 6.
- L5: in the grey triangle, three arrows in a cycle (rock, paper, scissors). Each grey token gets a "1 W" tag
  ("one" is said). Numbers: 3, 1.
- L6: all 45 games check mark sweep (no "45" on screen: not said here). Trophy badges glow on the 7. Lead-in, no 7 shown.
- L7 (reveal): big "7" in success green, choice chip C (7) gets ✓. Strong beat.

### sol2 (chapter "Solution 2: find the weakest player"), 6 lines
Back to 8 green tokens (ring as in sol1-inside), right panel equations.
- L1: magnifier icon roams over the group. No numbers besides 8.
- L2: row `28 ÷ 8 = 3½` (Unicode ½ at ≥ 56 px; spoken "three and a half"), label "inside wins each". Numbers: 8, 28, 3½.
- L3: one token dims to "weakest"; badge "≤ 3 inside wins". Numbers: 3.
- L4: the 2 grey tokens: 2 arrows from the weakest to them; row `3 + 2 = 5` then `5 < 6` in red (two separate rows).
  Numbers: 2, 3, 5, 6.
- L5: switch to 7 tokens; rows `7 players: average 3 inside` and `3 + 3 = 6` ✓ (green). Numbers: 7, 3, 6.
- L6: card "Pick this when: you want to point at one player who falls short." No numbers.

### traps (chapter "Common traps"), 5 lines
Choice row at top; each trap card red, the chip it refers to shakes.
- L1: chip A (5): tag "only half above average?"; the 10-token ring split 5 green / 5 grey with a "half" brace (no
  `10 ÷ 2` row: not said). Numbers: 5.
- L2: chips A (5) and B (6) get a grey "possible" tag, then the 7 chip glows green: "we built 7". Numbers: 5, 6, 7.
- L3: chip D (8): rows `45 ÷ 6 = 7½` and `7½ → 8 (rounded up)`. Numbers: 45, 6, 7½, 8.
- L4: rows `8 × 6 = 48 wins` and `only 45 games` in red. Numbers: 8, 6, 48, 45.
- L5: chip E (9): row `9 players: 54 wins` in red. Numbers: 9, 54.

### variant (chapter "Your turn: nine players"), 2 lines
New ring of 9 grey tokens (center 560, 470, r 260). Card: "9 players, each plays every other once, no ties. Greatest
number who could each win 6 or more games?" Numbers: 9, 6. No choices.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, the variant card visible.

### variant-answer (chapter "Nine players: the answer"), 7 lines
- L1: rows `8 games each` and `6 wins → 2 losses`. Numbers: 8, 6, 2.
- L2: 6 tokens green; rows `15 games inside` and `6 × 2 = 12 spots`, red ✗. Numbers: 6, 15, 2, 12.
- L3: 5 tokens green; rows `10 games inside`, `5 × 2 = 10 spots`, neutral "fits". Numbers: 5, 10, 2.
- L4: ring of 5, each beating the next 2 (step one token's arrows, ghosts), arrows to all 4 others; badges `2 + 4 = 6`.
  Numbers: 5, 2, 4, 6.
- L5: lead-in. No answer on screen.
- L6 (reveal): big "5" in success green. Chime.
- L7: rows `36 ÷ 6 = 6` with a red "too high" tag, and a green tag "inside count". Numbers: 36, 6.

### recap (chapter "Recap"), 4 lines
Key-idea card.
- L1: "Count the games inside the group."
- L2: "Each inside game = a loss for a group member. Allowed losses must hold them all."
- L3: "Then build a schedule that works."
- L4: `<SignOff start={at(scene, 3, 0.1)} text="Count the losses. Checkmate for today!" />`

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Who Gets a Trophy?"**. Figure: the 10-token ring, big, a few tokens with gold
trophy badges and a "?" on the trophy (no count of badged tokens that suggests 7: badge exactly 3 tokens, and put a "?"
on the rest). No answer, no choices, no captions.

## Title + thumb pairs (pick: 1)
1. "Round Robin Chess: How Many Win 6+? | AMC 8 Counting" + "Who Gets a Trophy?"  ← picked
2. "10 Chess Players, 6 Wins Each: How Many? | AMC 8 Counting" + "Trophies for All?"
3. "6 Wins Earn a Trophy: How Many Trophies? | AMC 8 Counting" + "Ten Players, One Goal"
4. "Who Can Win 6 of 9 Chess Games? | AMC 8 Counting" + "Most Trophies?"
5. "Chess Round Robin: Most Players With 6 Wins? | AMC 8 Counting" (61 chars, too long) + "Who Gets a Trophy?"
Pick 1 over 2: "round robin" is what parents search for this problem type, and it stays under 60 with the hook first.
