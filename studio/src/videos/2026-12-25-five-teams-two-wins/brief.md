# Builder brief: 2026-12-25-five-teams-two-wins

Question `amc_practice_amc10_counting_template:c2-026` (AMC 10, level 4). Answer **24 (choice C)**. Variant (wins 3, 3, 2, 1, 1) answer **8**.

Prompt: Five different teams play a round-robin: every two teams play exactly one game, and no game is tied. Each team wins exactly 2 games. In how many ways can the results turn out?

Choices: A 12, B 20, C 24, D 30, E 36. Core trick: fix which two teams the Tigers beat (6 ways), then the game between those two teams forces the rest (4 ways).
Hook pattern: **surprise** (as assigned): ten games without a tie, yet a five-way tie for first. Contract: `narration.json` + `verify.py` (asserts every number below).
Related, not duplicates: `2026-12-15-red-three-blue-two` (six teams, 3/3/3/2/2/2 wins; its short variant has five teams), `2026-11-29-seven-team-loops` (counts loops), `2026-12-25-ladder-of-wins`. Don't copy their figures.
Line numbers are 0-based (L0 = first line).

## Global figures
Badges (disc, white letter): **T** Tigers #7b61ff, **S** Sharks #2f80ed, **H** Hawks #0d9488, **J** Jets #d9730d, **K** Kings #be4b8a. None uses trap red or success green.
Always write "Choice A" etc. in full; full team names beside the badges in intro/question/sol1-start.

- **Pentagon**: badges r = 50, centre (480, 470), radius 300, clockwise on screen from the top:
  T (480, 170), S (765, 377), H (656, 713), J (304, 713), K (195, 377). All 10 pairs joined by thin grey lines under the badges; no dots where lines cross.
  A decided game becomes a thick arrow **winner → loser** in the winner's colour, stopping at the badge edges. Key "winner → loser" visible whenever arrows are.
- **Record table** (right panel, x 1050-1800, sol1 and variant-ans): one row per team, header "wins" / "losses", tally marks added as each arrow is drawn. Row turns green with a check when wins and losses are both complete.
- **Finished result R** (sol1-finish end, sol2-circle, recap): T→S, T→H, S→H, S→J, H→J, H→K, J→K, J→T, K→T, K→S.
- Maths on the right, >= 48 px. Stage above y = 860. `caption_digits: true`.

## Never show X before Y
- 24 as a result, or a highlighted choice C: not before sol1-count L4 (before that it is one plain chip among five).
- "6 pairs": not before sol1-start L2. "4 ways": not before sol1-count L3.
- No arrows in intro, question or try1 (a drawn result hints at the method), and never a finished result labelled as the only one.
- The round table, the "next two clockwise" rule or the outer ring of the pentagon as a cycle: not before sol2-circle.
- Variant: 8 not before variant-ans L5; its subtotals appear only on their own lines.
- Arrows are only drawn when decided by the narration. To change a game, fade its arrow out, then draw the new one; never spin an arrow through a half-decided state.

## Scenes
- **intro** (frame 0 = pentagon with all 10 grey lines). L0: "10 games, 0 ties" chip, then a "1st" ribbon on all five badges at "all five teams tie". L1: big "How many ways?". Whole scene <= 8 s.
- **question**: prompt card up at once, pentagon beside it. L0 glow the lines one after another, "every two teams: 1 game". L1 Mark "no game is tied" and "wins exactly 2 games". L2 Mark "how many ways". L3-L4 choice chips as read. L5 name line, no new visual.
- **asked**: L0 T's four lines glow; chip "4 games = 2 wins + 2 losses". L1 two small cards of the T-S game: "T beats S" / "S beats T", "different results".
- **try1**: pause card, `<Countdown seconds={5}>`, question visible.
- **sol1-start**: empty record table. L0 T pulses, its four lines glow. L1 `4\times3 = 12`. L2 cards "S, H" and "H, S" merge into one, `12\div2 = 6` pairs; list them: SH, SJ, SK, HJ, HK, JK.
  L3 "SH" in the list glows; arrows T→S, T→H, then J→T, K→T. Table: T 2 wins 2 losses (check); S, H 1 loss each; J, K 1 win each.
- **sol1-key**: L0 the S-H line glows gold with label "key game", then arrow S→H. L1 H's two loss tallies pulse, "2 losses: full". L2 H→J, H→K drawn; H row checks; tag "forced". Main aha: the two arrows shoot out together.
- **sol1-finish**: L0 S row: "1 win, needs 1 more"; S-J and S-K lines glow as options. L1 S→J, then K→S; S row checks. L2 the J-K line glows; K row shows 2 wins "full". L3 J→K; all rows check, "2 wins" on all five.
- **sol1-count**: L0 small tree on the right: "Sharks win the key game" → "S beats J" (built, check) / "S beats K" glows. L1 pentagon shows the second result: S→K, J→S, K→J in place of S→J, K→S, J→K; tree count 2.
  L2 second tree root "Hawks win the key game" with branches "H beats J" / "H beats K"; total 4 leaves. No need to redraw the pentagon for it; dim it. L3 "6 pairs" list with "4 ways" beside each. L4 `6\times4 = 24`, choice C chip green, chime at END of the line.
- **sol2-circle**: L0 a round table disc (centre (480, 470), r = 170, very pale) fades in; badges stay at the pentagon seats, all arrows cleared, curved clockwise hint arrow outside.
  L1 rule card "each team beats the next 2, clockwise" with a blank seat glowing its next two seats. L2 T→S, T→H; S→H, S→J; then H→J, H→K; J→K, J→T; K→T, K→S. L3 "2 wins" on each badge; sol1's finished figure slides in small beside it, "same result".
- **sol2-why**: five empty seats, sol1's result R small at the right. L0 seats pulse. L1 T sits at the top; S then H take the next two clockwise seats, with "S beat H" highlighted on R. L2 "S also beat J": J sits next; K takes the last seat. L3 "1 result ↔ 1 seating".
- **sol2-count**: L0 table with T pinned at the top; one faint copy turned by one seat, "same results". L1 counts 4, 3, 2, 1 drop on the four seats clockwise, `4\times3\times2\times1 = 24`. L2 two cards: "1: any win totals" / "2: a check when all 5 tie".
- **traps** (red cards, working on each): L0 A `6\times2 = 12`, the "Hawks win the key game" branch as a dashed missing box. L1 B `10\times2 = 20`. L2 on the B card "2 wins each? never checked".
  L3 D `5\times6 = 30`. L4 T→S drawn; S's row already has 1 loss: "S can't pick freely". L5 E `6\times6 = 36`. L6 the T-S line glows gold, "already decided".
- **variant**: pentagon, no arrows. L0 text "Same 5 teams, every two play once, no ties". L1-L2 win tags on badges: T 3, S 3, H 2, J 1, K 1. Goal "How many ways?". Show the whole question as text by the end of L2.
- **try2**: pause card, `<Countdown seconds={5}>`, variant question and win tags visible.
- **variant-ans**: L0 T→S, "S: 1 loss, full". L1 S→H, S→J, S→K; three glowing lines T-H, T-J, T-K with "?".
  L2 case "H beats T" (then T→J, T→K): H, J, K each "needs 1"; two small loops H→J→K→H and J→H→K→J; "2 ways". L3 case "J beats T" (T→H, T→K): H→J, H→K, K→J; "1 way".
  L4 case "K beats T" (T→H, T→J): H→J, H→K, J→K; "1 way"; `2+1+1 = 4`. L5 `4+4 = 8`, chime at END.
- **recap**: L0 result R with the T arrows bright, then the forced ones. L1 `6\times4 = 24`. L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook **"Who Won?"** ("Won?" in red). Figure: big pentagon (radius 230, badges r = 58) with grey lines, a small gold trophy on every badge. No arrows, no numbers, no table.

## Title / thumb pairs considered
1. **"10 Games, 0 Ties, 5-Way Tie for First | AMC 10 Counting" + "Who Won?"** (chosen)
2. "Every Team Wins Exactly 2 Games | AMC 10 Counting" + "All Tied?"
3. "Five Teams, Five Champions | AMC 10 Counting" + "How Many Ways?"
4. "One Game Decides the Whole League | AMC 10 Counting" + "Which One?" (gives away the method)
5. "The League Where Nobody Finishes Last | AMC 10 Counting" + "All Winners?"
#1 beats #2: its numbers seem to contradict each other, and the thumb asks the question that contradiction raises.
