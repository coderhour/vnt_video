# Builder brief: 2026-12-25-ahead-the-whole-count

Question `amc_practice_amc10_mock_test_template:c2-042` (AMC 10, level 4, no bank figure).
Prompt: In an election, candidate A gets \(9\) votes and candidate B gets \(6\) votes. The \(15\) ballots are counted one at a time in a random order, with every order equally likely. What is the probability that A is strictly ahead of B after every ballot?
Choices **A 1/5** | B 1/3 | C 2/5 | D 3/5 | E 7/10. Answer **1/5 (A)**. Variant (Reds 7, Blues 2, chance of a tie at some point after the first goal): **4/9**.
Core trick: swap A and B up to the first tie, so failing = 2 × (chance B is first); or put the ballots in a ring, where exactly 9 − 6 = 3 starts work.
Contract: `narration.json` (54 lines; `caption_digits: true` + `captions` overrides, whose keys must equal the line text) and `verify.py` (asserts every number and example row below). Do not change the maths.
App-first (`"mp4": "pending"`): do NOT render an mp4. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` after step 4.
Hook pattern: **surprise** (as assigned): 5005 rows, solved without counting them. 5005 = C(15,6) (choose the 6 spots for B), checked by brute force. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />` (`at` counts lines from 0; L1 below = first line).

Not a duplicate. Relatives: `2026-12-25-dodge-the-diagonal` and `2026-11-19-paths-under-diagonal` (path counts with a table and a mirror), `2026-11-15-marbles-red-ahead` (3 v 3, ties allowed, list and grid). Here: unequal totals, a probability, no path counting, plus the ring. Do not reuse their grid; use the lead graph and the ring.

## Figures
**Ballot row**: 15 cards in one line, letter on each. A = green `#0cc281`, B = purple `#7b61ff`. Red `#ef4343` only for ties, failing and traps.
**Lead graph**: under the row, one step per ballot, x = ballots counted (0 to 15), y = A's lead, **up = A ahead**. Step about 100 px wide and 60 px high; show y from −2 to 4 with a thick grey zero line labelled "tie". Starts at (0, 0). Each step goes under its own card. The start point (0, 0) is a neutral dot, never marked as a tie. Label dots with the lead only where a line says it.
**Ring**: 15 round ballots equally spaced on a circle, spot 1 at the top, numbered **clockwise**; a curved arrow shows clockwise. When pairs leave, the others stay at their spots and the gap is bridged by an arc (no re-spacing, so the three survivors are seen to be original spots).

Example rows (leads checked in `verify.py`):
- GOOD `AABAABABAABABBA`, leads 1 2 1 2 3 2 3 2 3 4 3 4 3 2 3.
- BAD `AABABBABAAABAAB`, leads 1 2 1 2 1 **0** 1 0 1 2 3 2 3 4 3. First tie after ballot 6, another after ballot 8.
- TWIN `BBABAAABAAABAAB` = BAD with ballots 1 to 6 swapped, leads −1 −2 −1 −2 −1 **0** 1 0 1 2 3 2 3 4 3.
- RING, spots 1 to 15: `ABAABBAABAABABA`. Pairs leave in this order (spots): (1,2), (4,5), (3,6), (8,9), (11,12), (13,14). Left: spots **7, 10, 15**, which are exactly the three starts that work.
- Variant: ROW `AABBAAAAA` (R = A), leads 1 2 1 **0** 1 2 3 4 5; its partner `BBAAAAAAA`; a Blue-first game `BAABAAAAA`, first tie after goal 2.

## Never show early
- **1/5** (and any highlight on choice A) only as an unmarked choice until the word in `sol1-answer` L3. **3/15** also not before that line.
- "2 × 6/15" or a second 6/15 not before `sol1-answer` L2.
- The number of working starts (3) not before `sol2-cancel` L7: in `sol2-ring` L3 show "? of 15". Do not tint spots 7, 10, 15 differently before then.
- 5005 only in the intro. 1001, 2002, 3003 never appear.
- Variant: no 2/9 before `variant-sol` L2; **4/9** only at the word in L5.
- Candidate A and choice A can be confused: candidate letters are always on green/purple cards; choice letters are grey chips written "Choice A".

## Scenes
**intro**: from frame 0, the 15 cards (9 A, 6 B) in a row. L1 the row reshuffles in 3 or 4 discrete steps (cards slide), label "5005 different rows" with a small "15 spots, choose 6 for B". L2 the 5005 is struck lightly and "no counting needed" appears.

**question**: full prompt card from L1 (fully up by about 8 to 10 s), tally "A 9" and "B 6". L2 the cards turn over one at a time, "every order equally likely" highlighted. L3 "strictly ahead" and "after every ballot" highlighted. L4 choice row, each pulses on its number. L5 small name moment, no wordmark.

**asked**: L1 the lead graph appears empty; one green step up, one purple step down, as a mini key. L2 GOOD row draws step by step, line y = 1 ringed at its lowest dots, ✓. L3 BAD draws; the dot after ballot 6 rings red, "0 = tie", ✕.

**try1**: `<Countdown seconds={5}>`, question and choices visible, plain cards.

**sol1-first**: panel "P(always ahead) = 1 − P(fail)". L2 first card B, graph drops to −1, ✕, "Fail 1: B first". L3 six purple cards of 15, `\dfrac{6}{15}` beside Fail 1. L4 first card A, graph at 1, small arrows "±1 per ballot". L5 a walker at lead 1: its next step down lands on 0, not on −1; "Fail 2: A first, then a tie", chance "= ?".

**sol1-swap** (the main beat; row on top, graph below): L1 BAD draws, frame around ballots 1 to 6, dot after 6 ringed "first tie"; the later tie after 8 stays unmarked. L2 the six framed cards flip letter one by one, and the graph piece from 0 to 6 mirrors over the zero line (rigid vertical flip); ballots 7 to 15 do not move. L3 counters on the frame: before "3 A, 3 B", after "3 B, 3 A"; whole row "9 A, 6 B" both times. L4 first card B pulses, TWIN tagged "B first"; keep BAD faint above it. L5 TWIN graph alone: start −1, end +3 labelled "3 ahead". L6 its first zero rings; swap back, BAD returns; double arrow BAD ↔ TWIN.

**sol1-answer**: L1 two boxes joined by ↔: "A first, then a tie" and "B first", "same number of rows". L2 `\dfrac{6}{15}+\dfrac{6}{15}=\dfrac{12}{15}`. L3 `1-\dfrac{12}{15}=\dfrac{3}{15}=\dfrac{1}{5}`, badge "Choice A · 1/5", chime at line end (one strong beat).

**sol2-ring**: L1 the 15 cards of RING fly to the circle. L2 a pointer at spot 7, runs clockwise once, a small lead graph beside the ring follows (leads 1 2 1 2 3 2 3 2 3 4 3 4 5 4 3); do not put a ✓ on it yet. L3 all 15 spots pulse, "? of 15".

**sol2-cancel**: L1 spots 1 (A) and 2 (B) framed as a pair. L2 start at 1: leads 1, 0, tie, ✕; start at 2: lead −1, ✕; both spots get a small red ✕. L3 pointer at spot 7 passes the pair 8, 9 as an example: lead 1 → 2 → 1, "+1 −1". L4 pair (1,2) fades out to faint ghosts with ✕ kept, an arc bridges the gap. L5 pair (4,5) leaves, then (3,6): now neighbours because 4 and 5 are gone. L6 the pairs (8,9), (11,12), (13,14) leave, counter "pairs 1 … 6", "B left: 0", "A left: 3". L7 spots 7, 10, 15 glow with ✓, "3 of 15 starts work", 12 ghosts ✕.

**sol2-answer**: L1 `\dfrac{3}{15}=\dfrac15` and a second ring with a different order, also with three glowing spots (second ring = GOOD placed clockwise; get its spots from `starts()` in `verify.py`). L2 `\dfrac{9-6}{9+6}`, tags "winner's lead" and "all votes". L3 two small cards: "ring: fast", "swap: shows which rows fail".

**traps**: red cards. L1 B `\dfrac{9-6}{9}=\dfrac13`, the 9 ringed, "should be 15". L2 C "never behind: 2/5" with BAD's graph touching zero ("ties allowed"). L3 D `\dfrac{9}{15}=\dfrac35`, only the first card lit. L4 E bars with true lengths: 3/5 "first ballot is for A" and 7/10 longer, "can't be bigger".

**variant**: card "In a hockey game, the Reds beat the Blues 7 to 2. Every order of the 9 goals is equally likely. What is the probability that the score is tied at some point after the first goal?" Nine pucks, 7 red-orange, 2 blue, letters R and B on them (the red here is a team colour; use orange `#f59e0b` to keep error red separate and still label it "Reds"). L3 "after the first goal" highlighted, 0 to 0 at the start crossed out: it does not count.
**try2**: `<Countdown seconds={5}>`, card visible.
**variant-sol**: L1 Blue-first game draws, first zero ringed, "always a tie". L2 `\dfrac29`. L3 ROW draws, frame around goals 1 to 4, swap. L4 ↔ with its partner, `\dfrac29` again. L5 `\dfrac29+\dfrac29=\dfrac49`, chime at line end. Hold: small check row "ring: Reds always ahead (7−2)/9 = 5/9, 1 − 5/9 = 4/9" may fade in only after the spoken 4/9.

**recap**: L1 BAD flips its first six once more. L2 "hard to count: A first, then a tie" → "easy to count: B first". L3 SignOff.

## Thumb (`ThumbFrame`, 1280×720)
Title: "9 Votes to 6: Does A Lead All the Way? | AMC 10 Probability" (59 chars). Hook at 96 px: **"Never Once Tied?"**, "Tied?" in red. Chip "AMC 10 Practice". Figure: a ballot box with a big green "A 9" and purple "B 6", and a row of cards A, A, B, A, ?, ?. No lead graph, no ring, no swap arrow, no fraction.

Pairs considered:
1. "9 Votes to 6: Does A Lead All the Way?" + "Never Once Tied?" (chosen)
2. "A Wins 9 to 6. Was A Always Ahead?" + "Every Single Ballot?"
3. "15 Ballots: Can A Stay in Front?" + "Lead Never Lost?"
4. "The Vote Count Trap: Always Ahead?" + "9 vs 6"
5. "Can You Beat This Election Puzzle?" + "Count the Votes"
Pair 1 beats pair 2: it opens with the numbers and asks the exact question, and the thumb adds the tie rule that the title leaves out.
