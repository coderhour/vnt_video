# Brief: 2026-12-24-nine-person-handshakes

AMC 8-style, question `amc_practice_amc8_number_theory_template:c1-853` (difficulty 4). Answer **4** (choice C, index 2). Variant answer **12**.
Prompt (verbatim): "At a party of \(9\) people, each person shakes hands with exactly \(k\) of the others. Which of these could be \(k\)?"
Choices: 1, 3, 4, 5, 7.
Parent: none (NEAR). Hint `2026-11-30-five-couples-split` is a different problem.

## Global rules
- `narration.json` and `verify.py` are the contract. "L2" = 1-based line in the scene (`at()` is 0-indexed). Stage above y = 860 of 1920x1080.
- Everything here is a fresh drawing: no scene is reused from another video, except the standard pause card, choice row and sign-off card.
- Before the pause (intro, question, asked, try1): no method, no count, no tick on a choice. Pause cards: `Countdown seconds={5}`.
- Choice row in bank order. The tick and the highlight come only on the reveal line. Traps red #ef4343, correct green #21c45d.
- Numbers at least 48 px. A number appears on the line that says it, never earlier. Badge text: "AMC 8-style".

## Scenes
People = round name-free tokens on a circle (nine, evenly spaced, one at the top). Handshake = a line between tokens. Ana and Ben are two labelled tokens.
- intro: nine tokens appear, a few hands wave. No lines.
- question: prompt card; L3 one token glows with "k others"; L4 choice row.
- asked: L1 one token, the eight others light up: "k of these 8". L2 every token gets a "k" badge.
- sol1-count: L1-L2 nine k badges add up: 9 x k. L3 Ana and Ben shake: a +1 pops over each. L4 "1 handshake = 2 counts", "total is even".
- sol1-parity: L1 9 x k = even. L2 odd x odd = odd. L3 cross out 1, 3, 5, 7. L5 reveal 4.
- sol1-build: L1 circle of nine. L2 each token joined to the two nearest on each side (steps of 1 and 2 round the circle); show one token's four lines first, then all. L3 9 x 4 = 36, 36 / 2 = 18.
- sol2: table k | 9 x k | half. L3-L4 rows 1 (9), 3 (27), 5 (45), 7 (63), the half column shows a cracked hand, no decimals. L6 row 4: 36, 18. Keep row 4 empty until L6.
- variant: a party with a "?" for the crowd and a "5" badge on one person; choices 7, 9, 12, 15.
- variant-answer: L1 people x 5. L2 even. L3 cross out 7, 9, 15. L4 reveal 12. L5 circle of twelve: steps of 1, 2 and the opposite person (step 6).
- recap: one handshake with two +1 marks; "odd crowd, same odd number: impossible".

## Traps
- A 1 (L1): four pairs and one lonely token.
- B 3 (L2): four tokens all joined (3 each) work; with nine, 9 x 3 = 27, odd.
- skips (L3): a dashed red line between Ana and Ben, +1 skip on both.
- E 7 (L4-L5): 8 - 7 = 1 skip each; dashed pairs, one token left over.
- D 5 (L6): 8 - 5 = 3 skips each; 9 x 3 = 27, odd.

## Must not be on screen early
4 as the answer, the circle with four lines at each token, "even", or 18 before the pause. The lines drawn in the question may not give every token the same count.
No answer 12 or circle of twelve before variant-answer L4.

## Thumb
Hook: "Can Everyone Match?" Figure: nine tokens in a circle, one pair shaking hands, a big "k = ?" in the middle. No full handshake graph.

## As built
- Narration: the two `asked` lines lost the spoken "k" (TTS said "kay"/"cause"): "same count." / "a number that can really happen".
- sol2 table: columns k | 9×k | 9k ÷ 2 (cracked-hand icon for odd rows), rows appear when spoken, k=4 row green on "passes".
- traps: A and E use a row of nine tokens; B a party of four (K4) + 9×3=27; skips = Ana/Ben dashed line; D a ring of nine with 3 dashed skips and 8 - 5 = 3.
- intro: a plain "?" (k comes in the question). variant: a "5" token and the five people it shakes with, "? people in all"; variant-answer ends with a circle of twelve (steps 1, 2 and 6).
- recap: two tokens with two +1; ring of nine with "k" tokens and "impossible"; sign-off starts 40 % into the last line.
