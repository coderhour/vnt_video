# Builder brief: 2026-12-25-picky-doubles-matches

Question `amc_practice_amc10_counting_template:c5-149` (AMC 10, level 4). Answer **234 (choice A)**. Variant (6 players, one team rests) answer **30**.

Prompt: Eight players are split into two doubles matches. Each match has two teams of two players; the matches have no names, and the two teams in a match have no names. Ann and Ben refuse to be on the same team, and so do Cy and Dee. In how many ways can the matches be set up?

Choices: A 234, B 315, C 468, D 630, E 936. No figure in the bank.
Core trick: the rules are only about teams, so count sets of four teams (105 - 15 - 15 + 3 = 78), then times 3 for who plays whom.
Hook pattern: **surprise** (as assigned): only 8 players, yet hundreds of setups (all five choices are in the hundreds, so it gives nothing away).
Related, not duplicates: `2026-12-25-two-pairs-kept-apart` (two rules, but teams of 3 and no matches layer), `2026-12-01-doubles-refuse-partner` (one rule, no matches layer).
Contract: `narration.json` + `verify.py` (asserts every number below). Line numbers are 0-based (L0 = first line).

Voice: listen to "Cy" (SIGH); if a take gets it wrong, add it to `PRONOUNCE` in `tts.py`. Don't change the names, they are in the question.

## Global figures
- **Badges**: white initial on a disc, r = 44, name under it in intro / question. Ann and Ben #7b61ff, Cy and Dee #0d9488 (a rule pair shares a colour). Eli, Fay, Gus, Hana #64748b. No trap red or success green on badges.
- **Crowd row** (order A-H): centres (120 + 115i, 230), i = 0..7.
- **Courts** (= matches): two identical 640 x 220 rectangles seen from above, centres (520, 430) and (520, 680), net = vertical line at x = 520. Badge slots at x = 290, 410 (left team) and 630, 750 (right team), y = court centre.
  Same colour, no label, no number: the matches and teams are unnamed. (Labels appear only on trap cards C and E.)
- **Team capsules** (used while counting teams): four identical rounded 300 x 130 capsules, centres (300, 480), (740, 480), (300, 680), (740, 680); slots at centre x - 65 and + 65. No labels.
- **Rule marks**: "not partners" chips "A + B" and "C + D", each struck through. **Lock**: a short bar joining two badges in one capsule, with a padlock.
- Maths panel on the right, x 1020-1860, >= 48 px. Stage above y = 860.
- A badge travels from the crowd row to its slot (its row place becomes a faint outline). Never show one person in two places.

## Never show X before Y
- 234 as a result, or a highlighted choice A: not before sol1-overlap L4 (its END). Before that it is one plain chip among five.
- "x 3" not before sol1-steps L3. 105 not before sol1-total L3. 15 not before sol1-bad L1. 75 not before sol1-overlap L0. 3 (both rules) not before L2. 78 not before L3.
- No filled courts in intro, question or try1. No overlap diagram before sol1-overlap L1.
- sol2: 30 not before case1 L3, 12 not before case2 L2, 48 and 78 not before case2 L3.
- Variant: 10 not before variant-ans L3, 30 not before L4 (its END).

## Scenes
- **intro** (frame 0 = the eight badges in the row, two empty courts). L0 courts pulse on "two doubles matches", big "Hundreds of ways!" on the right. L1 A and B turn away from each other, then C and D. Whole scene <= 8 s.
- **question**: full prompt card up at once, row and courts smaller beside it. L0 Mark "two doubles matches", "two teams of two players". L1 Mark both "no names". L2 Mark each rule as spoken, chips light up. L3 Mark "how many ways". L4-L5 choice chips as read. L6 name line, no new visual.
- **asked**: use one rule-breaking setup so it can't pass as an answer: AB v CE on top, DF v GH below. L0 "with whom" pulses the pairs, "play each other" pulses the nets. L1 the two courts swap places, tag "same setup".
  L2 change to AE v BF on top (Ann and Ben across the net), CG v DH below, tick "OK"; small crossed "A + B partners".
- **try1**: pause card, `<Countdown seconds={5}>`, question visible.
- **sol1-steps**: L0 two step chips on the right, "Step 1: make 4 teams", "Step 2: who plays whom?".
  L1 four capsules with teams A+C, B+D, E+F, G+H (both rules obeyed). L2 capsule A+C glows; arcs to each of the other three in turn, and each time the leftover two are joined. L3 the three results as mini rows: "AC v BD, EF v GH", "AC v EF, BD v GH", "AC v GH, BD v EF"; tag `\times 3`, parked at the top right until sol1-overlap L4.
  L4 both rule chips slide onto "Step 1".
- **sol1-total**: capsules empty, rule chips dimmed. L0 A drops into capsule 1, the other seven glow, "7 choices", C joins. L1 B (first still waiting) drops, five glow, "5 choices", F joins; then D, three glow, "3 choices", G joins; then E and H, "1 choice".
  L2 a "first still waiting" arrow retraces A, B, D, E in line order. L3 `7\times5\times3\times1 = 105`, tag "all sets of teams".
- **sol1-bad**: L0 A and B locked in capsule 1. L1 the six left C-H glow; `5\times3\times1 = 15`, tag "A with B"; fill C+E, D+G, F+H. L2 reset; C and D locked in capsule 1; second row `5\times3\times1 = 15`, tag "C with D".
- **sol1-overlap**: L0 `105-15-15 = 75`, "Done?" beside it, no check mark.
  L1 overlap diagram replaces capsules and row: circles r = 190 at (410, 480) "A with B" and (630, 480) "C with D", inside a rectangle x 80-960, y 230-740 "all 105". One "-1" token slides into each circle, so the overlap holds two, glowing red, label "both". Write no region counts.
  L2 capsules back: A+B locked, C+D locked; the four left show their three pairings in turn: EF GH, EG FH, EH FG; `3\times1 = 3`.
  L3 diagram again (small): one "+1" token cancels one "-1" in the overlap; `75+3 = 78`, tag "sets of teams". This is the aha beat.
  L4 the parked `\times 3` slides down: `78\times3 = 234`, choice A chip green, chime at the END of the line.
- **sol2-case1**: L0 A alone steps out of the row, a "?" beside her; "B" is crossed out. L1 chip "Case 1", C and D glow, "2 choices"; C joins A. L2 both rule chips get a tick. L3 B, D, E, F, G, H glow; `5\times3\times1 = 15`, then `2\times15 = 30`.
- **sol2-case2**: chip "Case 2", "30" parked. L0 E, F, G, H glow, "4 choices"; E joins A. L1 six left B, C, D, F, G, H; "15"; C and D pulse. L2 C+D locked; the last four show BF GH, BG FH, BH FG, "3"; `15-3 = 12`.
  L3 `4\times12 = 48`, then `30+48 = 78`. L4 `78\times3 = 234`, chime. L5 two cards: "Few cases? Follow one person." and "Bad sets quick to count? Take them away."
- **traps** (red cards, sums on each): L0 B `105\times3 = 315`, both rule chips crossed out. L1 C `234\times2 = 468`.
  L2 stays on C: the same setup twice, courts swapped, labelled "Court 1" / "Court 2", "=" between them. L3 D `315\times2 = 630`, court labels and crossed-out rule chips. L4 E `936`, the team halves of each court tagged "Red" / "Blue". L5 one court flips Red/Blue ("2 ways"), then the other ("2 ways"); `234\times2\times2 = 936`.
- **variant**: six badges A-F, one court centre (520, 430) and a bench 300 x 130 centre (520, 680) labelled "rest"; all empty. L0-L2 full text on screen by the end of L1; rule chips light on L1.
- **try2**: pause card, `<Countdown seconds={5}>`, variant question visible.
- **variant-ans**: L0 teams A+C, B+E, D+F (rules obeyed); each takes the bench in turn, tag `\times 3`. L1 three empty capsules, `5\times3\times1 = 15`. L2 three short rows as spoken: "A+B locked: 3", "C+D locked: 3", "both locked: 1" (then only E+F is left).
  L3 `15-3-3+1 = 10`. L4 `10\times3 = 30`, chime at END.
- **recap**: L0 "Step 1: teams" glows with both rule chips on it, "Step 2: matches" below with `\times 3`. L1 small overlap diagram with tokens "-1 -1 +1"; `105-15-15+3 = 78`. L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook **"Think it's 315?"** ("315?" in red). Figure: one big court with a net; A and B squeezed into one half, back to back, with a jagged red line between them; the other half holds C and D the same way. No answer, no choice row, no equation.

## Title / thumb pairs considered
1. **"Set Up 2 Doubles Matches: How Many Ways? | AMC 10 Counting" + "Think it's 315?"** (chosen)
2. "8 Players, 2 Matches, 2 Grudges | AMC 10 Counting" + "Think it's 315?"
3. "Ann and Ben Won't Team Up | AMC 10 Counting" + "Who Plays Whom?"
4. "4 Picky Tennis Players | AMC 10 Counting" + "Not With Him!"
5. "Teams First or Matches First? | AMC 10 Counting" + "Two Won't Mix" (gives away the method)
#1 beats #2: #2 reads like a copy of the sibling "9 People, 3 Teams, 2 Feuding Pairs", while #1 asks the question itself and the thumb adds the trap.
Query test: "AMC 10 counting problem teams", "how many ways to set up doubles matches", "inclusion exclusion split into teams" are covered by the title and the first description lines.
