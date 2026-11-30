# Builder brief: 2026-11-19-steps-one-three-move

Question `amc_practice_amc8_counting_template:c1-823`. Answer **41, choice C** (index 2).
`python3 verify.py` brute-forces every route for 7 and 8 steps and checks every number below (both ladders, slot counts,
every trap as spoken, the variant). Do not change any maths or line meaning. **49 lines.** Hook pattern: **real-world setup**
(Dev's treehouse stairs; one line, 14 words; it says nothing about the size of the answer, so no choice is eliminated).
`created` / slug date: 2026-11-19.

## Visual language (all scenes)
- **No bank figure.** Draw a side-view staircase of 7 equal steps rising left to right (ground at bottom-left, a small treehouse
  platform/door at the top step). Step treads numbered 1..7 (labels ≥ 48 px); the ground is "0" only where the narration uses it
  (sol2-all L3). Keep the stage above y ≈ 860.
- **Moves** = arcs hopping from tread to tread, always landing ON a tread (never tween through mid-air positions between treads
  as a "stop"): **1-step hop** primary `#0cc281`, **2-step stride** secondary `#7b61ff`, **3-step leap** amber/orange (e.g. `#f59e0b`),
  drawn bigger. A route is also shown as a row of move chips, e.g. `[1][2][1][3]`, same colors.
- Bad routes (two leaps) in error red `#ef4343` with a strike; correct results success `#21c45d`.
- The **ladder** (count per step) = small number badges next to each tread. Two ladders appear: the 1-and-2 ladder (sol1) and the
  1-2-3 ladder (sol2). Make them visibly different (e.g. green badges vs purple badges, or two columns titled "1s and 2s" /
  "1s, 2s, 3s").
- KaTeX ≥ 56 px, `\times`, one idea per row, rows end before x ≈ 1880. No "!", no "choose", no Σ.
- `caption_digits` is on; keep captions ≤ 2 lines.
- Off-scale: nothing is measurable (the staircase has no lengths). The only rule before the reveal: never show 41 (sol1-leap L9 is
  the first time) and never show 72 before variant-answer L6. No running route counter.
- "Dev" is a name: if TTS blurs it, reword so it stays mid-line (it is never at a line start now) and report it.

## Scenes (L = line within the scene; "Shown" = every number on screen during that line)

**intro** (chapter "The question"; ONE line, 14 words)
- Staircase + treehouse on screen from frame 0. A stick/simple figure (or a dot token) at the bottom; one big amber leap arc
  flashes across 3 treads with a small tag "only once!". Shown: 7 tread labels may be present (1..7), "3" on the leap arc.

**question**
- L1 question card on the right: "Dev climbs 7 steps. Each move: up 1, 2 or 3 steps." Three move chips `[1] [2] [3]` appear with a
  sample arc of each on the stairs. Shown: 7, 1, 2, 3.
- L2 card adds "At most one 3-step move." The `[3]` chip gets a "×1 max" badge. Shown: 3, 1.
- L3 card adds "In how many ways can he reach the top?" and the choice row `(A) 21 (B) 36 (C) 41 (D) 44 (E) 47`. Shown: choices.
- L4 "Hi, I'm Vantee." Nothing new.

**asked**
- L1 the route `1, 2, 1, 3` animates on the stairs (hop to 1, stride to 3, hop to 4, leap to 7) and as chips `[1][2][1][3]`, with
  `1 + 2 + 1 + 3 = 7` ✓. Shown: 1, 2, 1, 3, 7.
- L2 chips `[2][1]` ≠ `[1][2]` side by side ("different routes"); then red chips `[3][3][1]` with ✗ "two leaps". Shown: 2, 1, 1, 2,
  3, 3, 1.

**try1** pause card, `<Countdown seconds={5}>`, question card + choices + staircase visible. No working.

**sol1-noleap** (chapter "Solution 1: split into cases")
- L1 two case boxes: "Case 1: no leap" | "Case 2: exactly one leap". Shown: 1, 2 (the case numbers).
- L2 Case 1 box lights; only `[1]` and `[2]` chips active, `[3]` greyed out. Shown: 1, 2.
- L3 at tread 5 (sample): two arrows into it, a green hop from tread 4 and a purple stride from tread 3. Labels "from 1 below",
  "from 2 below". Shown: (tread labels only).
- L4 rule box: `\text{ways}(n) = \text{ways}(n-1) + \text{ways}(n-2)` (or in words "this step = one below + two below").
  Shown: 1, 2 (the "one below / two below").
- L5 badges: tread 1 → **1**; tread 2 → **2**, with mini chips `[1][1]` and `[2]` next to it. Shown: 1, 2, (1+1).
- L6 badges fill one by one on the words: tread 3 `1 + 2 = 3`, tread 4 `2 + 3 = 5`, tread 5 **8**, tread 6 **13**, tread 7 **21**
  (for 8, 13, 21 show the two feeding arrows, sums optional but if shown they must be `3 + 5`, `5 + 8`, `8 + 13`).
  Then Case 1 box shows "21 routes". Shown: 1, 2, 3, 2, 3, 5, 8, 13, 21 (+ 3, 5, 5, 8, 8, 13 if the sums are drawn).
  Keep this ladder visible (small) for sol1-leap L2.

**sol1-leap**
- L1 Case 2 box lights. A route with one leap, e.g. `[1][3][2][1]`; the `[3]` chip lifts out and parks above; the rest
  `[1][2][1]` sums to 4: `7 - 3 = 4`. Shown: 3, 7, 4 (and the chips).
- L2 tread-4 badge **5** of the ladder pulses; list starts: `[1][1][1][1]`, `[2][2]`. Shown: 4, 5, chips.
- L3 list adds `[2][1][1]`, `[1][2][1]`, `[1][1][2]` (all five rows now, grouped: 4 moves / 3 moves / 2 moves). Shown: chips.
- L4 row `[1][1][1][1]` gets 5 small slot markers `^` before, between, after; the amber `[3]` chip steps slot to slot (discrete
  jumps, faint ghosts left), counter "5 spots". Shown: 5.
- L5 the three 3-move rows each get 4 slot markers; row `3 \times 4 = 12`. Shown: 3, 4, 12.
- L6 `[2][2]` gets 3 slot markers; "3 routes". Shown: 2, 3.
- L7 row `5 + 12 + 3 = 20` → Case 2 box "20 routes". Shown: 5, 12, 3, 20.
- L8 row `21 + 20 =` (no result yet). Shown: 21, 20.
- L9 result **41** in success green, choice C highlighted; chime at the END of the line. Shown: 41, C.

**sol2-all** (chapter "Solution 2: count all, then fix")
- L1 card "1. count every route  2. remove the bad ones". `[3]` chip loses its "×1 max" badge. Shown: 1, 2 (list numbers).
- L2 at tread 5: three arrows into it (hop from 4, stride from 3, leap from 2). Rule: "this step = sum of the 3 below". Shown: 1, 2, 3.
- L3 new (second) ladder: ground badge **1** (label "ground: stand still"), tread 1 **1**, tread 2 **2**. Shown: 1, 1, 2.
- L4 tread 3 `1 + 1 + 2 = 4`; then 7, 13, 24, 44 one by one with three feeding arrows each (if sums shown: `1+2+4`, `2+4+7`,
  `4+7+13`, `7+13+24`). Shown: 1, 1, 2, 4, 7, 13, 24, 44 (+ sums if drawn).

**sol2-fix**
- L1 "44 routes, no rule" box; then "remove: 2 or more leaps". Shown: 44, 2.
- L2 two amber leaps on the stairs `3 + 3 = 6`, `7 - 6 = 1` left. Shown: 3, 3, 6, 7, 1.
- L3 three red rows: `[1][3][3]`, `[3][1][3]`, `[3][3][1]` (hop first / middle / last), ✗ each; "3 bad routes". Shown: 1, 3, 3 (chips), 3.
- L4 `3 \times 3 = 9 > 7` ✗ "three leaps: too many". Shown: 3, 3, 9, 7.
- L5 row `44 - 3 = 41` ✓ "same answer". Shown: 44, 3, 41.
- L6 tag "pick this when the bad routes are few and easy to list". No numbers.

**traps** (chapter "Common traps"; one red card per wrong choice)
- L1 card A **21** = the Case 1 box only, Case 2 box crossed out ("forgot the leap"). Shown: 21, 1 ("case 1").
- L2 card B **36**: row `[1][1][1][1]` with only 4 slot markers, the last (after the final move) missing/red-dashed. Shown: 36, 4.
- L3 rows `4 + 3 \times 3 + 2 = 15`, `21 + 15 = 36` (red). Do not show the correct 20-version here (not spoken).
  Shown: 4, 3, 3, 2, 15, 21, 15, 36.
- L4 card D **44** = the sol2 ladder top, "ignores 'at most one'". Shown: 44.
- L5 card E **47**: row `44 + 3 = 47` in red with the `+` circled ("added instead of taking away"); beside it the right row
  `44 - 3 = 41` in green (41 was already revealed). Shown: 44, 3, 47, 41.

**variant** (chapter "Your turn: eight steps")
- Staircase grows to 8 treads; card: "8 steps. Moves 1, 2 or 3. At most one 3-step move. How many ways?" Shown: 8, 1, 2, 3, 1.
  No ladder numbers for tread 8, no 81.

**try2** pause card, `<Countdown seconds={5}>`, variant card visible.

**variant-answer** (chapter "Eight steps: the answer")
- L1 the sol2 ladder (1, 1, 2, 4, 7, 13, 24, 44) reappears; tread 8 `13 + 24 + 44 = 81`. Shown: 13, 24, 44, 81 (+ the ladder).
- L2 two leaps `3 + 3 = 6`, `8 - 6 = 2` left; split into "one 2" | "two 1s". Shown: 3, 3, 6, 8, 2, 2, 1.
- L3 red rows `[2][3][3]`, `[3][2][3]`, `[3][3][2]` → "3". Shown: 2, 3 (chips), 3.
- L4 red rows (all six): `[1][1][3][3]`, `[1][3][1][3]`, `[1][3][3][1]`, `[3][1][1][3]`, `[3][1][3][1]`, `[3][3][1][1]` → "6".
  Shown: 4, 2, 6 (+ chips).
- L5 `3 + 6 = 9` bad; row `81 - 9 =` (no result). Shown: 3, 6, 9, 81, 9.
- L6 **72** success green, chime at END of the line. Shown: 72.
  (verify.py also cross-checks by cases, 34 + 38 = 72; not narrated, do not show.)

**recap** (chapter "Recap")
- L1 card 1: "Split by how many special moves → count the rest → slot the special move in" with mini `[1][1][1][1]` + slot
  markers + amber `[3]`. No numbers needed.
- L2 card 2: "Or: count all − the ones that break the rule". No numbers.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Count every stair!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"Only ONE big leap!"** (alternative: "How many ways up?").
- Figure big: the 7-step staircase with a green hop, a purple stride and one big amber leap arc to the treehouse; chips
  `[1] [2] [3]` with "×1" on the 3. No ladder numbers, never 41, no choice row, no captions.

## meta.json (step 7)
- **title**: `Seven Stairs, One Big Leap: How Many Ways Up? | AMC 8 Counting` (62 chars)
- **description**:
  ```
  Dev climbs 7 stairs, 1, 2 or 3 steps per move, but he may take the 3-step leap only once. How many ways can he reach the top?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on counting stair-climbing routes (ordered sums of 1s, 2s and 3s) with a limited move, solved by splitting into cases and by counting all routes and subtracting the ones that break the rule. (Level 5 of 5)
  Vantee solves it two ways, explains every wrong choice, and gives you an 8-step version to try.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `Dev climbs 7 steps. Each move, he goes up 1, 2 or 3 steps, and he makes at most one 3-step move. In how many ways can he reach the top? Comment your answer before you watch the solution!`
- `created`: 2026-11-19, `question_id`: `amc_practice_amc8_counting_template:c1-823`, `posts`: [].

## TTS watch-outs
- Chip lists ("two, one, one, then one, two, one, then one, one, two") may merge or drop a "one". If `--check` flags it, reword
  to "two first, two in the middle, or two last" (keeps the meaning) and report it.
- "three, three, one" may become "three thirty-one"; if flagged: "like a leap, a leap, then a hop".
- "Dev's" / "Dev" may blur to "Dave" / "death"; keep it mid-line; if flagged, say "Dev, our climber," or reword around it.
