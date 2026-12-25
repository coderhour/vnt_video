# Builder brief: 2026-12-25-product-past-two-point-nine

Question: `amc_practice_amc10_algebra_template:c2-037` (AMC 10-style, level 4)
Prompt: What is the smallest positive integer \(n\) for which \[\left(1+\frac{2}{1\cdot4}\right)\left(1+\frac{2}{2\cdot5}\right)\left(1+\frac{2}{3\cdot6}\right)\cdots\left(1+\frac{2}{n(n+3)}\right)>\frac{29}{10}?\]
Core trick: 1 + 2/(k(k+3)) = (k+1)(k+2)/(k(k+3)), so the product telescopes to 3(n+1)/(n+3); then solve a strict inequality.

Choices A 29 | B 57 | **C 58** (correct) | D 59 | E 87. Variant (1 + 4/(k(k+5)), product **at least** 9/2): **35**. `verify.py` asserts every number. 58 lines.
Line refs = `scene[i]`, 0-based. Hook pattern: **trap-first** (as assigned). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. In meta.json replace the line `CHAPTERS` with the chapter lines from tts.py.
`narration.json` has a `captions` map that shows fractions as maths; if TTS forces a reword of a line, update its key there too.
Related, not duplicates: `2026-12-14-eighteen-brackets-product` (gap 2, perfect-square tops, evaluate at 18), `2026-12-01-triangle-fraction-chain`, `2026-12-24-ninety-nine-cube-fractions` (evaluate a product). New here: finding the first n past a target, the strict sign, and the gap method.

Title + thumb pairs considered:
1. **"How Many Brackets to Beat 2.9? | AMC 10 Telescoping Product" (59) + "Think it's 57?"** (chosen)
2. "Multiply Until You Pass 2.9 | AMC 10 Telescoping Product" + "So Close to 3!"
3. "This Product Creeps Toward 3 | AMC 10 Algebra" + "When Does It Pass?" (gives the limit away)
4. "One Tiny Symbol Changes the Answer | AMC 10 Algebra" + "Not 57!" (names no maths)
5. "When Does This Product Pass 29/10? | AMC 10 Algebra" + "57 or 58?" (shows the answer: rejected)
Chosen over #2: it is a real question with a number in it, and 57 is the bank's own trap.

## Global rules
- 58 appears only as the neutral choice chip before `sol1-solve[4]`; never highlight C before then. The intro has no choice row.
- Never say or show WHY 57 fails before `sol1-solve[4]`: do not highlight the ">" in the intro or the question.
- Never show 3(n+1)/(n+3) before `sol1-chains[6]`, the 3 as a ceiling before `sol2-gap[2]`, or 6/(n+3) before `sol2-gap[5]`.
- The variant's 35 appears only from `variant-sol[4]`. Never highlight "at least" before `variant[2]`; the answer badge waits for `variant-sol[5]`.
- Colours: first parts (k+1)/k green `#0cc281`, second parts (k+2)/(k+3) purple `#7b61ff`, survivors amber ring, cancelled grey with a strike, traps `#ef4343`, correct `#21c45d`.
- Cancelling: always strike both partners (one top, one bottom, same number) in one beat. Rows with "⋯" keep their last two terms, so both end survivors are on screen.
- Always `\dfrac`, digits ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860, doubled backslashes in JS strings. `<Countdown seconds={5}>` on both pause cards.
- Write the bottoms with "×" for numbers (`1\times4`) and `n(n+3)` for the last one, everywhere.

## Figures (there is no bank figure)
**Product card**: `\left(1+\dfrac{2}{1\times4}\right)\left(1+\dfrac{2}{2\times5}\right)\left(1+\dfrac{2}{3\times6}\right)\cdots\left(1+\dfrac{2}{n(n+3)}\right) > \dfrac{29}{10}`, one row, about 60 px, centred at y ≈ 300; if it passes 1700 px wide, put `> 29/10` on a second row.
**Gap bars** (sol2-gap, sol2-finish): value v sits at x = 260 + 700(v − 1), so 1 → 260, 2 → 960, 3 → 1660. Vertical dashed wall at x = 1660. One row per n, y = 200, 310, 420, 530, 640, each with label "n = 1" … "n = 5" at the far left (x 60–230).
Dots: 3/2 → 610, 9/5 → 820, 2 → 960, 15/7 → 1060, 9/4 → 1135. The gap bar runs from the dot to the wall. Product label left of the dot, gap label above or inside the bar. Dots appear one at a time, never a smooth sweep.
**Border zoom** (traps): a number line, tick 2.9 at x = 960, scale 100 px per 0.001: n = 56 (171/59 ≈ 2.8983) → 790, n = 57 (exactly 2.9) → 960, n = 58 (177/61 ≈ 2.9016) → 1124, n = 59 (90/31 ≈ 2.9032) → 1283. Label the dots by n only (56, 57, 58, 59) and shade x > 960 green with an open circle at 2.9.

## Scenes
- **intro**: product card from frame 0, already whole. [0] a "57" stamp drops under it, then a red cross on it. [1] a small magnifying glass drifts along the whole card and stops nowhere.
- **question**: full card, "smallest positive integer n = ?" and the choices A–E from the first frame. [0] name line, no wordmark. [1] ring bracket 1, then bracket 2. [2] sweep over "⋯", ring the last bracket. [3] sweep `> 29/10`, then "smallest n".
- **asked**: [0] tags "1st", "2nd", "3rd", …, "nth" under the brackets; under them `1 + something`, tag "> 1", and a small up arrow "grows every time". [1] `\dfrac{29}{10} = 2.9`, note "just under 3"; pill "first n that passes".
- **try1**: pause card, question and choices visible.
- **sol1-tops**: three columns, one per bracket. [0] `1+\dfrac{2}{1\times4}`, `1+\dfrac{2}{2\times5}`, `1+\dfrac{2}{3\times6}`. [1] column 1: `\dfrac44+\dfrac24=\dfrac64`. [2] column 2: `\dfrac{10}{10}+\dfrac2{10}=\dfrac{12}{10}`; column 3: `\dfrac{18}{18}+\dfrac2{18}=\dfrac{20}{18}`; tops 6, 12, 20 glow. Do not reduce these fractions. [3] the tops become `2\times3`, `3\times4`, `4\times5`. [4] bottoms `1\times4`, `2\times5`, `3\times6` underneath; a mini line 1 2 3 4 with 1 and 4 marked "bottom", 2 and 3 marked "top".
- **sol1-why**: [0] `1+\dfrac{2}{k(k+3)}`, ring k(k+3). [1] `k(k+3)=k^2+3k`, then top `k^2+3k+2`. [2] `=(k+1)(k+2)`, small check row `k^2+2k+k+2`; full fraction `\dfrac{(k+1)(k+2)}{k(k+3)}` with a tick.
- **sol1-chains**: [0] `\dfrac64=\dfrac{2\times3}{1\times4}=\dfrac21\times\dfrac34`. [1] `\dfrac{12}{10}=\dfrac32\times\dfrac45`, `\dfrac{20}{18}=\dfrac43\times\dfrac56`; beside them the general split `\dfrac{k+1}{k}\times\dfrac{k+2}{k+3}`. [2] the greens travel to row 1: `\dfrac21\cdot\dfrac32\cdot\dfrac43\cdots\dfrac{n}{n-1}\cdot\dfrac{n+1}{n}`. [3] strike 2–2, 3–3, then a wave to n–n; ring n+1; `= n+1`, small note "bottom: only 1 left". [4] the purples travel to row 2: `\dfrac34\cdot\dfrac45\cdot\dfrac56\cdots\dfrac{n+1}{n+2}\cdot\dfrac{n+2}{n+3}`. [5] strike 4–4, 5–5, … (n+2)–(n+2); ring 3 and n+3; `= \dfrac{3}{n+3}`. [6] `(n+1)\times\dfrac{3}{n+3}=\dfrac{3(n+1)}{n+3}` as a result card.
- **sol1-solve**: [0] `\dfrac{3(n+1)}{n+3}>\dfrac{29}{10}`. [1] ring both bottoms, tag "positive, so > stays"; `30(n+1)>29(n+3)`. [2] `30n+30>29n+87`, small note `29\times3=87`. [3] `-29n` and `-30` on both sides, then `n>57`. [4] the ">" pulses once; whole-number ticks 56–60 with 57 open and 58 filled; badge C 58, chime at the end of the line.
- **sol2-gap** (gap bars): [0] rows labelled n = 1 … 5, axis marks 1 and 2 only, no wall yet. [1] dots 3/2, 9/5, 2, 15/7, 9/4 as each is spoken; small working `\times\dfrac{12}{10}`, `\times\dfrac{20}{18}`, `\times\dfrac{30}{28}`, `\times\dfrac{42}{40}` between rows if it fits. [2] the dashed wall at 3 draws, the bars grow from dot to wall. [3] gap labels 3/2, 6/5, 1, 6/7, 3/4. [4] they flip to 6/4, 6/5, 6/6, 6/7, 6/8, the 6s amber. [5] beside n = 1 … 5 highlight bottoms 4 … 8 as `n+3`; pill `gap = \dfrac{6}{n+3}` with "?". [6] bars dim, panel: `3-\dfrac{3(n+1)}{n+3}=\dfrac{(3n+9)-(3n+3)}{n+3}=\dfrac{6}{n+3}`; strike 3n with 3n, ring 9 and 3; the "?" becomes a tick.
- **sol2-finish**: [0] `3-\dfrac{29}{10}=\dfrac1{10}`, then `\dfrac{6}{n+3}<\dfrac1{10}`. [1] `\dfrac6{60}=\dfrac1{10}`, note "bigger bottom, smaller gap", then `n+3>60`. [2] `n>57`, badge C 58, soft chime. [3] pills "gap → creeps toward a number" and "chains → exact formula".
- **traps** (one card at a time; border zoom on top from [0]): [0] B: `\dfrac{3\times58}{60}=\dfrac{174}{60}=\dfrac{29}{10}`, dot 57 sits on 2.9. [1] ">" glows large next to a struck "≥". [2] D: dot 59 in the green zone, then dot 58 to its left ringed "first". [3] A: `\dfrac{6}{29+3}=\dfrac{6}{32}`, compared with `\dfrac{6}{60}`; both bars drawn to one scale (6/32 is 1.875 times as long). [4] E: `29\times3=87` from the row `29n+87`, tag "passes, but not first". Say nothing about how a student got A or E beyond the spoken line.
- **variant**: card `\left(1+\dfrac{4}{1\times6}\right)\left(1+\dfrac{4}{2\times7}\right)\cdots\left(1+\dfrac{4}{n(n+5)}\right)\ge\dfrac92`, with "smallest n = ?". Draw "at least" in words by the ≥. [0] rings on brackets 1, 2. [1] ring the last. [2] sweep "at least 9/2".
- **try2**: pause card, variant card visible.
- **variant-sol**: [0] `\dfrac{6+4}{6}=\dfrac{10}{6}=\dfrac{2\times5}{1\times6}`, `\dfrac{14+4}{14}=\dfrac{18}{14}=\dfrac{3\times6}{2\times7}`. [1] `\dfrac{k+1}{k}\times\dfrac{k+4}{k+5}`, small check `(k+1)(k+4)=k^2+5k+4`. [2] green chain `\dfrac21\cdot\dfrac32\cdots\dfrac{n+1}{n}=n+1`; purple chain `\dfrac56\cdot\dfrac67\cdots\dfrac{n+4}{n+5}=\dfrac5{n+5}`, strikes in pairs. [3] `\dfrac{5(n+1)}{n+5}\ge\dfrac92`, `10(n+1)\ge9(n+5)`, `10n+10\ge9n+45`. [4] `n\ge35`. [5] "≥" pulses, check `\dfrac{5\times36}{40}=\dfrac{180}{40}=\dfrac92`, badge 35, chime at the end of the line.
- **recap**: [0] the two chains collapse to `n+1` and `\dfrac3{n+3}`. [1] two border dots side by side: ">" open, "≥" filled. [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Think it's **57?**" (96 px, two lines, "57?" in red; it is a wrong choice). Figure on the right, about 640 px wide, drawn with KaTeX: row 1 `\left(1+\dfrac{2}{1\times4}\right)`, row 2 `\left(1+\dfrac{2}{2\times5}\right)`, row 3 `\cdots`, then a big purple `> \dfrac{29}{10}`. Digits ≥ 72 px. No 58, no choice row, no formula.
