# Review: 2026-12-24-papaya-as-apart

Re-solved by brute force before opening the scenes: PAPAYA 12 (B), A spots {135, 246, 146, 136} with 3 rows each; BANDANA 120.
Reworded lines recomputed against HEAD: sol2 line 2 (spare last = 1 3 5, spare first = 2 4 6) and variant-answer line 1 (24 / 2 = 12) say the same true maths.
verify.py: only two asserts were added since HEAD, none dropped.

1. MUST traps D: `6 × 4 = 24`, "6 letter rows × 4 gaps" and `12 × 2 = 24` are never spoken, give two stories, and the last "= 24" is up 0.8 s. Show one idea: PAPAYA twice, the painted P's swapped, "same row, counted twice".
2. MUST sol2 line 5: "3 open spots" sits on top of the "4 sets" chip. Move them apart.
3. MUST sol2 line 5: "= 12" and "same 12" are up 1.5 s. Hold the picture into line 6 until the second "when".
4. MUST variant-answer: "12 rows" and "10 choices" chips overlap. Move them apart.
5. MUST variant-answer line 1: "24 ÷ 2 = 12" is up 0.8 s. Hold it until "three gaps" in line 2.
6. MUST sol1-gaps line 2: the "same gap: they touch" counterexample is up 1 s. Bring it in on "no two" and hold it to the end of the line.
7. MUST asked line 1: the AAPPYA row and its cross touch the caption. Move both rows up.
8. MUST intro and all trap cards: the "How many ways?" chip and the card border nearly touch the caption. Move up / shorten.
9. NICE sol2 line 5: the Y steps alone, the other two open spots stay blank. Fill them with P, so each step is a real row, and step slower.
10. NICE question: "no" jumps to the next line when the highlight turns bold. Keep the phrase on one line.
11. NICE variant-answer: "= 24" is red though the sum is true. Ink.
12. NICE choice chips touch their neighbours when they pulse or turn green. Smaller scale.
13. NICE operators sit tight against the next number ("4 ×3"). Even spacing.
14. NICE variant: the "7 letters" chip is tight on the text below. Move up.
15. NICE thumb: the red box touches the P tile. Wider tile gap.

## Fixed

1. D card: PAPAYA twice with the green / amber P's swapped, "two different P's?", "Same row, counted twice!" (about 2 s, card held until "C"); no equation. verify.py asserts it: 24 painted rows, each true row exactly twice.
2. Chips at y 330 and 450, no overlap.
3. Finished picture held until the second "when": "= 12" up 3.4 s.
4. Chips at y 565 and 685.
5. "24 ÷ 2 = 12" held to "three" in line 2 (1.9 s); the "12 rows" chip stays on after it.
6. Counterexample lands on "two" and stays to "them" (2.7 s); the cross sits above the tiles.
7. Rows at y 620 and 742.
8. Intro moved up; trap cards 30 px shorter.
9. Y steps AYAPAP, APAYAP, APAPAY, about 1 s each (asserted in verify.py).
10. Highlighted phrases no longer wrap in the middle.
11. "= 24" in ink.
12. Pulse 1.05, green chip 1.04.
13. Even spacing in every split equation.
14. "7 letters" moved up 20 px.
15. Thumb tile gap 24.
