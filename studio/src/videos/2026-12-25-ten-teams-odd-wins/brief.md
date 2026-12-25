# Builder brief: 2026-12-25-ten-teams-odd-wins

Question `amc_practice_amc10_mock_test_template:c1-977` (AMC 10, level 4). Answer **9 (choice D)**. Variant (8 teams) answer **8**.

Prompt: Ten teams play a tournament in which every two teams play once, and no game ends in a tie. What is the largest possible number of teams with an odd number of wins?

Choices: A 5, B 6, C 8, D 9, E 10. Core trick: total wins = 45 games is odd, so all 10 win counts can't be odd; then build a tournament with 9.
Hook pattern: **surprise** (as assigned): the total number of wins is known before anyone plays. Contract: `narration.json` + `verify.py` (asserts every number below).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Related, not duplicates: `2026-11-17-tournament-four-wins` and `2026-12-24-five-wins-each` (most teams with at least k wins; `parts.tsx` of the first has discs, arrows and the wins jar to reuse), `2026-12-25-ladder-of-wins`.
56 narration lines. Line numbers are 0-based (L0 = first line).

Title: "10 Teams: How Many Can Have Odd Wins? | AMC 10 Parity" (53 chars). **Thumb hook: "No Ties Allowed"**
Pairs considered: (1) the chosen one; (2) "Ten Teams, No Ties: Count the Odd Records | AMC 10 Parity" + "Who's Odd?"; (3) "Can All 10 Teams Win an Odd Number? | AMC 10 Parity" + "Everyone at Once?";
(4) "Every Team Plays Every Team: How Many Odd? | AMC 10 Math" + "10 Teams, 1 Catch"; (5) "Can You Build This 10-Team Tournament? | AMC 10 Logic" + "Pick the Winners".
(1) beat (3) because it asks the real question; (3) points straight at choice E and half-spoils it.

## Global figures
- **Colours, everywhere:** ODD win count = violet `#7b61ff` disc, white number. EVEN win count = white disc, grey outline `#8a91a0`, dark number. A disc changes colour exactly when its number changes parity. Win arrows go from winner to loser. Green `#0cc281` / `#21c45d` only for totals that fit and answers; red `#ef4343` only for things ruled out.
- **Ten discs** (intro, question, count): regular 10-gon, centre (480, 480), radius 290, disc radius 40, 45 faint chords.
- **Circle of nine** (`sol1-build`): regular 9-gon, centre (480, 480), radius 290, first disc on top, going clockwise ON SCREEN; the tenth team is a disc of radius 40 at the centre. The longest chords pass 50 px from the centre, so they clear that disc: never make it bigger. Rows on the right from x = 900.
- **Ladder** (`sol2-*`, traps A): one vertical column of ten discs, x = 480, y = 130 + 78·k for k = 0…9 (832 at the bottom), disc radius 32, top = most wins. The number inside is the win count. Flip arcs bulge out on the left (x ≈ 300). Rows and the counter on the right from x = 760. Variant ladder: eight discs, y = 170 + 90·k (800 at the bottom), radius 34.
- **Counter chip** "odd teams: N" on the ladder scenes.

## Never show before
- 45 (or 90): `sol1-count[1]` for 90, `[2]` for 45. In the intro the total is a "?".
- "10 is impossible" or a red strike on 10: `sol1-parity[4]`. The word "odd total": `sol1-parity[3]`.
- 9 as the answer, or choice D lit: `sol1-build[6]`. `sol1-parity[4]` shows only "at most 9". Before that 9 is only a choice chip, "9 games each" and "9 others".
- The win lists after flips: only on their own lines. Counter goes 5, then 7, then 9; never tween it through 6 or 8 (they can't happen), so swap the digit in one step together with both discs.
- Variant: 28 at `variant-a[0]`; "8 teams" as an answer, only at `variant-a[5]`; eight violet discs only from the end of `variant-a[4]`.
- Maths ≥ 48 px, stage above y ≈ 860, rows end before x ≈ 1880.

## Scenes
**intro** (≤ 8 s). Frame 0: the ten blank discs with faint chords, scoreboard on the right "Games played: 0". L1: a second row "All wins added up: ?" and the "?" pulses. Do not fill it in.

**question**. Full prompt card on the right and the ten discs on the left from the first frame of the scene. L0 underline "every two teams play once", chords brighten. L1 underline "no game ends in a tie". L2 highlight "largest possible number of teams with an odd number of wins". L3 chips A–E light in turn: 5, 6, 8, 9, 10. L4 name line, nothing new.

**asked**. L0: one disc's 9 chords glow, "9 games each", then the row 0 1 2 3 4 5 6 7 8 9 of small discs. L1: 1, 3, 5, 7, 9 in that row turn violet; goal chip "as many ODD win counts as possible".

**try1**: `<Countdown seconds={5}>`, prompt and choices visible.

**sol1-count** (chapter). L0 ten discs and chords. L1 one team's 9 chords glow, "10 × 9 = 90". L2 one chord glows from both ends with "counted twice"; "90 ÷ 2 = 45 games". L3 that chord becomes an arrow and drops one token "1 win". L4 "win count 1 + win count 2 + … + win count 10 = 45", 45 in a green box that stays on screen until the end of `sol1-build`.

**sol1-parity**. L0 ten violet discs with "?" in five pairs (2 per column). L1 two block pictures: an odd number = pairs of dots plus one extra (use 5 = 2 + 2 + 1 and 3 = 2 + 1); the two extras slide together and make a new pair. L2 "odd + odd = even"; the five pairs each get the label "even". L3 "even + even + even + even + even = even", next to "45 is odd", then a red ≠ between them. L4 chip 10 struck red; "at most 9".

**sol1-build**. Circle figure. L0 pill "Can 9 really happen?". L1 nine blank discs appear in the circle, then the tenth in the middle. L2 the top disc sends arrows to the next four clockwise (one by one), tally 4; then the same four-arrow fan steps round disc by disc, leaving faint arrows, each tally going to 4. L3 back on the top disc: "4 ahead" (its four arrows out) and "4 behind" (four arrows in, muted); other arrows stay faint. L4 circle arrows dim to 0.15, nine arrows go in to the middle disc; "4 + 1 = 5" and all nine discs turn violet with 5. L5 the middle disc shows 0 (even style); "9 × 5 + 0 = 45" with a green tick against the 45 box. L6 chip D: 9, light confetti, chime at the END of the line.

**sol2-ladder** (chapter). L0 ten blank discs in the ladder. L1 the top disc's arrows go down to all nine, then the second disc's to all eight, the rest quickly. L2 numbers 9, 8, 7, 6, 5, 4, 3, 2, 1, 0 fill from the top. L3 9, 7, 5, 3, 1 turn violet; counter "odd teams: 5".

**sol2-flip**. L0 a side card: two generic discs, arrow winner to loser, the arrow turns round. L1 on the card "−1" and "+1"; under it "odd ↔ even" for both. L2 discs 8 and 6 glow, arc 8 → 6 flips, 8 − 1 = 7 and 6 + 1 = 7, both turn violet; counter 7. L3 discs 4 and 2: 4 − 1 = 3, 2 + 1 = 3; counter 9. L4 the ladder reads 9, 7, 7, 7, 5, 3, 3, 3, 1, 0; the 0 disc is outlined "still even". Discs keep their places.

**sol2-never**. L0 pill "flip every game that is different → any results"; ladder small on the left. L1 three cards: "2 even teams → +2", "2 odd teams → −2", "1 odd, 1 even → 0". L2 number strip 0…10: start at 5, hops of 2 land on 1, 3, 5, 7, 9 (violet); 10 struck red. L3 two tip cards: "Add the wins → what can't happen", "Flip games → build what can".

**traps** (chapter). The 45 box stays top right. Each choice gets a card, struck red after its line. Word the stories as "what you'd get if…".
- L0, E: "10 odds → even total" ≠ 45.
- L1, A: "10 ÷ 2 = 5" and the small ladder with 5 violet discs; it can happen, but it isn't the largest. No red cross on the ladder, only on "largest".
- L2, B: "6 odds → even", "4 evens → even", "even + even = even" ≠ 45.
- L3, C: "8 odds → even", "2 evens → even", "even + even = even" ≠ 45.

**variant-q** (chapter). Eight blank discs in an octagon and the new card. L0 "8" highlighted in amber, "every two teams play once, no ties". L1 the question line. No choices.

**try2**: `<Countdown seconds={5}>`, variant card visible.

**variant-a**. L0 "8 × 7 = 56", "56 ÷ 2 = 28 wins". L1 "28 is even" and "8 odds → even total" with a neutral "possible?" tag, no tick yet. L2 the eight-disc ladder 7, 6, 5, 4, 3, 2, 1, 0. L3 discs 6, 4 bracketed as one pair and 2, 0 as another. L4 arc 6 → 4 flips: 5 and 5; arc 2 → 0 flips: 1 and 1. Both discs of a pair turn violet with their new numbers. L5 ladder 7, 5, 5, 5, 3, 1, 1, 1, "sum = 28" with a tick; badge "8 teams", chime at the END of the line.

**recap** (chapter). L0 card "1. Total: odd or even?". L1 card "2. Build an example". L2 `SignOff`. The chapter must last ≥ 10 s after TTS; raise the hold if not.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "No Ties Allowed" at 96 px, "Allowed" in red. Figure: the ten-disc 10-gon with all chords, big; every disc shows "?" and none is coloured by parity. No 45, no win numbers, no choices, no circle-of-nine figure.
