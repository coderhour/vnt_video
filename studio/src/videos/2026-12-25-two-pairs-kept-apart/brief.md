# Builder brief: 2026-12-25-two-pairs-kept-apart

Question `amc_practice_amc10_counting_template:c5-024` (AMC 10, level 4). Answer **160 (choice C)**. Variant (8 people, two teams of 4) answer **12**.

Prompt: Nine people are split into three teams of 3, where the teams are not named or ordered. Ann and Bob must be on different teams, and Cy and Di must be on different teams. In how many ways can the teams be formed?

Choices: A 120, B 140, C 160, D 210, E 280. No figure in the bank.
Core trick: inclusion-exclusion on two forbidden pairings (280 - 70 - 70 + 20), or place Ann and Bob first, then split by where Cy and Di go (40 + 120).
Hook pattern: **real-world setup** (as assigned). Contract: `narration.json` + `verify.py` (asserts every number below).
Related, not a duplicate: `2026-12-01-doubles-refuse-partner` (one rule, pairs, no overlap).
Line numbers are 0-based (L0 = first line).

Voice: listen to "Cy" (SIGH) and "Di" (DIE); if a take gets them wrong, add both to `PRONOUNCE` in `tts.py`. Don't change the names, they are in the question.

## Global figures
- **Badges**: white initial on a disc, name under it in intro / question / sol1-total. Ann and Bob #7b61ff, Cy and Di #0d9488 (a rule pair shares a colour).
  Eli, Fay, Gus, Hana, Ivy #64748b. No trap red or success green on badges.
- **Crowd row** (order A-I): r = 42, centres (120 + 100i, 230) for i = 0..8.
- **Trays**: three equal rounded boxes, 270 x 330, centres (220, 560), (520, 560), (820, 560). Slots, r = 50: (cx - 65, 500), (cx + 65, 500), (cx, 610).
  Never label them "Team 1 / 2 / 3" or colour them differently: the teams are unnamed. In solution 2 they get the tags "Ann's team", "Bob's team", "third team".
- **Variant trays**: two boxes, 380 x 370, centres (290, 560), (750, 560). Slots r = 50: (cx - 75, 490), (cx + 75, 490), (cx - 75, 630), (cx + 75, 630).
- **Rule marks**: a "keep apart" chip per pair, "A | B" and "C | D". **Lock**: a short bar joining two badges in one tray, with a padlock.
- Maths panel on the right, x 1020-1860, >= 48 px. Stage above y = 860.
- A badge travels from the crowd row to its slot (its row place turns into a faint outline). Never show one person in two places.

## Never show X before Y
- 160 as a result, or a highlighted choice C: not before sol1-overlap L6. Before that it is one plain chip among five.
- 28 not before sol1-total L3; 280 as a result not before sol1-total L6; 140 as a result not before sol1-overlap L0; 20 not before sol1-overlap L4.
- No filled tray in intro, question or try1, and no "+20" or overlap diagram before sol1-overlap L1.
- "Ann's team / Bob's team / third team" tags: not before sol2-start L1.
- sol2: 40 not before case1 L2, 30 not before case2 L4, 120 not before case2 L5.
- Variant: 12 not before variant-ans L2 (its END).

## Scenes
- **intro** (frame 0 = all nine badges in the row, three empty trays). L0 a small scribble bubble between A and B at their names, then one between C and D. L1 trays pulse, big "How many ways?". Whole scene <= 8 s.
- **question**: full prompt card up at once, row and trays smaller beside it. L0 Mark "three teams of 3", "not named or ordered". L1 Mark each rule as spoken, chips "A | B" and "C | D". L2 Mark "how many ways". L3-L4 choice chips as read. L5 name line, no new visual.
- **asked**: L0 use one rule-breaking split, so it can't pass as an answer: {A, B, E}, {C, F, G}, {D, H, I}; the trays swap places, tag "same split". L1 both rule chips glow.
- **try1**: pause card, `<Countdown seconds={5}>`, question visible.
- **sol1-total**: trays empty, rule chips dimmed. L1 A drops into tray 1, two slots pulse. L2 `8\times7 = 56`. L3 cards "E, F" and "F, E" merge into one, then `56\div2 = 28`; E and F join A.
  L4 the six left (B, C, D, G, H, I) stay in the row; B, the first in line, drops into tray 2, the other five glow. L5 `(5\times4)\div2 = 10`; G and H join B, then C, D, I fill tray 3. L6 `28\times10 = 280`, tag "all splits".
- **sol1-bad**: L0 A and B locked in tray 1. L1 the seven others glow, "7 choices"; E joins. L2 the six left fill trays 2 and 3, "10 ways" (the same row as `(5\times4)\div2 = 10`), then `7\times10 = 70`, tag "A with B".
  L3 trays reset, C and D locked in tray 1; second row `7\times10 = 70`, tag "C with D".
- **sol1-overlap**: L0 `280-70-70 = 140`; "Done?" beside it, no check mark.
  L1 overlap diagram replaces the trays and the crowd row (hide the row, it would cross the rectangle): circles r = 210 at (400, 480) "A with B" and (640, 480) "C with D", overlap centre (520, 480), inside a rectangle x 80-960, y 200-760 "all 280". One "-1" token slides into each circle; the overlap ends up with two, glowing red. Label the overlap "both". Don't write 50 or 160 in any region.
  L2 trays back: A, B locked in tray 1; C, D locked in tray 2; C-D bounces off the single empty slot beside A and B.
  L3 five others glow, "5 choices", E joins A and B; the four left glow, "4 choices", F joins C and D. L4 `5\times4 = 20`; G, H, I fill tray 3.
  L5 diagram again (small): one "+1" token cancels one "-1" in the overlap; row `+20`. L6 `140+20 = 160`, choice C chip green, chime at END of the line. Main aha = L5 token.
- **sol2-start**: L0 A, B, C, D lift out of the row. L1 A drops into tray 1, B into tray 2; tray tags appear. L2 each tag glows as named; C and D hover with "?".
- **sol2-case1**: chip "Case 1". L0 C to Ann's tray, D to Bob's, then swap: "2 ways". L1 one slot in Ann's tray pulses, "5 choices", E drops; one slot in Bob's, "4 choices", F drops. L2 G, H, I fill the third tray; `2\times5\times4 = 40`.
- **sol2-case2**: chip "Case 2", "40" parked at the top right. L0 one of C / D glides to the third tray, the other to Ann's.
  L1 a 2 x 2 table: rows "Di on third", "Cy on third"; columns "other with Ann", "other with Bob"; "4 ways". L2 first cell lit: D third, C with A; one slot in Ann's tray, "5 choices", E drops.
  L3 Bob's two slots pulse, F, G, H, I glow; `(4\times3)\div2 = 6`; F, G drop. L4 H, I join D; `5\times6 = 30`. L5 all four cells show 30; `4\times30 = 120`. L6 `40+120 = 160`, chime.
  L7 two cards: "1: broken rules are quick to count" / "2: few cases".
- **traps** (red cards, sums on each): L0 E `280`, both rule chips crossed out. L1 D `280-70 = 210`, only the "C | D" chip crossed out. L2 B `280-70-70 = 140`, dashed empty box "+20".
  L3 stays on B: one split "both rules broken", counter `1-1-1 = -1`, tag "should be 0". L4 A `280-70-70-20 = 120`, the last minus sign circled.
- **variant**: eight badges A-H (no Ivy), two variant trays empty. L0-L2 full text on screen by the end of L1, rule chips light on L1, "How many ways?" on L2.
- **try2**: pause card, `<Countdown seconds={5}>`, variant question visible.
- **variant-ans**: L0 A left, B right; C and D try both ways round, "2 choices", rest with C beside A and D beside B. L1 Ann's two slots pulse; E, F, G, H glow; `(4\times3)\div2 = 6`; E, F drop. L2 G, H join Bob; `2\times6 = 12`, chime at END.
  L3 small "Solution 1: 12 ✓". For viewers who check: 35 - 15 - 15 + 7 = 12 (7 = 6 with the pairs on opposite teams + 1 with all four together). Not spoken, so don't show it.
- **recap**: L0 overlap diagram with the tokens "-1 -1 +1"; `280-70-70+20 = 160`. L1 trays with A, B, C, D placed, empty slots pulsing. L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook **"Think it's 140?"** ("140?" in red). Figure: the three empty trays, with A and B back to back and C and D back to back above them, a jagged red line between each pair. No answer, no choice row, no equation.

## Title / thumb pairs considered
1. **"9 People, 3 Teams, 2 Feuding Pairs | AMC 10 Counting" + "Think it's 140?"** (chosen)
2. "Ann and Bob Can't Team Up | AMC 10 Counting" + "Keep Them Apart!"
3. "3 Teams, 2 Rules, 1 Sneaky Overlap | AMC 10 Counting" + "Think it's 140?" (gives away the method)
4. "Split 9 Friends Into 3 Teams | AMC 10 Counting" + "Two Won't Mix"
5. "Who Can't Be on Ann's Team? | AMC 10 Counting" + "Pick Sides"
#1 beats #2: it packs the whole puzzle into three numbers, and the thumb adds the trap instead of repeating the rule.
Query test: "AMC 10 counting problem teams", "split people into teams inclusion exclusion", "different teams counting" are covered by the title and the first description lines.
