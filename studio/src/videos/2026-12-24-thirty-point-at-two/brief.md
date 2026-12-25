# Build brief: 2026-12-24-thirty-point-at-two

App-only AMC 8-style explainer, `amc_practice_amc8_mock_test_template:c2-800` (Level 4). NEAR: `2026-11-16-knights-liars-line` is only the same topic.
Same K / L tokens as the sibling `2026-12-24-five-blame-both-neighbors`, but the sentence looks ONE way (clockwise) here.
Answer **10 (choice C, index 2)**. Variant answer **6**. Lines are 0-based.

Prompt (verbatim): "Thirty people stand in a circle. Each is either a knight, who always tells the truth, or a liar, who always lies. Each person says, "The next two people clockwise from me are both liars." How many knights are in the circle?"
Choices: A 5, B 9, C 10, D 15, E 20.

## Figure
Circle of 30 small tokens, 12° apart, seat 1 at the top, clockwise. Knight = violet #7b61ff "K", liar = orange "L", unknown = grey "?".
A zoomed strip of 7 tokens (left to right = clockwise, arrow above) carries the reasoning; the full circle stays small beside it.

## Scenes
- intro: 30 grey tokens, arrows from each to the next two sweep round.
- question: L1 circle; L2 legend K / L; L3 the bubble, one token points at the next two; L4 "knights = ?"; L5 choices one by one.
- asked: L0 clockwise arrow round the circle, two tokens ahead glow, then "knights = ?".
- try1 / try2: PauseCard, 5 s, question card still visible.
- sol1-rules: L1 tile "K → L L"; L2 tile "L → at least one K", with K L, L K shown; L3 all 30 L, bubbles turn true, red, crossed.
- sol1-walk (strip): L0 K L L ? ? ? ?; L1 bracket from the first L over the next two; L2 the fourth token becomes K; L3 K L L K L L K, then the full circle fills in clockwise; L4 bracket from the second L, its next is K.
- sol1-answer: L0 arcs round groups of three; L1 "30 ÷ 3 = [ ]"; L2 10; L3 choice C ticks.
- sol2: L0 window of three slides on grey tokens; L1 K L L; L2 L then ? ?; L3 "L K K" crossed; L4 window slides along the filled circle, counter always 1; L5 ten arcs, 10 x 1; L6 "When to use it" pill.
- traps: L0 E 20 L tokens light; L1 D K L K L...; L2 bracket from a K reaches a K, red; L3 A K L L L L L; L4 three L in a row, the first one true, red; L5 B nine arcs, the tenth dashed then filled.
- variant: 24 grey tokens, 15° apart, one points at the next three. variant-answer: L0 K L L L; L1 bracket from the first L over three; L2 fifth token K; L3 arcs of four, "24 ÷ 4 = [ ]"; L4 6.
- recap: L0 strip K L L K L L; L1 arcs run round, then SignOff "Bye for now!".

## Not on screen before
Any K or L token in the circle, or arcs of three, before sol1-rules L3 / sol1-answer L0 (filled circle from sol1-walk L3, without a counter); 10 (outside the choice row) before sol1-answer L2; variant pattern before variant-answer, 6 before L4.

## Traps
A 5: 30 ÷ 6 (bank). B 9: one less than 30 ÷ 3 (bank). D 15: half the people (bank). E 20: the liars (bank).

## Thumb
Hook "Next Two? Liars!". Figure: ring of grey "?" tokens, one of them pointing at the next two. No K or L tokens, no arcs.
