# 2026-12-24-nine-cards-by-three (amc_practice_amc8_mock_test_template:c2-368)
**Answer:** 5/14, choice B (index 1). **Variant** (ten cards, 1 to 10): 7/20.
**Parent:** 2026-11-19-cards-sum-multiple-3 (TWIN: same problem, other choices, so the answer letter is B, not D)

**Prompt (verbatim):** Three different cards are drawn at random from nine cards numbered \(1\) to \(9\). What is the probability that the sum of the three numbers is a multiple of \(3\)?
**Choices:** A \(\frac{1}{3}\), B \(\frac{5}{14}\), C \(\frac{3}{8}\), D \(\frac{2}{5}\), E \(\frac{1}{2}\)

There is no box in this prompt: remove "in a box" and "without replacement" from QTEXT, VTEXT and the pause cards; use the verbatim prompt.
CHOICE_TEX = 1/3, 5/14, 3/8, 2/5, 1/2; glow index 1. Off-scale rule: N/A (no measurable figure).
Colours from sol1-groups:1 on: remainder 0 green, remainder 1 violet, remainder 2 amber. Before that all cards are neutral white.

## Scenes (scene:line, lines from 0)
- intro:0 parent Intro (nine cards, three face-down backs lifted): chip "sum = ?" on "one sum", "÷ 3 ?" on "a multiple". Drop "your guess".
- question: parent Question; :0 the nine cards; :1 cards 2, 4, 9 lift out, "3 different cards"; :2 question sentence, choices; :3 name line.
- asked, try1: parent, unchanged except the prompt text and choices. Cues for asked:0 stay the same.
- sol1-total, sol1-groups: parent, unchanged (every line is word for word).
- sol1-count: parent Sol1Count; :0 3 sets; :1 3 × 3 × 3 = 27; :2 27 + 3 = 30, 30/84, ÷ 6 top and bottom; :3 REVEAL 5/14, badge B, chime.
  (The parent's "The answer is…" line is gone: the reveal cue is now line 3.)
- sol2: parent Sol2, visuals unchanged; only line 7 is reworded ("going card by card") (tree with first card 4; 2/8 × 1/7 = 2/56, 6/8 × 3/7 = 18/56, 20/56 = 5/14).
- traps (parent card layout, all new content):
  :0 A 1/3: three equal bars "remainder of the sum: 0, 1, 2", each marked 1/3. :1 1/3 × 84 = 28, "we found 30", 28 ≠ 30 (parent row).
  :2 C 3/8: the lower tree branch from sol2 (4, then 5, then 3 / 6 / 9) with the last label written 3/8.
  :3 two drawn cards crossed off the nine, "7 left", 3/8 corrected to 3/7; the other branch (2/8) lights: "one of two paths".
  :4 D 2/5: all ten remainder patterns as coloured chips: 000, 001, 002, 011, 012, 022, 111, 112, 122, 222; ticks on 000, 012, 111, 222; 4/10 = 2/5.
  :5 under 000 "1 set", under 012 "27 sets" (tall bar against tiny bar).
  :6 E 1/2: "works" and "doesn't" as two equal halves; :7 the bar redrawn as 30 against 54.
- variant: parent Variant; :0 ten cards 1 to 10, neutral; :1 question. try2:0 pause, with the ten cards.
- variant-answer: parent VA, unchanged; :0 120; :1 10 joins the violet group; :2 3 × 4 × 3 = 36; :3 1, 1, 4 sets;
  :4 36 + 1 + 1 + 4 = 42, 42/120, ÷ 6; :5 "chance = ?"; :6 REVEAL 7/20, chime.
- recap: parent, unchanged; sign-off text "Happy counting!".

## Traps
- A 1/3: treats the sum's three possible remainders as equally likely (that would be 28 sets of 84, not 30).
- C 3/8: uses 3 good last cards out of 8, but only 7 cards are left by then, and it covers only one path.
- D 2/5: counts remainder patterns (4 of 10) as if all were equally likely.
- E 1/2: "it works or it doesn't" as fifty-fifty; really 30 sets against 54.

## Not on screen early
- Group colours and remainders before sol1-groups:1; 30 or 30/84 before sol1-count:2; 5/14 (outside the choice row) and B before sol1-count:3.
- 42 before variant-answer:4; 7/20 before variant-answer:6.

## Thumb
Hook "Lucky Sum?"; chip "AMC 8 Practice"; the nine neutral cards with three lifted backs "? + ? + ?" and a "÷ 3 ?" chip. No colours by remainder, no fraction.
