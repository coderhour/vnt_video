# Builder brief: 2026-12-21-five-digits-make-twenty

Question `amc_practice_amc10_number_theory_template:c1-703` (AMC 10, level 5). Answer **5631 = choice C**.
Choices on screen: A 5601, B 5621, C 5631, D 5641, E 10,626. `verify.py` asserts every number below.
Hook pattern: surprise. Sign-off: "Keep that pencil moving!" (`<SignOff text="Keep that pencil moving!" />` on the last recap line).
Title: "Five Digits That Add to 20: How Many? | AMC 10 Counting". Thumb hook: "Think It's 5621?".
(Title pairs considered: Five Digits That Add to 20 / Think It's 5621? [chosen: search words + a real trap];
Subtract the Bad Ones... Still Wrong? / Digits Sum to 20 [runner-up: curious but no search words];
Under 100,000, Digits Add to 20 / Removed Twice!; 20 Marbles, 5 Jars, 1 Sneaky Overlap / Digits Add to 20?;
Digit Sum 20, Up to 5 Digits / Too Many Thrown Out.)

## Core visual: five digit jars
Five tall jars side by side (x centres ~ 460, 680, 900, 1120, 1340; tops y≈300, bottoms y≈700), each labelled below
with its digit slot (ten-thousands ... ones is NOT needed; label them jar 1..5 only where narration says "jar one/two").
A dashed red "9" line on each jar marks the top a digit may reach (capacity 9 marbles). Marbles = small circles stacked
in the jar (2 columns). Under the jars, the digit string in big type (≥ 64 px), e.g. `0 9 9 2 0`.
A marble above the line (10th and up) turns red. Keep the jar row above y≈760, captions own the bottom.
Same jar row is reused in sol1, sol2, variant (4 jars there) for continuity.

Global rules:
- Never show 5631 (or "C" highlighted) before sol1-answer line 2. 5621 may appear in sol1-overflow line 7, but with a
  yellow "?" / "not done" tag, never a green check.
- Never show 592 before variant-answer last line.
- 10,626 appears in sol1-jars line 5 as "all fills" (it is choice E: no green styling).
- Every spoken number is on screen at that moment.

## Scenes
**intro** (L1-2, ≤ 8 s): from frame 0 the five jars with 20 marbles; L1 a big red "throw out the bad cases..." pile:
show a stack of crossed-out fills with one card crossed TWICE (two red X). L2: the prompt "digits add up to 20" + `□□□□□ → 20`.
**question**: full question card by ~8 s: "How many positive integers less than 100,000 have digits that add up to 20?"
Choices row A–E appears with L4–L6 (A,B on L4; C,D on L5; E on L6). L1 = shared name line.
**asked**: L1 highlight "less than 100,000" → "at most 5 digits". L2: `9920 → 9 + 9 + 2 = 20` (show 0 + 9 + 9 + 2 + 0 only in sol1-pad).
**try1**: pause card, `<Countdown seconds={5}>`, question still visible.
**sol1-pad**: L1 numbers padded with grey leading zeros: `9920 → 09920`, also e.g. `875 → 00875` (8+7+5=20, check) as a second example
(optional, silent). L2: `0 9 9 2 0` with sum 20 under it.
**sol1-jars**: L1 jars + 20 marbles drop in (filled as 0,9,9,2,0 to match). L2 morph: the marbles go into a row of 20 circles with
4 vertical dividers between them (show for 0,9,9,2,0: divider at the very start, then 9, 9, 2 marbles, divider at the end).
L3 "24 spots" counter: 20 + 4 = 24; the 4 divider spots glow; "order doesn't matter" note.
L4 `\dfrac{24\cdot23\cdot22\cdot21}{4\cdot3\cdot2\cdot1}`. L5: the 24 on top and the 4·3·2·1 = 24 on the bottom both strike out
(`\cancel` both), leaving `23·22·21 = 10626` and label "all fills".
**sol1-overflow**: L1 the red 9-line pulses on every jar. L2 jars fill 12,3,5,0,0: jar 1 has 3 red marbles above the line; string `12 3 5 0 0`
with "12" in red. L3 put 10 red marbles into jar 1 at once (labelled "+10 first"). L4 10 more marbles, 4 dividers, "14 spots" (10 + 4 = 14).
L5 `\dfrac{14\cdot13\cdot12\cdot11}{24} = 1001`. L6 `5 × 1001 = 5005` (each jar flashes once). L7 `10626 − 5005 = 5621 ?` with the "?" tag.
**sol1-twice** (the aha, the one strong motion beat): L1 jars 10,10,0,0,0. L2 a red X stamps on it from "jar 1 overflows" pile,
then a SECOND red X from "jar 2 overflows" pile (two piles of cards: "jar 1 over: 1001", "jar 2 over: 1001", the same card in both).
L3 counter "removed 2×, should be 1×" → green "+1 back". L4 the two jars full at exactly 10, others empty. L5 `\dfrac{5\cdot4}{2} = 10`
(list the 10 pairs as small chips 12,13,14,15,23,24,25,34,35,45 if room). L6 three jars ×10 = 30 > 20, crossed out.
**sol1-answer**: L1 `5621 + 10 =`; L2 `5631` big, choice C highlighted green, chime at END of L2.
**sol2**: a two-box bin "bad fills": left box "exactly 1 jar over", right box "exactly 2 jars over".
L3 right box = 10. L4 left: jar 1 gets 10, `1001`. L5 the 4 fills `10 10 0 0 0`, `10 0 10 0 0`, `10 0 0 10 0`, `10 0 0 0 10` slide out
to the right box (they are the two-jar ones). L6 `1001 − 4 = 997`, `997 × 5 = 4985`. L7 `4985 + 10 = 4995`.
L8 `10626 − 4995 = 5631` green check. L9 tip card "Overlaps slippery? Sort bad cases into kinds."
**traps**: trap cards, red: E `10626` = all fills (12 3 5 0 0 shown with red 12); B `10626 − 5005 = 5621` "forgot add-back";
D `5621 + 10 + 10 = 5641`; A `5621 − 10 − 10 = 5601`. L5: the 10,10,0,0,0 card with two red X and one green "+1": "removed 2×, back 1×".
**variant**: "Positive integers less than 10,000 with digits adding to 21?" 4 jars. **try2** pause 5 s.
**variant-answer**: L1 4 jars, `21 + 3 = 24` spots. L2 `\dfrac{24\cdot23\cdot22}{6} = 2024`. L3 jar gets 10, 11 left, `11 + 3 = 14` spots,
`\dfrac{14\cdot13\cdot12}{6} = 364`. L4 `4 × 364 = 1456`. L5 jars 10,10,1,0 then the spare marble steps jar to jar (4 spots).
L6 `6 × 4 = 24` (6 = 4·3/2 pairs). L7 `2024 − 1456 + 24 =`. L8 `592` green, chime at end.
**recap**: L1 "count all → remove digits past 9"; L2 "removed twice → add back once" with the 10,10,0,0,0 card; L3 SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's 5621?" at 96 px, "5621?" in red (`#ef4343`). Figure: the five jars, big, with the red 9-line,
filled 10,10,0,0,0 (two jars overflowing, red marbles above the line) and `□□□□□ = 20` above them. No 5631, no choice row, no captions.
