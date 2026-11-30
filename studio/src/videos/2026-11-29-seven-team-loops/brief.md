# Build brief: 2026-11-29-seven-team-loops

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-353` (difficulty 5). Answer **14** (third
choice, index 2). Variant (9 teams, every team wins exactly 4) answer **30**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (one caption override: sol2 L1 "numbered 1 to 7"). Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No lengths, no areas: nothing is drawn to scale, so there is no off-scale concern.** The bank has no SVG.

Bank prompt (verbatim on the question card): "Seven teams each play every other team once, with no ties. Every team wins
exactly \(3\) games. A group of \(3\) teams is called a loop if each of the three beat exactly one of the other two. How
many loops are there?"
Choices (in this order, lettered A–E as usual): 7, 12, 14, 21, 35.

Hook pattern: **claim / real-world setup** (rock, paper, scissors), then the question. No size claim, no choice ruled out,
no method named. (Not trap-first: the bank's trap 35 is fine, but this batch is heavy on guess-first and number openers.)

## Shared visual: the league circle
Seven team badges (circles ~90 px, white fill, dark ring, jersey number 1–7 in Nunito 800 ≥ 48 px) on a circle, center
(960, 470), radius 280, team 1 at the top, numbered **clockwise**:
1 (960,190) · 2 (1179,295) · 3 (1233,532) · 4 (1081,722) · 5 (839,722) · 6 (687,532) · 7 (741,295).
"A beats B" = an arrow from A to B (arrowhead at B, stopping at B's ring). Scale/translate the whole group as a unit when
it moves (e.g. scale 0.7 at center (480, 470) when the question card is on the right).
The league used in sol2 (and in the intro's example) is: team i beats the next three clockwise (i+1, i+2, i+3 mod 7).
The intro loop 1→3→5→1 is a real loop of that league (verify.py checks it).

## Global rules
- **Pre-pause (intro, question, asked, try1): never show the full set of 21 arrows**, no "beats the next three" rule,
  no jumps/shapes, no 35 / 21 / 14 / "boss". Only the 7 badges, faint undirected game lines at most, and the ONE example
  loop 1→3→5→1 in rock-paper-scissors style.
- The question card AND the five choice chips (A 7, B 12, C 14, D 21, E 35) must be on screen by ~8 s (from question L1,
  "Hi, I'm Vantee."), even though the voice reads the choices later in question L5.
- Never show 35 before sol1-total L3; 21 (as a non-loop count) before sol1-count L3; 14 or a ✓ on the 14 chip before
  sol1-count L5.
- Never show the variant's 84, 54, 6 groups or 30 before variant-answer (the variant / try2 cards show only the question,
  no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Never tween through invalid states: when walking a loop, step badge to badge.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Write "×", "−", "=", "÷"; no `\binom`, no "C(7,3)".
- Answer reveals (sol1-count L5, variant-answer L4): the number is on its OWN line; chime at the end of that line.
- Trap cards use error red `#ef4343`; correct count success `#21c45d`. Boss highlight: amber (#f5a524) crown/ring.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the league circle (7 badges, no arrows) center stage. Beside it (right, x ≈ 1500) three icons ✊ ✋ ✌ in a small
triangle with arrows rock→scissors→paper→rock appearing word by word ("Rock beats scissors…"). On "How many loops like
that?": the three arrows 1→3, 3→5, 5→1 draw on the circle in primary `#0cc281` (one loop, glowing). Numbers: none spoken.

### question, 5 lines
L1 ("Hi, I'm Vantee."): circle scales to 0.7 at (480, 470) (keeping the 1→3→5 loop); the full prompt card + the choice
chips row appear on the right (x 980–1860). Full card and chips by ~8 s.
- L2: highlight "Seven teams each play every other team once, with no ties". Numbers: 7.
- L3: highlight "Every team wins exactly 3 games". Numbers: 3.
- L4: highlight the loop definition. Numbers: 3, 2 ("the other two").
- L5: the chips pulse one by one as read: 7, 12, 14, 21, 35.

### asked, 2 lines
- L1: badge 1 enlarged: six faint lines to the other six teams; tags "3 W" (green) and "3 L" (grey). Do NOT give a
  direction for which three (that's sol2's rule). Numbers: 6, 3, 3.
- L2: the 1→3→5 loop pulses, each badge shows "1 win in the group"; mini ✊ ✋ ✌ triangle beside it. Numbers: 3.

### try1 (pause, hold 5)
PauseCard / `<Countdown seconds={5}>`, prompt card + chips still visible, calm.

### sol1-total (chapter "Solution 1: count the bosses"), 3 lines
- L1: header "Groups of 3 teams". Numbers: 3.
- L2: three slots filling one at a time with "7", "6", "5" choices; row `7 × 6 × 5 = 210`. Numbers: 7, 6, 5, 210.
- L3: one group {1,2,3} with its 6 orders as small chips (123, 132, 213, 231, 312, 321), then `210 ÷ 6 = 35` and a
  "35 groups" badge (keep it pinned top-left for later). Numbers: 6, 210, 35.

### sol1-boss, 5 lines
Use three badges in a small triangle (generic teams, no numbers on them: use colors teal/purple/amber) center stage.
- L1: three game lines appear; "3 games → 3 wins to share". Numbers: 3.
- L2: two mini cases side by side: left "1 + 1 + 1" (loop, arrows in a circle, green "loop" tag); right "2 + 1 + 0"
  (one team with 2 wins). Numbers: 1 (as "one win"), 2.
- L3: in the right case, the 2-win team gets the amber crown: label "boss = beat both others". Numbers: none.
- L4: try putting a crown on a second team: the game between the two crowned teams flashes, one crown falls off (red ✗
  "two bosses"). Numbers: none (say "two" as a word only; show "2 bosses?" text).
- L5: rule card "Not a loop ⇔ exactly 1 boss". Numbers: 1.

### sol1-count, 5 lines
Back to the league circle (scale 0.7, left). Use the team-1 view: team 1 with exactly three outgoing arrows, to 2, 3, 4
(this matches the sol2 league; fine to show only these three arrows).
- L1: highlight team 1 and its three wins. Numbers: 3.
- L2: the three boss groups appear one after another on the right: {1,2,3}, {1,2,4}, {1,3,4} each with team 1 crowned;
  row "pick 2 of 3 → 3 ways". Numbers: 2, 3, 3.
- L3: a counter steps the crown around all 7 teams (badge to badge, "×7"): row `7 × 3 = 21` and tag "not loops".
  Numbers: 7, 3, 21.
- L4: row `35 − 21 = ?` (no result yet). Numbers: 35, 21.
- L5: `= 14` in green, the 14 chip in the choice row gets a ✓ (strong motion beat, chime at line end). Numbers: 14.

### sol2 (chapter "Solution 2: build a league"), 8 lines
League circle, full size, center (960, 470).
- L1: badges 1–7 pop in around the circle, clockwise. Numbers: 7, 1, 7.
- L2: draw team 1's three arrows (to 2, 3, 4), then ghost-in the other teams' arrows one team at a time, quickly, in a light
  grey so the 21 arrows don't become a mesh (only the current team's arrows bright). Label "beats the next 3 →",
  "loses to the 3 before". Numbers: 3, 3.
- L3: a "3 wins each ✓" check beside every badge. Small note "Solution 1 → same count for every such league". Numbers: 3, 1.
- L4: walk the loop 1→3→5→1 badge to badge (dim all other arrows); each jump labelled with its clockwise step count
  (2, 2, 3). Show a red dashed "jump 4?" example from 1 to 5 with "5 beats 1" (a jump of 4 goes backwards: it lost).
  Numbers: 3 (the "at most 3"), plus the jump labels 2, 2, 3, 4 on screen (only "three" is spoken; keep the labels small
  and secondary — acceptable: they are what the line describes).
- L5: row `2 + 2 + 3 = 7` ("once around"). Numbers: 7.
- L6: two shape cards: "1, 3, 3" (e.g. loop 1→2→5→1) and "2, 2, 3" (loop 1→3→5→1), each drawn as a small triangle on
  a mini circle. Numbers: 3, 7, 1, 3, 3, 2, 2, 3.
- L7: spin each shape around its mini circle, stepping one team at a time (7 spots, ghost copies, ×7 counter);
  row `7 + 7 = 14`, green "same answer!". Numbers: 7, 7, 14.
- L8: "When to use it" pill: "a check: build one example league, spot the pattern". Numbers: none.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its choice letter + value; the voiced card full opacity, others dimmed.
- L1 (E, 35): row `7 × 6 × 5 ÷ 6 = 35` "all groups", red tag "non-loops not removed". Numbers: 35, 3.
- L2 (D, 21): row `7 × 3 = 21` with crown icon, tag "these are the NON-loops". Numbers: 21.
- L3–L4 (A, 7): mini circle with only the "2, 2, 3" shape spun 7 times → `7`; L4: the "1, 3, 3" shape fades in with
  `+ 7` in green. Numbers L3: 7, 2, 2, 3. L4: 1, 3, 3, 7.
- L5–L7 (B, 12): L5: a score list `4, 4, 3, 3, 3, 2, 2` (the two 4s and two 2s highlighted, the three 3s grey — show all
  seven). L6: boss groups per team under each score `6, 6, 3, 3, 3, 1, 1`, summed `= 23`, then `35 − 23 = 12`. L7: the
  real scores `3, 3, 3, 3, 3, 3, 3` replace them, red ✗ on the 12 card. Numbers L5: 12, 4, 2 (+ the list). L6: 23, 35, 12
  (+ the per-team counts). L7: 3.
(All checked in verify.py: a real 7-team league with scores 4,4,3,3,3,2,2 has exactly 12 loops.)

### variant (chapter "Your turn: nine teams"), 2 lines
Nine badges on a circle (no arrows). L1 highlight "9 teams, no ties"; L2 "every team wins exactly 4" + "How many loops?".
Numbers: 9, 4.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Nine teams: the answer"), 4 lines
- L1: row `9 × 8 × 7 ÷ 6 = 84`, "84 groups". Numbers: 9, 8, 7, 6, 84.
- L2: one badge with 4 outgoing arrows; row "pick 2 of 4 → 6 boss groups" (optionally list the 6 pairs as chips).
  Numbers: 4, 2, 4, 6.
- L3: rows `9 × 6 = 54` "non-loops", then `84 − 54 = ?`. Numbers: 9, 6, 54, 84.
- L4: `= 30` green, badge "30 loops", chime at line end. Numbers: 30.

### recap (chapter "Recap"), 3 lines
- L1: card "Count ALL the groups, then take away the ones that break the rule." No numbers.
- L2: card "Count the rule-breakers by their boss: each one has exactly 1 boss." (crown icon). Numbers: 1 is fine as a word
  "one"; prefer the word on the card.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Game on!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Rock, Paper, Scissors?"**. Figure: the league circle, big, 7 badges, with the
one loop 1→3→5→1 glowing in green and ✊ ✋ ✌ small near its three corners. No 14, no choice row, no full arrow set.

## Title + thumb pairs (picked #1)
1. "Every Team Wins 3 Games: How Many Loops? | AMC 8 Counting" (57) + "Rock, Paper, Scissors?" ← picked
2. "How Many Rock-Paper-Scissors Loops? | AMC 8 Counting" (52) + "3 Wins Each?"
3. "Rock-Paper-Scissors in a 7-Team League | AMC 8 Counting" (55) + "How Many Loops?"
4. "7 Teams Play Each Other: How Many Loops? | AMC 8 Counting" (57) + "Who Beats Whom?"
5. "Who Beats Whom? Loops in a 7-Team League | AMC 8 Counting" (57) + "Count the Circles!"
#1 beats #2: it carries the problem's number and its key condition (3 wins each) in the hook, and the
rock-paper-scissors picture moves to the thumb with no shared words. #4 echoes the "7 Votes, 3 Leaders" shape already used.

## meta.json
Written to `videos/2026-11-29-seven-team-loops/meta.json` (builder adds chapters).
