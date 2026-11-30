# Build brief: 2026-11-29-seven-votes-clear-winner

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-612` (difficulty 5). Answer **33** (choice B,
index 1). Variant (nine votes, same three leaders) answer **51**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with a `captions` map for lines where a lone "one"/"zero" must be a digit.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

**No figure in the bank.** Counting video: the visuals are three leader cards with vote-token stacks, a table built line
by line and equation rows. Nothing is a length or area, so there is no to-scale concern; just never let a token stack
show a tie or a count that hints the answer before the pause (rules below).

Bank prompt (verbatim on the question card): "Seven students each vote for one of \(3\) class leaders. The result shows
only how many votes each leader got. In how many possible results does one leader get more votes than each of the other
two?"
Choices (in this order, lettered A–E): 30, 33, 34, 35, 36.

Hook pattern: **real-world setup** ("A class election with seven votes. How many results give one leader a clear win?"). No size
claim, no method named, no choice ruled out. (The 3 newest explainers used guess-first, trap-first and a question hook.)

## Names
The narration names the leaders **Maya, Sam, Theo** (not A/B/C, so nothing collides with the choice letters). Colors:
Maya `#0cc281` (teal), Sam `#7b61ff` (purple), Theo amber `#f59e0b`. Every result is shown as three colored count chips
in this fixed order, e.g. `Maya 4 · Sam 2 · Theo 1`, or as a compact triple `(4, 2, 1)` under three colored column heads.

## Global rules
- The full question card AND the five-choice row must be on screen by ~8 s (question L1, "Hi, I'm Vantee.", at the
  latest; the choices may highlight one by one on question L5 but the row is visible from L1).
- Never show 33, a ✓ on the 33 chip, "36 − 3", "3, 3, 1" or any tie before sol1-ties. 36 first appears in sol1-all L5
  (the row `8 + 7 + … + 1`'s total). 33 first appears on sol1-ties L7 (its own line: L6 shows `36 − 3 =` with an empty
  slot, L7 fills `33`).
- Pre-pause scenes (intro, question, asked, try1): token stacks must NOT show a tie (no 3·3·1, no 2·2·3) and no
  numbers other than those spoken. The only sample results allowed there are the two on asked L2: (4, 2, 1) and (1, 2, 4).
- Never show the variant's 55, its ties (4, 4, 1 / 3, 3, 3) or 51 before variant-answer. variant and try2 cards show only
  the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use "+", "−", "×", "=". No binomial
  coefficient on screen (it isn't spoken).
- Answer reveals (sol1-ties L7, variant-answer L5): strong motion beat + chime at the END of the line.
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`.

## Shared visual: the ballot strip
Three leader cards in a row (x centers 560 / 960 / 1360, y ≈ 520, 280×360 px each): name on top in the leader's color,
a stack of round vote tokens (52 px) growing upward, and the count as a big number under the stack. Reuse it small
(scale ~0.5, top-left, y ≈ 140) in the solution scenes as "the result we're looking at".

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the three leader cards (names not yet shown: plain "Leader" cards with a ? on each) and seven grey vote tokens
in a row above them, gently bobbing. On "clear win" a small crown icon hovers over the cards with a "?" (it does not
land on any card). Numbers: 7. No stacks, no counts.

### question, 5 lines
L1 ("Hi, I'm Vantee."): cards shrink to the top band (y ≈ 160, scale 0.55); the full prompt card and the choice row
(A 30 · B 33 · C 34 · D 35 · E 36) appear under them. Must be up by ~8 s.
- L2: highlight "Seven students each vote for one of 3 class leaders". Numbers: 7, 3.
- L3: highlight "only how many votes each leader got".
- L4: highlight "more votes than each of the other two". Numbers: 2.
- L5: each choice chip pulses as it is read: 30, 33, 34, 35, 36.

### asked, 3 lines
Right panel "What we know".
- L1: the three cards get names Maya / Sam / Theo (colored). Row: `Maya + Sam + Theo = 7`. Numbers: 3, 7.
- L2: two result rows side by side: `Maya 4 · Sam 2 · Theo 1` and `Maya 1 · Sam 2 · Theo 4`, with a "≠" between them
  and the token stacks briefly showing the first one (4/2/1, a clear winner, no tie). Numbers: 4, 2, 1.
- L3: row "Goal: one leader with MORE than both others"; a small grey note "sharing the top doesn't count" (text only,
  no example tally). No new numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-all (chapter "Solution 1: count all, cross out ties"), 5 lines
- L1: a two-step plan strip: "① count every result" → "② cross out no clear winner". Numbers: none new ("one" = step).
- L2: a table: column "Maya" (0 to 7) and column "results". Row Maya = 0 lights; beside it Sam's options 0…7 as eight
  little chips. Numbers: 0, 7.
- L3: under Sam's chips, a "Theo = the rest" row; the Maya = 0 row gets its count "8". Then a Maya = 1 row appears
  with Sam's chips one fewer (show no count on it yet: its 7 is said on L4). Numbers: 8.
- L4: fill the results column top to bottom: 8, 7, 6, 5, 4, 3, 2, 1 for Maya = 0 … 7. Numbers: 8…1, 0, 7.
- L5: row `8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 = 36` and a badge "36 results". Numbers: 8…1, 36.

### sol1-ties, 7 lines
- L1: header "No clear winner = top spot shared". No numbers.
- L2: text row "7 votes → 3 equal parts? ✗" (red ✗). No stacks and no 2 or 6 on screen (not spoken).
  Numbers: 3, 7.
- L3: stacks 2 / 2 / 3: row `2 + 2 = 4`, third gets `3`; the third card gets a green crown "wins!". Numbers: 2, 4, 3.
- L4: row `4 + 4 = 8` red "too many"; then stacks 3 / 3 / 1 with a red "tie on top" tag: row `3 + 3 = 6`, third
  gets `1` → pattern pill `3, 3, 1`. Numbers: 4, 8, 3, 6, 1.
- L5: three result rows, the single vote moving between leaders: `Maya 1 · Sam 3 · Theo 3`, `Maya 3 · Sam 1 · Theo 3`,
  `Maya 3 · Sam 3 · Theo 1`, each struck red as it lands; counter "3 results". Numbers: 3 (and 1, 3 already shown).
- L6: row `36 − 3 =` with an empty slot. Numbers: 36, 3.
- L7: the slot fills `33` big and green, the 33 chip (B) in the choice row turns green with a ✓. Chime at line end.

### sol2 (chapter "Solution 2: count the winners"), 9 lines
Maya's card gets a crown. A table with columns "Maya's votes" / "Sam, Theo split" / "ways", built one row per line.
- L1: header + empty table. No numbers.
- L2: row 7 → (0, 0) → 1; row 6 → (1, 0), (0, 1) → 2. Numbers: 7, 0, 1, 6, 2.
- L3: row 5 → (0, 2), (1, 1), (2, 0) → 3. Numbers: 5, 2, 0, 1, 3.
- L4: row 4 → (0, 3), (1, 2), (2, 1), (3, 0) → 4, with "each < 4". Show the four splits small; say-only numbers are 4 and
  3, so the split chips fade in quietly (they use digits 0–3, all already on screen). Numbers: 4, 3.
- L5: row 3 → (2, 2) → 1; greyed (3, 1) and (1, 3) struck ("3 isn't less than 3"). Numbers: 3, 4, 2, 1.
- L6: row 2 → red "can't win": `2 + 2 + 2 = 6`, "only 6". Numbers: 2, 6.
- L7: `1 + 2 + 3 + 4 + 1 = 11` under the ways column. Numbers: 1, 2, 3, 4, 11.
- L8: three mini tables "Maya 11", "Sam 11", "Theo 11" (no overlap: separate boxes), row `11 × 3 = 33` in green.
  Numbers: 11, 3, 33.
- L9: "When to use it" pill: "the winner has only a few possible totals". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its letter and value (E 36, D 35, C 34, A 30). Voiced card full opacity,
others dimmed. Each trap's product/difference row gets struck once its flaw is shown.
- L1 (E 36): row `36` "all results" + the three struck 3·3·1 rows faintly inside it. Numbers: 36, 3.
- L2 (D 35): row `36 − 1 = 35` (3, 3, 1 counted once), then the three orders reappear. Numbers: 35, 3, 3, 1.
- L3 (C 34): row `36 − 2 = 34`: two orders struck, the third (Maya 3 · Sam 3 · Theo 1) flashes "missed!". Numbers: 34, 2, 3.
  (The "2" here is "two of those three orders".)
- L4 (A 30): note "winner needs more than half: 4 or more?". Numbers: 30, 4.
- L5: Solution-2 table rows 7/6/5/4 only (ways 1, 2, 3, 4), `1 + 2 + 3 + 4 = 10`, `10 × 3 = 30`. Numbers: 1, 2, 3, 4,
  10, 30.
- L6: the missing row 3 → (2, 2) slides in green with stacks 3 / 2 / 2 and a crown: "3 beats 2!"; strike `10 × 3 = 30`.
  Numbers: 3, 2.

### variant (chapter "Your turn: nine votes"), 2 lines
The three leader cards (Maya / Sam / Theo) with nine grey tokens above them. Card: "9 students vote for the same 3
leaders. In how many results does one leader get more votes than each of the other two?" Numbers: 9, 3 (L1), 2 (L2).
No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Nine votes: the answer"), 5 lines
- L1: results column `10, 9, 8, …, 1` for Maya = 0 … 9, then `10 + 9 + … + 1 = 55`. Numbers: 10, 9, 8, 1, 0, 55.
- L2: `4 + 4 = 8`, third gets 1 → pill `4, 4, 1` "× 3 orders". Numbers: 4, 8, 1, 3.
- L3: `5 + 5 = 10` red "too many"; then stacks 3 / 3 / 3 with a red "3-way tie" tag: pill `3, 3, 3` "1 result".
  Numbers: 5, 10, 3, 1.
- L4: row `55 − 3 − 1 =` with an empty slot. Numbers: 55, 3, 1.
- L5: slot fills `51`, green badge "51 results" (chime at line end).

### recap (chapter "Recap"), 3 lines
- L1: card "Messy good cases? Count everything, then cross out the bad ones." No numbers.
- L2: card "A pattern like 3, 3, 1 can show up in several orders" with the three order rows mini. Numbers: 3, 1.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep on counting!" />`. Spoken sign-off: "May your favorite leader win,
  and keep on counting!"

## Title + thumb (5 pairs)
1. `7 Votes, 3 Leaders: How Many Clear Wins? | AMC 8 Counting` (57) — thumb **"Who's on Top?"** ← picked
2. `Seven Votes, Three Leaders: Who Wins Outright? | AMC 8 Counting` (63, too long) — thumb "One Clear Winner?"
3. `7 Votes, 3 Leaders, 1 Winner: How Many Ways? | AMC 8 Counting` (61, too long) — thumb "No Ties Allowed?" (hints method)
4. `Class Election, 7 Votes: How Many Clear Wins? | AMC 8 Counting` (62, too long) — thumb "Who's on Top?"
5. `One Clear Winner, Seven Votes: How Many Results? | AMC 8 Counting` (65, too long) — thumb "Count the Ballots"
Pick 1: the only pair under 60 that keeps both problem numbers up front; "Who's on Top?" shares no word with the title.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Who's on Top?"**. Figure: the three leader cards big with seven grey tokens
hovering above them (not yet in stacks) and a crown with "?" over the middle. Never 33, no tie stacks, no choice row.
