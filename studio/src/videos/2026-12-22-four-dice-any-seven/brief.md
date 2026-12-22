# Builder brief: 2026-12-22-four-dice-any-seven

Question `amc_practice_amc10_counting_template:c5-082` (AMC 10, level 5): four fair six-sided dice are rolled. What is the
probability that some two of the dice show numbers that add up to 7?
Choices A 77/216, B 1/2, C 139/216, D 2/3, E 3/4. Answer **139/216 (C)**. `verify.py` asserts every number below
(brute force 834 winning / 462 safe of 1296; cases 6 + 168 + 288; teams 8 × 81 = 648 − 168 − 18 = 462; traps; variant 5/12).
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: real-world setup (game night, you win if any two dice add to 7). Sign-off: "Keep that pencil moving!"
(`<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`).
Title: "Roll 4 Dice: Will Two Add to 7? | AMC 10 Probability". Thumb hook: **"Think It's 1/2?"** (1/2 in red).
Title pairs considered: "Roll 4 Dice: Will Two Add to 7?" / "Think It's 1/2?" (chosen); "Think It's 1/2? Four Dice and a 7" / "Any Pair = 7?";
"Any Two of 4 Dice Sum to 7?" / "Win or Lose?"; "4 Dice, One Lucky Pair: Odds?" / "Lucky 7?"; "Four Dice, Any Pair Makes 7?" / "Good Odds?".
Chosen beats the runner-up ("Think It's 1/2? Four Dice and a 7") because the trap lives on the thumb, so the title can carry the
plain question with the search words (roll, dice, add to 7) and the two don't repeat each other.
57 narration lines; `caption_digits: true` + a `captions` map for the math lines are already in narration.json.
Duplicate check: other dice videos (`2026-11-30-four-dice-equal-pairs`, `2026-12-14-dice-sum-duel`, `2026-12-15-seven-vs-six-and-eight`)
ask different questions; none uses the partner-pairs complement.

## Figure conventions (use everywhere)
- **Dice**: white rounded squares (~130 px, 4 px `#333` border, radius 22) with PIPS (standard layout), no digits on the faces.
  When a number must be read at a glance, a small digit tag (≥ 48 px) may sit under a die. Four dice in a row, gap 40 px.
- **Partner pairs** (one colour per pair, used for die borders/tints, pair chips and team chips everywhere):
  {1, 6} green `#0cc281`, {2, 5} purple `#7b61ff`, {3, 4} amber `#f59e0b`. Red `#ef4343` only for a 7-pair / traps.
- **Pair chips**: three chips "1 + 6", "2 + 5", "3 + 4" each with "= 7" (as `Tex`, ≥ 48 px), stacked on the right panel
  (x ≈ 1300–1800). Keep them on screen from sol1-flip line 2 through sol1-cases (shrunk to a strip at top right).
- **Safe roll** = green check badge; **winning roll** = red arc connecting the two dice that add to 7, with "7" on the arc.
- Stage stays above y ≈ 860 (captions below). Longest Tex rows end before x ≈ 1880.

## Global rules
- Never show 139/216, 834, or 462 before `sol1-total` line 0 (462) / line 1 (834) / line 3 (139/216).
- The choice row on the question card must not highlight any choice before `sol1-total` line 3.
- 648 first appears at `sol2` line 2; never show "= 1/2" next to 648 before `traps` line 2.
- Example rolls must be TRUE examples: a "safe" die row must contain no partner pair; a "win" row must contain one.

## Scenes
**intro** (chapter "The question"): frame 0: a game-night table (simple felt rectangle, green-grey) with four dice just
landed, showing 6, 2, 4, 1 (a winning roll: 6 + 1 = 7). Line 0: red arc between the 6 and the 1, "7" on it, small "WIN!" tag.
Line 1: a big "?" over the table; "good odds or bad?" feel; no numbers.

**question**: by ~8 s the question card: "Four fair six-sided dice are rolled. What is the probability that some two of the
dice show numbers that add up to 7?" + the four dice. Lines 3–4: choice row A 77/216, B 1/2, C 139/216, D 2/3, E 3/4
(`\dfrac`, ≥ 48 px digits), each choice fading in as it is read. Line 2 ("Hi, I'm Vantee.") no new visual.

**asked**: line 0: four dice labelled die 1–4; draw the 6 connecting lines between all pairs (thin grey), Mark "any pair";
then on example roll 3, 5, 2, 3 the 5–2 line turns red with "7" (one pair is enough → "win"). Line 1: "6⁴ = 1296 rolls",
each die tagged "6 ways" → "6 × 6 × 6 × 6 = 1296".

**try1**: pause card `<Countdown seconds={5}>`, question card + choices still visible.

**sol1-flip** (chapter "Solution 1: Count the Safe Rolls"): line 0: three small example winning rolls fanning out
(one pair: 1, 6, 2, 2; two pairs: 1, 6, 2, 5; three pairs: 1, 6, 3, 4) each with red arcs → "too many shapes". Line 1: a flip
card "WIN" → "SAFE" (the one motion beat of this scene); text "Winning = 1296 − Safe". Line 2: the three pair chips appear in
their colours, one per spoken pair. Line 3: safe example 2, 2, 6, 3 with green check (2 purple, 6 green, 3 amber:
no partners); a bad example 2, 5, 1, 1 with a red arc 2–5. Line 4: rule box "at most ONE number from each pair".

**sol1-cases**: a three-column case table: "1 number" | "2 numbers" | "3 numbers", plus a crossed-out "4 numbers" tab.
- line 0: column headers appear. Line 1: "4 numbers" tab: four dice 1, 2, 3, 4 → red arc 3–4, column crossed out; small note
  "3 pairs → 4 numbers need 2 from one pair".
- line 2 (case 1): dice 3, 3, 3, 3; then "6 rolls" (six mini rows 1111 … 6666 as tiny pip dice or digits) → "6".
- line 3 (case 2): the three pair chips; pick two of them highlighted, list "{1,6}&{2,5}, {1,6}&{3,4}, {2,5}&{3,4}" → "3 ways".
- line 4: from the picked pairs choose one number each: "2 × 2", then "3 × 4 = 12 choices"; example number set {3, 1}.
- line 5: four dice slots each with "3 or 1" → "2⁴ = 16"; two greyed rows "3 3 3 3" and "1 1 1 1" struck out → "16 − 2 = 14".
- line 6: "12 × 14 = 168" in the case-2 column.
- line 7 (case 3): one chip from each pair → team {1, 2, 3} (each number in its pair colour); "2 × 2 × 2 = 8".
- line 8: four empty die slots, numbers 1, 2, 3; one number doubles: three tiles "1 twice / 2 twice / 3 twice" → "3".
- line 9: example 3 twice: slots 2 and 4 light up as the 3s (C(4,2) shown as "6 ways to pick 2 dice", optionally the 6 slot pairs
  as tiny 4-dot strips); remaining 2 slots get 1, 2 or 2, 1 → "2 ways". Example final roll: 1, 3, 2, 3.
- line 10: "3 × 6 × 2 = 36", "8 × 36 = 288" in the case-3 column.
End of scene: columns read 6 | 168 | 288.

**sol1-total**: line 0: "6 + 168 + 288 = 462" (Safe). Line 1: "1296 − 462 = 834" (Win). Line 2: "834/1296" with "÷ 6" arrows
on top and bottom. Line 3: "= 139/216" green answer badge, choice C highlights green in a small choice row, chime at END of line.

**sol2** (chapter "Solution 2: Fix the Overcount"): line 0: a "team" = three slots, one per pair colour; pick-one-from-each
animation. Line 1: all 8 teams as a 2 × 4 grid of chips ({1,2,3}, {1,2,4}, {1,5,3}, {1,5,4}, {6,2,3}, {6,2,4}, {6,5,3}, {6,5,4});
highlight {1,2,3} and {6,2,4} as spoken. Line 2: under each team "81" ("3⁴ = 81"), then "8 × 81 = 648". Line 3: roll 3, 3, 3, 3:
the 4 teams containing 3 ({1,2,3}, {1,5,3}, {6,2,3}, {6,5,3}) light up, tally "counted 4 times". Line 4: roll 3, 3, 1, 1:
teams {1,2,3} and {1,5,3} light up, "counted 2 times". Line 5: roll 1, 2, 3, 3 → only {1,2,3}: "counted once ✓".
Keep a small tally table: "1-number: ×4 | 2-number: ×2 | 3-number: ×1".

**sol2-fix**: line 0: "648 − 168 − 3 × 6" (168 = extra copy of each two-number roll; 3 × 6 = 18 = 3 extra copies of each of
the 6 one-number rolls). Line 1: "648 − 168 − 18 = 462", green "same as Solution 1" check (small chime). Line 2: tip card
"safe outcomes = a few overlapping groups → count groups, fix overlaps".

**traps** (chapter "Common traps"): red trap cards, each with its sum:
- A (lines 0–1): "77/216 = 462/1296 = P(safe)" with a "forgot 1 − …" tag; show "1 − 77/216 = 139/216" small.
- B (line 2): "8 × 81 = 648, 648/1296 = 1/2 (overcount not fixed)".
- D (lines 3–5): line 3: four dice with their 6 connecting lines, "6 pairs", each "1/6". Line 4: "1 − (5/6)⁶ ≈ 0.665 ≈ 2/3".
  Line 5: two pairs sharing a die (e.g. die1–die2 and die1–die3) highlighted with the shared die circled: "share die 1".
- E (line 6): "3/4 → only 1296 − 972 = 324 safe rolls, but safe = 462" (324 < 462 red).

**variant** (chapter "Your turn: a variant"): three dice on the table; question text "3 fair dice. P(some two add to 7)?".
**try2**: pause card `<Countdown seconds={5}>`, variant visible.
**variant-answer**: line 0: "6³ = 216". Line 1: mini case table: "1 number: 6", "2 numbers: 12 × (2³ − 2) = 12 × 6 = 72".
Line 2: "3 numbers: 8 × 6 = 48" (6 = 3 × 2 × 1 orders). Line 3: "6 + 72 + 48 = 126", "216 − 126 = 90". Line 4:
"90/216 = 5/12" green badge, chime at end.

**recap** (chapter "Recap"): line 0: card "many ways to win → count the ways to lose". Line 1: "sort by which numbers appear
→ no double counting" with the 6 | 168 | 288 mini table. Line 2: SignOff "Keep that pencil moving!".

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice"; hook "Think It's **1/2**?" (1/2 in error red `#ef4343`), 96 px; figure: four big pip dice (right half)
showing 2, 6, 4, 1 with a red arc "7" between the 6 and the 1 and a big "?" — no answer, no 139/216, no choices, no captions.
(Hook shares no word with the title.)
