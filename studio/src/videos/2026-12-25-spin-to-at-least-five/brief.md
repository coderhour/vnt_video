# Builder brief: 2026-12-25-spin-to-at-least-five

Question `amc_practice_amc10_counting_template:c5-068` (AMC 10-style, level 4, no bank figure).
Prompt: A spinner shows \(1\), \(2\), \(3\) or \(4\), each with probability \(\frac14\). It is spun again and again, and the numbers are added. What is the expected number of spins until the total is at least \(5\)?
Choices A 125/64 | B 2 | C 625/256 | D 5/2 | E 3125/1024. Answer **C, 625/256**.
Core trick: average wait from n steps away; each new wait is the old one plus 1/4 of it (× 5/4, up to 5 away), so E₅ = (5/4)⁴.
Variant: spinner 1–3, total at least 4 → **64/27**.
`verify.py` asserts every number below. L0 = first line of a scene.
Hook pattern: real-world setup (treasure 5 steps away), as assigned.
Title: "Spin Until You Reach 5: It's Not 2! | AMC 10 Probability" (56). **Thumb hook: "How Many Turns?"** It beat the runner-up because the title alone gives both the puzzle and the trap, and the thumb asks the question.
Other pairs considered: "5 Steps to the Treasure: How Far Off? | AMC 10 Probability" + "Overshoot?" (runner-up; the question is unclear); "Think It Takes 2 Spins? Nope! | AMC 10 Probability" + "Wait Longer?"; "Spin 1 to 4, Reach 5: On Average? | AMC 10 Probability" + "Just Two?" (repeats the trap, not the goal); "256 Games, One Average | AMC 10 Expected Value" + "Who's Still In?" (gives method 2 away).
meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py.

## Global rules
- Never show 625/256, 625, (5/4)⁴, or highlight C, before `sol1-finish` L1. The plain choices row on the question card is fine. In `sol1-why` the box for 5 away shows "?".
- 125/64 appears as a wait only from `sol1-finish` L0; in `sol1-why` call it `E_4`. The × 5/4 arrows appear only from `sol1-why` L0.
- Variant: no 4/3, 16/9 or 64/27 before their lines in `variant-sol`.
- No running average or spin counter that passes through a choice value.
- `E_n` on screen always has the tag "average spins from n steps away"; the voice says "the wait".
- Colours: waits/token = purple `#7b61ff`; finish/treasure = green `#0cc281`; "+1 this spin" = ink; traps red `#ef4343`.
- Maths ≥ 48 px, `\dfrac` everywhere, stage above y = 860. All captions are ≤ 100 characters.

## Figures
**Track** (reused): nine squares for totals 0–8, square 150 px, centre x = 240 + 180·t (0 → 240, 5 → 1140, 8 → 1680), centre y = 640. Treasure chest on t = 5; squares 5–8 tinted green with one bracket "finished" (8 is the largest total possible: 4 + 4). Numbers INSIDE squares = the total. "Steps left" 5, 4, 3, 2, 1 sits BELOW squares 0–4 (y ≈ 750) from `asked` on. Token starts on 0. Hops are arcs over the squares, straight to the landing square.
**Spinner**: circle r = 170, four equal quarters (90° each) labelled 1–4, pointer. Centre (960, 270) with the track; (330, 330) on cards. At rest the pointer lies along a border line, never on a number.
**Wait board** (`sol1-*`): five boxes in a row at y = 200, 260 × 150, centres x = 1560, 1260, 960, 660, 360 for 1, 2, 3, 4, 5 steps away (so they run in the same left-to-right order as the track: 5 away left, 1 away right). Header = "n away", value below. Empty until found. Work happens at y 330–840.
**Landing table** (`sol1-near`/`-three`): four rows or chips, "spin 1 / 2 / 3 / 4" → where it leaves you → extra wait.

## Scenes
**intro**: track + spinner from frame 0. L0 the 5 squares to the chest pulse one by one; the spinner turns. L1 a "?" pill over the spinner.
**question**: full card by ~8 s with the full prompt, spinner at the left, choices row. L0 Mark "1, 2, 3 or 4" and "probability 1/4". L1 Mark "numbers are added". L2 Mark "expected number of spins" and "at least 5". L3 name line, no wordmark.
**asked**: track. L0 pill "expected = average over many games". L1 squares 5–8 light up green, `total ≥ 5`. L2 token hops 0 → 3 → 7, chips `3`, `4`, `3 + 4 = 7`, "2 spins".
**try1**: pause card, question visible, `<Countdown seconds={5}>`.

**sol1-near** (chapter "Solution 1: Work backwards"):
 L0 track, token moves to square 4 (1 step left); empty wait board fades in. L1 all four hops from 4 land in green; board box "1 away" = 1. L2 token on square 3; "1 spin always". L3 landing table: 2, 3, 4 → "done, +0"; 1 → "1 away". L4 the row for 1 gets `\dfrac14 × 1`. L5 `E_2 = 1 + \dfrac14 = \dfrac54`; box "2 away" = 5/4.
**sol1-three**: token on square 2.
 L0 table 1 → "2 away", 2 → "1 away". L1 3, 4 → "done, +0". L2 `E_3 = 1 + \dfrac14\left(\dfrac54 + 1 + 0 + 0\right)`, the 5/4 and 1 travel down from their boxes. L3 `\dfrac54 + 1 = \dfrac94`, `\dfrac14 \cdot \dfrac94 = \dfrac{9}{16}`. L4 `E_3 = 1 + \dfrac{9}{16} = \dfrac{25}{16}`; box "3 away" fills.
**sol1-why**:
 L0 arrows `×\dfrac54` between boxes 1→2 and 2→3 (arrows point left, toward farther away). L1 dashed "×5/4 ?" arrows on 3→4 and 4→5. L2 row `E_5 = 1 + \dfrac14(E_4 + E_3 + E_2 + E_1)`. L3 row under it, aligned term by term: `E_4 = 1 + \dfrac14(\;\;\;\;\; E_3 + E_2 + E_1 + 0)`. The E₃, E₂, E₁ and the 1 line up in columns. L4 matching columns fade; `\dfrac14 E_4` glows. L5 `E_5 = E_4 + \dfrac14 E_4 = \dfrac54 E_4`; small note "same check for the earlier boxes"; the dashed arrows turn solid. L6 note chip "6 away: a spin leaves 5, 4, 3 or 2, never 1", red stop bar at the left of box "5 away". Give no value for 6 away.
**sol1-finish**: wait board large. L0 the 3→4 arrow pulses ("same check works"), then `\dfrac54 · \dfrac{25}{16} = \dfrac{125}{64}`, box 4 fills. L1 last arrow pulses, `\dfrac54 · \dfrac{125}{64}`, then after the pause box 5 = 625/256, badge "C  625/256", chime at the END of the line.

**sol2-crowd** (chapter "Solution 2: Play 256 games"): tally table on the right, five rows "spin 1 … spin 5" → "games that make it".
 L0 a 16 × 16 field of 256 small dots (left, x 120–860, y 120–820), each dot = one game. L1 sample lists `3 1 4 2`, `1 1 2 4`, … and `4 × 4 × 4 × 4 = 256`. L2 dots labelled "256 games, equally likely"; note "a game may stop before its list runs out". L3 all dots purple, row 1 = 256. L4 "largest first spin: 4 < 5", row 2 = 256.
**sol2-count**: tally stays.
 L0 rule `first two ≤ 4`. L1 a 4 × 4 pair grid (first spin × second spin, cells = sums); the six cells with sum ≤ 4 light up: 1+1, 1+2, 1+3, 2+1, 2+2, 3+1. L2 `\dfrac{6}{16} × 256 = 96`; 96 dots stay purple (six rows of 16), others grey; row 3 = 96. L3 rule `first three ≤ 4`, list `1 1 1`, `1 1 2`, `1 2 1`, `2 1 1`, "4 of 4 × 4 × 4 = 64". L4 `\dfrac{4}{64} × 256 = 16`; one row of dots stays; row 4 = 16. L5 list `1 1 1 1`, total 4, one dot stays; row 5 = 1; any fifth spin lands on 5 or more.
**sol2-add**: L0 `256 + 256 + 96 + 16 + 1 = 625` built from the tally rows. L1 `\dfrac{625 \text{ spins}}{256 \text{ games}}`, badge "C", chime at the end. L2 card "Few spins possible → count the games still going".
**traps** (chapter "Common traps"): one card per choice.
 L0 B: `(1 + 2 + 3 + 4) ÷ 4 = \dfrac52`, `5 ÷ \dfrac52 = 2`. L1 track: first hop at most to 4, "at least 2 spins"; game 1, 1, 4 takes 3; `average > 2`, B struck. L2 A: `\dfrac{125}{64} < \dfrac{128}{64} = 2`, struck. L3 wait board, box "4 away" marked. L4 D: `\dfrac{1+2+3+4}{4} = \dfrac52`, tag "size of a spin, not how many spins", struck. L5 E: `\left(\dfrac54\right)^5 = \dfrac{3125}{1024}`, struck; then the wait board with the four arrows numbered 1–4 between the five boxes, `\left(\dfrac54\right)^4`.
**variant** (chapter "Your turn: a variant"): spinner with three equal 120° sectors 1–3; track 0–6 (largest total 3 + 3 = 6), chest on 4. Text "total at least 4". No choices.
**try2**: pause card with the variant visible, `<Countdown seconds={5}>`.
**variant-sol**: four-box wait board. L0 box 1 = 1, then `1 + \dfrac13 = \dfrac43`. L1 `E_{n+1} = E_n + \dfrac13 E_n = \dfrac43 E_n` (tag "up to 4 away"), arrows ×4/3. L2 16/9, then after the pause `\dfrac43 · \dfrac{16}{9} = \dfrac{64}{27}`, chime at line end.
**recap** (chapter "Recap"): L0 track with the token stepping back 1, 2, 3, 4, 5 away and the wait board filling. L1 the two aligned rows of `sol1-why`, `\dfrac14E_4` glowing, stop bar. L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook lines "How" / "Many" / "Turns?" at 96 px, "Turns?" in red. Figure (right, ~640 × 580): big four-quarter spinner (r ≈ 190) with 1–4 above a short track of six big squares, token on the first and the chest on the last (five steps). No choices, no answer, no "2".
