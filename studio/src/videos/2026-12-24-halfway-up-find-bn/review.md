# Review: 2026-12-24-halfway-up-find-bn

Maths clean: 2√7 and variant 2√13 agree with verify.py and every scene; each trap is true as spoken. No answer leak, no sibling leftovers (no parallelogram names, numbers or labels).
words.json: the bunched "M so first" (sol1-height L1) drives no cue; the scene uses the "A" of "A M" (frame 89), inside its audio segment.

1. MUST traps start: about 1.4 s of empty screen before the first card. Fix: card and figure from frame 0, the 2√3 chip on its word.
2. MUST sol2 L4: the row "BP = 4 ÷ 2 = 2" is up only 0.8 s. Fix: KB and BP rows stay until "So K P squared" in L5 (they feed 4² − 2²).
3. MUST question L2: "every side is eight" is only a 1.7 s glow, 8 is on AC alone and the drawn triangle looks tall, so "equal" is not clear. Fix: glow until "midpoint" (2.6 s) and a row AB = BC = CA under the card, kept in asked. No 8 on BC (it would work as a ruler).
4. MUST sol1-height, sol2, variant-answer: triangle fills and highlights fade out fully before the next fades in (blink). Fix: overlap them.
5. NICE sol1-height L5: 2√3 label touches the double tick on NM. Fix: move it right and down.
6. NICE question L3: BN glow lasts under 1 s. Fix: hold it into the choices line.
7. NICE intro: the amber dot touches the B label. Fix: move the label left.
8. NICE unused helper and colour in Composition.tsx. Fix: delete.
9. NICE traps 2√5: the step from 20 to 2√5 is not written out. No clean room in the card, and sol1 just showed the same step with 28.
10. MUST every scene cut: the letters, the 8, the ticks and the question card fade out and back in on a figure that stays (seen at frame 174). Fix: they start fully visible; only the first card and choice row fade in.
11. NICE trap cards: N nearly touches side AC in the small figures. Fix: lower it.

## Fixed
1. done: first trap card and figure from frame 0; the chip appears on "two".
2. done: KB and BP rows stay until "So" in L5 (about 4 s).
3. done: glow until "midpoint"; row AB = BC = CA in question and asked.
4. done: fills, highlights and the moving 8 overlap by 9 frames.
5. done: label moved to (656, 650) in sol1-height and sol1-answer.
6. done: glow held 45 frames into L3.
7. done: B label moved left in the intro.
8. done: `side` and `BLU` deleted.
9. left as is (reason above).
10. done: checked on the first frame of the scenes that keep the figure.
11. done: N lowered in both small figures.
