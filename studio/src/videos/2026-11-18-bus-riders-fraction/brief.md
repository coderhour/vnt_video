# Builder brief: 2026-11-18-bus-riders-fraction

Question: `amc_practice_amc8_mock_test_template:c2-041` (no bank figure). Answer **115 (D)**. `verify.py` checks every number below.
Hook pattern: **surprise** (296 students, just under 300, is impossible). 50 lines.

## Core visual: the block bar
One horizontal bar = the school, split into **8 equal blocks** (same width each). Blocks 1–5 = bus riders (primary green `#0cc281` tint),
blocks 6–8 = non-riders (secondary purple `#7b61ff` tint). Grade-6 parts get a darker fill inside their group.
Before the pause (`question`, `asked`) the bar is drawn with NO numbers on blocks (block size unknown, so nothing measurable).
Reuse this bar in sol1, sol2, traps; the variant uses a **5-block** bar (3 riders, 2 others).

## Scenes (line numbers 0-based)

**intro** (L0): big "296 students" ("just under 300") with a soft red "impossible?" stamp at "can't have exactly that". Figure on screen from frame 0: the empty 8-block bar.
Shows: 296, 300.

**question** (L0–5): question card, each sentence appears as read; fractions in KaTeX `\dfrac{5}{8}`, `\dfrac{2}{5}`, `\dfrac{3}{7}`, "fewer than 300".
L0 bar splits 5|3 (riders | others, labels "bus" / "no bus"). L5 choice chips: A 70, B 92, C 112, D 115, E 120 (each chip highlights as said).
Do not repeat the hook here.

**asked** (L0–1): L0 name line (no visuals change). L1: chip "whole people only" (cross out a half-person icon) and goal "most grade 6 students".

**try1**: pause card, `<Countdown seconds={5}>`, question still visible.

**sol1-blocks** (chapter "Solution 1: blocks")
- L0: `\dfrac{5}{8}` must be whole → bar shows 8 equal blocks, label "8 blocks".
- L1: 5 riders | 3 others, labels "5 blocks", "3 blocks".
- L2: each of the 5 rider blocks is a fifth; 2 of them fill dark: `\dfrac{2}{5} \times 5 \text{ blocks} = 2 \text{ blocks}` + green check "always whole".
- L3: highlight the 3 other blocks, row `\dfrac{3}{7} \times 3 \text{ blocks} = \;?`.
- L4: row "7 doesn't go into 3 → 7 goes into 1 block"; result pill "block = multiple of 7".

**sol1-296**
- L0: `296 = 8 \times 37` (bar blocks labelled 37).
- L1: `3 \times 37 = 111` non-riders.
- L2: `\dfrac{3}{7} \times 111` with a red "not whole" stamp (no remainder digits: the voice doesn't say them). Red cross on 296.
- L3: `8 \times 7 = 56`; pill "school = multiple of 56".
- L4: list builds one at a time: 56, 112, 168, 224, 280 (small "+56" step arrows between them).
- L5: 336 appears greyed as the next list item (same "+56" arrow) with red "too big"; 280 circled green.

**sol1-count**
- L0: note "bigger school → more grade 6"; `280 = 8 \times 35`, blocks labelled 35.
- L1: riders `5 \times 35 = 175`, `\dfrac{2}{5} \times 175 = 70`.
- L2: others `3 \times 35 = 105`, `\dfrac{3}{7} \times 105 = 45`.
- L3: `70 + 45 = 115`, answer reveal on "one hundred fifteen" (strong motion beat, chime at END of line), chip D lights green.

**sol2** (chapter "Solution 2: a mini school")
- L0: a small bar labelled "mini school: 56".
- L1: `\dfrac{5}{8} \times 56 = 35` riders, `\dfrac{2}{5} \times 35 = 14`.
- L2: others 21, `\dfrac{3}{7} \times 21 = 9`.
- L3: `14 + 9 = 23` grade 6 (badge "23" on the mini bar).
- L4: stack the mini bar into 5 copies (slide one copy into each spot with a ×n counter, don't pop all at once): `5 \times 56 = 280`.
- L5: `5 \times 23 = 115`, "same answer!" check.
- L6: tip card "rules repeat in copies → solve one small copy, then multiply".

**traps** (chapter "Common traps"), one red card per wrong choice with its sum:
- L0: A 70: riders-only part highlighted, `70` with the missing `+\,45` ghosted in.
- L1: C 112: `\dfrac{2}{5} \times 280 = 112` with the WHOLE 280 bar highlighted (wrong group).
- L2: E 120: `\dfrac{3}{7} \times 280 = 120`, same wrong highlight; then fix arrows: `\dfrac{2}{5}` → riders part only, `\dfrac{3}{7}` → others part only.
- L3: B 92: 4 mini-school bars, `4 \times 56 = 224`.
- L4: `4 \times 23 = 92`; then `280 > 224`, 280 green "still fits".

**variant** (chapter "Your turn", L0–2): card with `\dfrac{3}{5}` ride, `\dfrac{2}{3}` of riders grade 6, `\dfrac{1}{4}` of others grade 6, fewer than 260.
Show an empty 5-block bar (3 | 2), no numbers, so nothing can be measured. Never show 125, 250, 10 or 5 before the pause.

**try2**: pause card, `<Countdown seconds={5}>`, variant card visible.

**variant-answer**
- L0: 5 blocks: 3 ride, 2 don't; `\dfrac{2}{3} \times 3 \text{ blocks} = 2 \text{ blocks}` check.
- L1: `\dfrac{1}{4} \times 2 \text{ blocks} = \dfrac{1}{2} \text{ block}` → pill "block must be even".
- L2: block = 2 → mini school 10: 6 riders, 4 others.
- L3: grade 6: 4 riders + 1 other, `4 + 1 = 5`.
- L4: `25 \times 10 = 250`; `26 \times 10 = 260` struck red "not fewer than 260" (strike the whole row, result too).
- L5: `25 \times 5 = 125` reveal (chime at end of line).

**recap** (chapter "Recap"): L0 "every fraction → whole people"; L1 "smallest school that works → fit copies under the limit" (mini bar repeated);
L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy puzzling!" />`.

Numbers spoken vs shown: every number said in a line is listed above for that line; show nothing extra (in particular no remainder digits on sol1-296 L2).

## Thumb
Chip "AMC 8 Practice". Hook (96 px): **"296 Students? Impossible!"** ("Impossible!" in red `#ef4343`). Figure: the 8-block bar (5 green | 3 purple)
with `\dfrac{5}{8}`, `\dfrac{2}{5}`, `\dfrac{3}{7}` tags above its parts, big. Never 115, 280 or 56.

## meta.json text
- title: `296 Students? Impossible! | AMC 8 Fractions Word Problem` (56 chars)
- description:
```
5/8 of a school rides the bus, and the grade 6 shares are 2/5 and 3/7. With fewer than 300 students, how many grade 6 students can there be at most?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on fractions of a group, solved with equal blocks, common multiples and a mini-school model (Level 5 of 5).
Every fraction has to give whole people, and that rules out more school sizes than you'd think.
We solve it two ways, then go through every wrong choice and a variant to try yourself.

<chapter lines from tts.py>
```
- pinned_comment: `5/8 of the students ride the bus. 2/5 of the riders and 3/7 of the others are in grade 6. The school has fewer than 300 students. What is the greatest possible number of grade 6 students? Comment your answer before you watch the solution!`
- created `2026-11-18`, question_id `amc_practice_amc8_mock_test_template:c2-041`, posts `[]`.
