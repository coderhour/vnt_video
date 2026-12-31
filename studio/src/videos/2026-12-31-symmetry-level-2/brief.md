# Builder brief: 2026-12-31-symmetry-level-2 (AMC 10 Core Strategies #10: Symmetry, level 2)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow
math-explainer steps 4–7. `narration.json` and `verify.py` are the contract: don't change any maths or meaning; reword a
line only when TTS mishears it, and list every reworded line. The `last-answer` / `challenge` scenes are added by
`challenges.py` (never by hand). Structure, captions, SignOff, Thumb and PauseCard: copy from a built strategy video
(e.g. `2026-11-24-symmetry`, but none of its examples or its explanation). Voice: default. `caption_digits` is on. 79 lines, ≈ 8 min.

## Visual language

- **Mirror / swap = purple `#7b61ff`**, dashed 5 px mirror line. Mirror images are the same drawing at 45% opacity with a dashed purple outline.
- **You = green `#0cc281`, your friend = orange `#f59e0b`** (crosses in the game, coins on the table). Put "you" / "friend" tags, not only colours.
- Paths: ink 6 px; the straightened path green 8 px. Cards: red `#ef4343` with letter R, blue `#3b82f6` with letter B. Errors use a grey card with a red ✗, so a
  red playing card never looks like a mistake. Success `#21c45d`.
- Nothing below y 860 (captions). All maths coordinates have y up; `verify.py` asserts the screen numbers. Don't move any point.
- **Signature motion**: a purple line sweeps, and a copy unfolds across it (3D flip, ~25 frames): Ruby, the flag, each copied move, the trade of two gaps.

## Figures

- **Row of ten (T)**: ten 140 px squares, centres x = 276 + 152k (k = 0…9), y = 500; mirror line x = 960. Squares are numbered 1–10 in small grey digits under them.
  Middle pair = 5 and 6 (884, 1036).
- **Row of eleven (E)**: eleven 120 px squares, centres x = 300 + 132k, y = 500; the middle one, 6, is at x = 960.
- **Gym (G)**, seen from above: screen = (460 + 44x, 510 − 44y). Left wall = the vertical line x = 460 from y 180 to 510; bottom wall = the horizontal line y = 510 from
  x 460 to 1080; corner (460, 510). Ruby (4, 6) → (636, 246). Flag (12, 6) → (988, 246). Mirror Ruby (−4, 6) → (284, 246). Mirror flag (12, −6) → (988, 774).
  Touch points: left wall (0, 3) → (460, 378); bottom wall (4, 0) → (636, 510). Extend both wall lines as thin dashed lines past the corner. Rows and sums at x 1180–1840.
- **Card row (C)**: fourteen cards 104 × 146 px, centres x = 180 + 120k (k = 0…13), y = 480. Sample row, left to right: `B B B R R B B B B R B R B B`
  (gaps 3, 0, 4, 1, 2). After trading the first and last gaps: `B B R R B B B B R B R B B B` (gaps 2, 0, 4, 1, 3).
- **River (V)**, trap 2 only: screen = (300 + 60x, 500 − 60y). River = a thin line y = 500. Start (0, 3) → (300, 320), above it; end (9, −5) → (840, 800), below it;
  the straight path crosses at (502.5, 500). Flipped end (9, 5) → (840, 200).

## Scenes (what is on screen, on which line; lines count from 0)

- **intro**: frame 0 = figure T, all free, "you" and "friend" tags above it. Line 0: one square gets an orange cross, then a neighbour pair gets a green cross (squares 3, then 7–8),
  both vanish again; label "Last move wins". Line 1: the purple mirror line sweeps through the middle and glows; do NOT cross out the middle pair yet.
  Line 2: Vantee. Line 3: title card "Symmetry, Level 2" with three icons, lighting up on "win a game", "shorten a path", "share out chances".
- **signals**: line 0: a butterfly shape flips onto itself, "nothing that matters changes". Then three snippet cards, phrase swept: 1 "the **shortest path** that **touches** the wall…";
  2 "two players **take turns**…" with a halved board; 3 "in a **random order**…" with three face-down cards.
- **steps**: rows ① Find the mirror or the swap ② Check every rule: same lengths · same moves · same chances ③ Use it: straighten · copy · share equally. One row per line.
- **demo**: line 0: four kids and four spots labelled 1st–4th, x = 420, 780, 1140, 1500, y = 480; three long straws, one short (amber), short one in spot 4, "4 straws, 1 short". Line 1: spots 1 and 4 pulse, "luckier?".
  Line 2: purple arc trades the straws of spots 1 and 4. Line 3: two rows side by side, "short last" ↔ "short first", then arcs between other pairs of spots. Line 4: "1/4" drops on each spot.
  Line 5: `3/4 × 2/3 × 1/2 = 1/4`, one factor per long straw, chime.
- **safe**: line 0: the two demo rows linked by a two-way arrow, "swap, swap back". Line 1: two equal columns of rows, "nothing lost, nothing twice". Line 2: row ② of the steps card pulses.
- **ex1**: figure G. Line 0: Ruby with "4 m" (to the left wall) and "6 m" (to the bottom wall). Line 1: the walls light up in turn, tags "1st" and "2nd", then the flag appears. Line 2: flag's "12 m" and "6 m";
  a broken trial path wobbles, "shortest?". Line 3: sweep on both walls, "2 lines → 2 flips". Line 4: Ruby unfolds to mirror Ruby; a dot slides along the left wall with two equal-tick segments to both.
  Line 5: the flag unfolds to the mirror flag, same sliding dot on the bottom wall. Line 6: a wobbling path from mirror Ruby through both walls to the mirror flag snaps straight, green.
  Line 7: legs of the right triangle, corner at (284, 774): down "6 + 6 = 12", across "4 + 12 = 16". Line 8: `16² + 12² = 400 = 20²`, "20 m" (chime).
  Line 9: the outer parts fold back over the walls; the dots (460, 378), then (636, 510), light in order. Line 10: labels 5, 5, 10 on the parts, `5 + 5 + 10 = 20`; then a grey path Ruby → corner → flag, "≈ 20.6", ✗.
- **ex2 / try2**: figure T. Line 0: a one-square cross and a two-square cross shown as the allowed moves, two separated squares ✗. Line 1: "crossed = gone", "last move wins", "you go first". Line 2: the row shrinks to 1 and grows to 20,
  "lengths 1 to 20". Choices A 0, B 10, C 14, D 18, E 20. PauseCard with `<Countdown seconds={5}>`.
- **ex2-solve**: figure T. Line 0: sweep "two matching halves". Line 1: you cross 5–6 (green); "10"; "4" over each side. Line 2: friend 2–3 → you 8–9 (the cross unfolds over the mirror line). Line 3: free squares joined to their mirror partners by
  purple arcs. Line 4: a two-square move tries to span the gap at 5–6 and bounces off. Line 5: friend 10 → you 1; friend 4 → you 7; row full, friend tag "stuck", you win (strong beat). Line 6: figure E: "11", square 6 crossed, one copied pair of moves.
  Line 7: rows of 1 and 2, crossed at once. Line 8: "1 to 20: all 20", choice E green.
- **ex2-check**: A "0": friend tries to copy the middle pair, no partner. B "10": odd row, one middle square ✓; even row, middle pair ✓. C "14 = 20 − 6": a pile (stays one pile) beside a row that splits in two. The six multiples of 3 are crossed out in the list 1–20.
  D "18 = 20 − 2": lengths 1 and 2 lit, "one move, done".
- **ex3 / try3**: line 0: cards shuffle, then lie face down in row C; chips "4 red", "10 blue". Line 1: cards flip from the left, the counter runs, stops at the second R (card 5 in the sample row: tag "this shuffle: 5"). Line 2: more shuffles run by fast,
  "average = ?". Choices A 3, B 4, C 6, D 7, E 15/2. PauseCard.
- **ex3-solve**: figure C face up. Line 0: sweep "random order", "14 cards". Line 1: the four reds rise 60 px; brackets number the five gaps 1–5. Line 2: gap 2 (between the two neighbouring reds) pulses, "0 blue: empty". Line 3: the first gap's blue cards and the last gap's trade places
  along purple arcs (rest of the row slides to make room). Line 4: "4 red, 10 blue: just as likely". Line 5: quick arcs between other gaps, equal sign over all five brackets. Line 6: `10 ÷ 5 = 2` drops "average 2" on each bracket.
  Line 7: gap 1, red, gap 2, red light up in order. Line 8: `2 + 1 + 2 + 1 = 6`, grouped as `2 × 2 + 2 = 6`; choice C green (strong beat, chime).
- **ex3-check**: A `2 + 1 = 3`, only gap 1 and the first red lit. B `2 + 2 = 4`, the two reds missing. D `14 ÷ 4 = 3.5`, `2 × 3.5 = 7`, the last gap flashing "forgotten". E "7.5", an arrow at the middle of the row (x = 960); two reds after the stop light up.
- **traps**: lines 0–1: figure T, friend first, crosses 5–6; the mirror image lands on the same squares, "nothing to copy". Lines 2–3: figure V, straight path; then the end is flipped up, the new straight segment is shorter, "too short" ✗. No numbers.
  Line 4: figure C, gaps 3, 0, 4, 1, 2 above the brackets; "average 2 each" below. Line 5: "no swap keeps every rule → don't use it". Line 6: one pile of stones, "take 1 or 2", label "Core Formula: Modular Arithmetic".
- **tips**: line 0: figure G's real path with equal angle arcs at each wall. Lines 1–2: round table seen from above, green coin in the exact centre; orange coin, then a green coin exactly opposite, twice; all coins the same size. Line 3: "10 blue ÷ 5 gaps".
- **summary** (screenshot frame): title "Symmetry, Level 2"; SIGNALS (a shortest path that touches a line · a game with matching halves · a random order); STEPS (find it · check every rule · use it);
  hook "Straighten. Copy. Share." with the three example icons: two walls 20 m · game: every length · second red: 6. Last line: `SignOff` text "Hold up a mirror!".

Every number the voice says is on screen at that moment. No contest name in the video: `badge="Core Strategy"`.

## Thumbnail (`Thumb`, ThumbFrame)

Chip "AMC 10 Strategy", hook "Your First Move?" (last word red), figure T big, all ten squares free, "you" and "friend" tags. No mirror line, no middle pair marked.

## Short (`short/`)

Chip "Core Strategy", 30–40 s: `hook` "Math strategy! Ten squares. Cross out one, or two neighbors. Last move wins. Can you always win?" → `steps`: the ex2-solve game on ten squares (middle pair, then copies 2–3 → 8–9, 10 → 1, 4 → 7)
→ `use`: ex1's gym (two flips, 20 m) → `reveal` (written by `challenges.py`: the ex3 question). Last frame = the hook's empty row.

## As built (differs from the plan above)

- Spoiler rule: before the ex2 solution nothing marks the middle of the row of ten. Intro line 1 shows a hand mirror (no mirror line on the row); the title card and signal 2 show a 4 × 4 board.
- `figures.json` holds the gym, the river, every game move, every card row and the coins; `kit.tsx` computes all mirror images from it, `verify.py` checks it.
- ex2 / try2: the row stands at y 630 (question card and countdown above). ex3 / try3: cards at y 415. Card x positions are unchanged.
- Trap 1–3 titles are a banner at the top right.
