# Build brief: 2026-12-28-four-fractions-quartic-roots

Question `amc_practice_amc10_algebra_template:c3-003` (AMC 10, level 5). Answer **D = 14/11** (index 3). Variant answer **9/8**.
Parent: `2026-12-15-mirror-quartic-roots` (r/(r²+1) over a palindrome quartic). App-only: stills, no video.mp4 render.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px (`\dfrac`), badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END
of each reveal line. The bank has no figure.

Prompt (verbatim): "Let \(r_1, r_2, r_3, r_4\) be the four complex roots of the polynomial \(x^4 - 4x^3 + 7x^2 - 6x + 1 = 0\). What is the value of
\[\sum_{i=1}^4 \frac{1}{r_i^2 - 2r_i + 5}?\]"
Choices: A \(\frac{7}{11}\), B \(\frac{10}{11}\), C \(\frac{12}{11}\), D \(\frac{14}{11}\), E \(\frac{18}{11}\).

## What differs from the parent
- Reuse: question card, four fraction tiles, equation rows, trap cards, variant and pause layout.
- Remove: palindrome chips and mirror arcs, the 3x3 box, factoring, u = x + 1/x, "divide by x²", the r / 1/r number line, whole-number u values.
- Here u = x² − 2x. The u values are irrational, so they are only ever shown as u₁ and u₂. Two of the four roots are not real.
- Solution 2 is new: v = the whole bottom. Every trap story and the variant are new.

## Not on screen too early
- u, or a highlight of 3x² − 6x, not before sol1-group. The pair tree not before sol1-group L6.
- 7 not before sol1-add L5, 11 not before L7, 14/11 as the answer (tick, D) not before L8. All may sit in the choice row, unmarked.
- Variant: v² − 9v + 16 not before variant-answer L3, 9/8 not before L4.

## Colours
u₁ and its two roots green `#0cc281`; u₂ and its two roots purple `#7b61ff`; traps red `#ef4343`.

## Scenes
- **intro**: equation on top from frame 0. Below it a horizontal number line with four dots to scale: two on it at 0.214 and 1.786, two off it at
  (1, 1.272) and (1, −1.272). Scale 160 px per unit, x = 1 at px 960, line at y = 600: dots (834, 600), (1086, 600), (960, 396), (960, 804).
  No numbers and no r labels on the dots, all one colour. L0 the two off the line pulse, tag "not real". L1 four empty tiles 1/▢ with plus signs at the right.
- **question**: L1-L2 equation, terms lit as read. L3 "4 complex roots r₁, r₂, r₃, r₄". L4 the sum. L5-L6 choices as read.
- **asked**: L0 the sum opens into four tiles \(\dfrac{1}{r_i^2-2r_i+5}\). L1 small note \(\sqrt{-1}\) allowed, "same algebra rules". L2 box r² − 2r in one tile and put
  a "?" over the equation (do not mark where the piece is).
- **sol1-group**: L0 \(u = x^2-2x\). L1 \(u^2 = x^4-4x^3+4x^2\). L2 the equation with \(7x^2\) split as \(4x^2+3x^2\): first three terms boxed, \(3x^2-6x+1\) left over.
  L3 \(3x^2-6x = 3(x^2-2x) = 3u\). L4 \(u^2+3u+1=0\). L5 u₁ green, u₂ purple. L6 \(x^2-2x-u_1=0\), "quadratic: 2 roots". L7 a tree: u₁ to two root dots, u₂ to
  two root dots (labels "root", not r₁...r₄, since the question fixes no order).
- **sol1-add**: L0 \(\dfrac{1}{r^2-2r+5}=\dfrac{1}{u+5}\), two green and two purple tiles. L1 \(2\left(\dfrac{1}{u_1+5}+\dfrac{1}{u_2+5}\right)\), kept on screen to the end.
  L2 \((u-u_1)(u-u_2)=u^2-(u_1+u_2)u+u_1u_2\). L3 light the middle coefficient, then the last term. L4 line it up over \(u^2+3u+1\): \(u_1+u_2=-3\), \(u_1u_2=1\).
  L5 first the row \(\dfrac{(u_1+5)+(u_2+5)}{(u_1+5)(u_2+5)}\), then top \(-3+10=7\). L6 \(u_1u_2+5(u_1+u_2)+25\). L7 \(1-15+25=11\).
  L8 \(2\cdot\dfrac{7}{11}=\dfrac{14}{11}\), `Answer` D, chime.
- **sol2**: L0 the whole bottom boxed. L1 \(v=x^2-2x+5=u+5\), \(u=v-5\). L2 \((v-5)^2+3(v-5)+1=0\). L3 \(v^2-10v+25\). L4 \(3v-15\), then \(+1\).
  L5 \(v^2-7v+11=0\). L6 \(v_1+v_2=7\), \(v_1v_2=11\). L7 \(\dfrac{1}{v_1}+\dfrac{1}{v_2}=\dfrac{v_1+v_2}{v_1v_2}=\dfrac{7}{11}\). L8 \(2\cdot\dfrac{7}{11}=\dfrac{14}{11}\).
  L9 two cards: "name the piece: u" and "name the whole bottom: v".
- **traps**: L0 card A \(\dfrac{7}{11}\). L1 the pair slides in a second time. L2 card B \(\dfrac{5+5}{11}\). L3 card C \(2\cdot\dfrac{6}{11}\), with \(-3+10=6\) struck red.
  L4 card E \(2\cdot\dfrac{-1+10}{11}\). L5 \(u_1+u_2=-3\) in green.
- **variant**: L0-L1 \(x^4+4x^3+9x^2+10x+2=0\), lit as read. L2 \(\displaystyle\sum\dfrac{1}{r^2+2r+7}\) over its four roots.
- **variant-answer**: L0 \(u=x^2+2x\); \(u^2=x^4+4x^3+4x^2\), left over \(5x^2+10x+2=5u+2\); \(u^2+5u+2=0\). L1 \(v=u+7\), \(u=v-7\). L2 \((v^2-14v+49)+(5v-35)+2=0\).
  L3 \(v^2-9v+16=0\), sum 9, product 16. L4 \(2\cdot\dfrac{9}{16}=\dfrac{18}{16}=\dfrac{9}{8}\), chime.
- **recap**: L0 \(x^4-4x^3+7x^2-6x+1\) shrinks to \(u^2+3u+1\). L1 "sum and product" and the tree, "2 roots each". L2 `<SignOff text="Happy solving!" />`.

## Traps in one line each
A 7/11: pair counted once · B 10/11: top only 5 + 5, not doubled · C 12/11: −3 + 10 taken as 6 · E 18/11: −1 + 10 on top instead of −3 + 10.

## Thumb
Chip "AMC 10 Practice", hook **"Two Aren't Real"** ("Real" red). Figure: the intro's number line with two dots on it and two off it, the equation above.
No u, no choices, no 14/11.

## As built
Scenes follow the plan. Layout notes: intro tiles sit at the right (x 1265-1825); sol1-group clears its working rows at L4 and the tree appears at L7;
sol1-add moves the sum/product facts to a right column at L5 and clears the rows at L8; sol2 clears everything at L7 (and again at L9 for the two cards);
all reveals are keyed to words.json (`wf` / `sq`).
After review: the question card (equation, roots, sum, choices) is on screen from the scene's first frame and each part lights up as it is read; `asked` also keeps the
equation and the choices; the variant's badge sits at the lower right; the recap tree opens both pairs at "count".
