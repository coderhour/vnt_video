# Build brief: 2026-12-24-halfway-up-find-bn
Question `amc_practice_amc8_geometry_template:c1-511`. Answer **2√7** (index 4). Variant (AB = AC = 10, BC = 12) **2√13**. New script (NEAR; format from 2026-11-29-corner-to-midpoint-cut).

Prompt (verbatim): "Triangle \(ABC\) is equilateral with side length \(8\). Point \(M\) is the midpoint of \(BC\), and \(N\) is the midpoint of \(AM\). What is \(BN\)?"
Choices in order: 2√3, 2√5, 2√6, 3√3, 2√7.

## Rules for every scene
- The figure uses letters, so the choice chips show VALUES only (no A-E labels anywhere). The narration names choices by value.
- Badge "AMC 8-style · Level 4". Prompt card and choice row are on screen from question L1 ("Hi, I'm Vantee.").
- Shown == said: a new number appears on the line that says it. Numbers at least 48 px, KaTeX rows at least 56 px, fractions with \dfrac.
- Lead-in lines before a reveal show the sum WITHOUT its result; the result lands on the reveal line, chime at the line's end.
- Traps: red #ef4343 card per wrong value, voiced card bright, others dim. Correct: #21c45d. Line numbers are 1-based in each scene.

## Figures (px, y down)
OFF-SCALE figure for intro, question, asked, try1: A (560,180), B (280,740), C (840,740), M (560,740), N (560,460). Label "8" on AC ONLY (as in the bank), small note "not to scale". The AC ruler then reads BN as 5.06, nearest 3√3, not the answer (asserted). BC would read closer to the answer, so never write 8 on BC or 4 on BM here; say "every side is eight" with matching single ticks on AB, BC, CA.
TRUE figure from sol1-legs L1 on (short morph): A (560,186), B (240,740), C (880,740), M (560,740), N (560,463); 80 px per unit.
Colors: BN green #0cc281 thick; triangle BMN pale green; triangle ABM pale purple #7b61ff; K, P and KP orange #f59e0b.
Do not show before their lines: right angle at M (sol1-legs L2), 4 (sol1-legs L4), 48 (sol1-height L3), 4√3 (L4), 2√3 as NM (L5), 28 (sol1-answer L3), 2√7 as the answer (sol1-answer L5), K and P (sol2), 6, 8, 4, 52, 2√13 for the variant (variant-answer).

## Scenes
- intro: off-scale figure big; a dot climbs M to N, then BN glows with "?". No numbers.
- question: figure left, card right. L2 the 8 and the ticks, M pops; L3 N pops with double ticks on AN and NM, BN glows; L4 chips pulse in turn.
- asked: L1 M then N pulse; L2 BN with "?", the "not to scale" note pulses.
- try1: PauseCard, 5 s, card and chips visible.
- sol1-legs: L1 morph to the true shape. L2 AB and AC flash, right-angle square at M. L3 BMN fills, BN tagged "longest side". L4 row 8 ÷ 2 = 4, "4" on BM.
- sol1-height: L1 NM and AM glow. L2 ABM fills, 8 on AB, 4 on BM. L3 row 8² − 4² = 64 − 16 = 48. L4 48 = 16 × 3, AM = 4√3. L5 NM = 2√3.
- sol1-answer: L1 4² = 16. L2 (2√3)² = 4 × 3 = 12. L3 BN² = 16 + 12 = 28. L4 28 = 4 × 7, "BN ="; L5 2√7, chip green.
- sol2: clean true figure. L1 K on AB. L2 dashed level line K to N. L3 KP drops, right angle at P, KP and NM flash as equal. L4 KB = 4, BP = 2. L5 16 − 4 = 12, KP² = NM² = 12. L6 12 + 16 = 28. L7 pill "Skip a square root".
- traps: L1 (2√3) NM red. L2-L3 (2√5) rows "AM = 4?", 4 ÷ 2 = 2, 16 + 4 = 20 in red. L4 (2√6) and (3√3): rows (2√6)² = 24, (3√3)² = 27. L5 green row BN² = 16 + 12 = 28.
- variant: new flatter triangle, 10 on AB and AC, 12 on BC, N marked, BN "?", drawn B (240,700), C (840,700), A (540,300): true shape, no choices, so no ruler problem. try2: PauseCard 5 s.
- variant-answer: L1 BM = 6, right angle. L2 100 − 36 = 64, AM = 8, NM = 4. L3 36 + 16 = 52 = 4 × 13. L4 "BN ="; L5 2√13.
- recap: L1 BMN highlighted in the figure. L2 SignOff "See you at the next one!" on the second sentence.

## Traps
2√3 is NM; 2√5 takes AM = 4, NM = 2; 2√6 (24) and 3√3 (27) are simply too short, 28 is needed.

## Thumb
Hook "How Far Is N?". The off-scale figure with BN green and one "8" on AC. No right angle, no 4, no 2√7.

## As built (differs from the plan above)
- "Every side is eight": the three sides glow together (no ticks; a tick on BC sits on M). Double ticks on AN and NM stay.
- try1 / try2: smaller figures with the same proportions (off-scale k = 0.48; variant k = 0.625), card on top.
- sol1-height shows 48 = 16 x 3 and AM = sqrt(16 x 3) = 4 sqrt 3; sol1-answer and variant-answer show sqrt(4 x 7) and sqrt(4 x 13) the same way.
- sol2 ends its sums with BN = 2 sqrt 7. Variant reveal line reworded to "So the length of B N is" (the voice check misheard "So B N is").
- After review: a row AB = BC = CA sits under the card in question and asked (no 8 on BC: it would work as a ruler); the first trap card opens with its figure, chip on its word; KB and BP rows stay into sol2 L5.
