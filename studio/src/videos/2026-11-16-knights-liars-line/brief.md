# Builder brief: 2026-11-16-knights-liars-line

Contract: `narration.json` + `verify.py` (re-run `python3 verify.py` after any reword). Don't change any maths or meaning.
Question: bank `amc_practice_amc8_mock_test_template:c2-788` (no figure in the bank; we draw our own). AMC 8-style, Level 5.
Hook pattern = surprise ("one person can't possibly be a liar" — true: person 11's sentence is always true).
58 lines (~6:40). Copy layout from `2026-11-15-marbles-red-ahead` (newest) and `2026-10-29-dot-grid-squares`.

## The figure: THE LINE (reuse everywhere)
A row of 11 simple person tokens (rounded pill/circle heads on a body, or just round badges) across the stage,
numbered 1–11 below each (≥ 48 px). Suggested: x centres 150 + 160·(k−1) → 150…1750, y ≈ 420, token ~110 px.
Each token can show a small speech tag above it: `≤ k` (e.g. "≤ 5", meaning "at most 5 knights"). Show the full
sentence once in a big speech bubble: “At most k of us eleven are knights.”
States (colour + icon, colour-blind safe):
- neutral grey with "?" (default, Thumb, question card, pause cards)
- KNIGHT = success green `#21c45d` + shield icon or "K" badge, speech tag gets ✓ (true sentence)
- LIAR = secondary purple `#7b61ff` + "L" badge, speech tag gets ✗ (false sentence)
  (do NOT use trap red `#ef4343` for liars — red means "trap" in our language)
- "true sentence" highlight = green underline/glow on the speech tag; "false" = grey strike.
A live counter box top-right: "Guess: K knights" and "True sentences: N" (two numbers side by side, with "=" or "≠").

## THE ANSWER LEAK
- No "5 liars", no green/purple split showing 6|5, no highlighted choice B before sol1-answer L1.
- In sol1-guesses the 6-knight split appears on L7 (that's the solution building; fine). Choice B lights only on sol1-answer L1.
- Thumb, intro, question, asked, try1: all tokens grey "?" except person 11 may be marked in asked L2–L3 (green knight) —
  that is the hook, not the answer.
- Variant: no 7 liars / split 7|7 before variant-sol L1 (guess 7 shown as a guess on L1 is fine; "7 liars" only on L5).

## Scenes (key visuals per line; every number said must be on screen on that line)
- **intro** (frame 0, ONE line, 13 words): the line of 11 grey "?" tokens, numbered 1–11. On "can't possibly be a liar"
  a soft spotlight sweeps along the line and stops on NO particular person (don't point at 11 yet — let the kid wonder).
  Optional big text "1 of them can't be a liar." Screen numbers: 11, 1.
- **question** (full card by ~8 s): the line shrinks to the top; prompt card:
  "Eleven people stand in a line, numbered 1 to 11. Each is either a knight, who always tells the truth, or a liar,
  who always lies. For each k, person k says, “At most k of us eleven are knights.” How many liars are there?"
  Choices: A 4  B 5  C 6  D 7  E 11 (all neutral; highlight each as read on L5).
  L3: tiny legend: knight = always true, liar = always false. L4: speech tags "≤1 … ≤11" pop on the tokens left→right.
  L6 "Hi, I'm Vantee." nothing new.
- **asked**: L1 zoom on persons 1 and 2 bubbles: "at most 1 knight", "at most 2 knights", then "… up to 11".
  L2 person 11's bubble "at most 11 knights" + note "only 11 people → always true ✓". L3 person 11 turns green (KNIGHT);
  goal chip: "Find: number of LIARS".
- **try1** (pause, hold 5, `<Countdown seconds={5}>`): question + all-grey line visible.
- **sol1**: L1 title "Guess and check". L2 counter box appears "Guess: ? knights · True sentences: ?".
  L3 rule card: "knights ↔ true sentences, so  # true sentences = # knights guessed".
- **sol1-guesses** (all tokens reset to grey at L1):
  L1 Guess = 5 ("about half" of 11). Rule row: "at most k is true when k ≥ 5". Screen: 5.
  L2 tags on persons 5–11 glow green ✓, persons 1–4 grey ✗; count them 1…7 one by one → "True sentences: 7". Screen: 5, 11, 7.
  L3 counter "7 ≠ 5" with ✗. Screen: 7, 5.
  L4 note "too few knights → too many true"; Guess = 7. L5 persons 7–11 ✓ → "True: 5". Screen: 7, 11, 5.
  L6 "5 ≠ 7 ✗ (too few)"; Guess = 6 (an arrow between 5 and 7). L7 persons 6–11 ✓, count 6 → "6 = 6 ✓"; NOW tokens 6–11
  turn green KNIGHT and 1–5 purple LIAR. Screen: 6, 11, 6.
  L8 zoom on person 5: "at most 5 knights" vs "there are 6" → ✗ lie. Screen: 5, 6.
  L9 a small table/bar strip of guesses 0…11 vs true count (0→11, 1→11, 2→10, 3→9, 4→8, 5→7, 6→6, 7→5, 8→4, 9→3, 10→2, 11→1),
  left of 6 marked "too many", right "too few", 6 circled. (K = 0 gives 11 — all 11 sentences true. Show it as 11, not 12.)
- **sol1-answer**: "11 − 6 = 5 liars" row; chime at END of line; choice B lights green.
- **sol1-shortcut**: L1 bracket over persons K…11 with "K knights". L2 rows: `11 - K + 1 = 12 - K` (label "both ends count"),
  then `12 - K = K` → `K = 6`. Screen: 11, 1, 12, 6.
- **sol2**: L2 two bubbles "≤ 4 knights ✓" → "≤ 5 knights ✓" (an arrow: if the left is true, so is the right).
  L3 the line splits: a divider; label "liars in front | knights at the back" (no position for the divider yet — draw it
  as a sliding "?" divider, NOT at 5|6; park it somewhere neutral like between 3 and 4 with a "?" or fade it). L4 suppose person 1
  knight → all 11 green (dashed/"what if" style) vs bubble "≤ 1" → ✗ contradiction. L5 person 1 purple LIAR, person 11 green
  KNIGHT, the rest grey. Screen: 4, 5, 1, 11.
- **sol2-algebra** (equation rows on a right panel, the line on top with a divider after person L):
  L1 brace "persons 1 … L = liars", "11 − L knights". L2 person L's bubble "≤ L knights" ✗ (lie). L3 row `11 - L > L`.
  L4 rows `11 > 2L` → `L \le 5`. L5 person L+1 bubble "≤ L+1" ✓, row `11 - L \le L + 1`. L6 rows `10 \le 2L` → `L \ge 5`.
  L7 `L \le 5` and `L \ge 5` → `L = 5`; divider snaps to between 5 and 6; tokens 1–5 purple, 6–11 green; "5 liars". chime at end.
  L8 note "long lines, e.g. 100 people". Screen: 100.
- **traps** (trap cards, `#ef4343` ✗):
  L1 card C: "6 = knights, not liars". L2 card D: "stopped at guess 5 → 7 true sentences" (show 7 ≠ 5). Screen: 7, 5.
  L3 card A: "11 − 7 = 4" (11 people − 7 'knights' from the failed guess). L4 card E: "all 11 liars?".
  L5 all tokens purple → every bubble "≤ k" lights ✓ (true, since 0 knights) → contradiction ✗ "liars can't tell the truth".
  Screen: 0 (zero knights), 11.
  L6 habit chip: "A guess is an answer only when the check matches."
- **variant**: new line of 14 grey tokens (narrower spacing, ~120 px), numbers 1–14. Prompt card: "14 people in a line,
  numbered 1 to 14. Each is a knight or a liar. Person k says, “Fewer than k of us fourteen are knights.” How many liars?"
  Highlight "Fewer than" (the twist) in secondary purple.
- **try2** (pause, hold 5, `<Countdown seconds={5}>`): variant card visible.
- **variant-sol**: L1 Guess = 7 ("half of 14"). L2 rule "fewer than k is true when k > 7"; persons 8–14 ✓. L3 `14 - 7 = 7`
  true, "7 = 7 ✓". L4 mini table: guess 6 → 8 true (too many), guess 8 → 6 true (too few). L5 `14 - 7 = 7 liars`;
  1–7 purple, 8–14 green; chime at end. L6 zoom on person 7: "fewer than 7" with exactly 7 knights → ✗ lie.
- **recap**: L1 card "Guess the knights → count the true sentences". L2 "right only when they match". L3
  `<SignOff start={at(scene, 2, 0.1)} text="See you at the next puzzle!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Who's lying?"** (alt: "1 can't be a liar"). Figure: the line of 11 grey "?" tokens
with speech tags "≤1 … ≤11" (big; maybe show 1–11 on two rows if needed to keep tokens large). No colouring of anyone,
no answer, no choices.

## meta.json text
- title: `AMC 8 Practice: Knights and Liars Logic Puzzle — Who's Lying?` (61 chars)
- description:
```
AMC 8 practice problem on a knights and liars logic puzzle, solved by guess and check and by splitting the line. (Level 5 of 5)
Eleven people stand in a line. Each one always tells the truth or always lies, and person k says "at most k of us are knights."
We guess, check, and find the only count that works, then crack it a second way with a little algebra.
Plus the traps, and a 14-person variant to try yourself.

<chapter lines from tts.py>
```
- pinned_comment: `Eleven people in a line, numbered 1 to 11. Each is a knight (always truthful) or a liar (always lies). Person k says, "At most k of us eleven are knights." How many liars are there? Comment your answer before you watch the solution!`
- `created`: "2026-11-16", `question_id`: "amc_practice_amc8_mock_test_template:c2-788", `posts`: [].
