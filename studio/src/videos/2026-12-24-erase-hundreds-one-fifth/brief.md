# Build brief: 2026-12-24-erase-hundreds-one-fifth
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-726`. Answer **3** (choice C, index 2): 125, 250, 375. Variant answer **4**: 120, 240, 360, 480.
NEAR (`2026-12-21-last-digit-on-top` is a different digit problem). All scenes new.

Prompt: "Erasing the hundreds digit of a three-digit number leaves a number that is \(\frac{1}{5}\) of the original. How many three-digit numbers have this property?"
Choices A-E: 1, 2, 3, 4, 5.

## Global rules
- `narration.json` + `verify.py` are the contract; line numbers below are 1-based in each scene. Numbers >= 48 px, stage above y = 860.
- Shown == said: no result appears before its line. Reveal lines: big number, green check on the choice chip, chime at line END.
- Pause scenes: `<Countdown seconds={5}>` with the question card still visible. Traps red #ef4343, correct green #21c45d.
- No figure to scale before the pause (cards and text only).

- Before the pause: no 125, 250 or 375, and no five-block bar. The only example number is 640 (it does NOT work).
- Not on screen before sol1-list L8: a count of 3. The list grows without numbering.
- Hundreds part green #0cc281, the rest violet #7b61ff, everywhere (digits, blocks, letters h and r). Five-block bar: five EQUAL blocks, drawn as a model
  (one bar size for every number, tagged "not to scale between numbers").

## Scenes
- intro: digit tiles "? ? ?", an eraser wipes the first; the tag `\dfrac{1}{5}` pops.
- question: prompt card on L1; "erase the hundreds digit" pulses on L2, `\dfrac{1}{5}` on L3, choice row on L4.
- asked: L1 tiles 6 4 0, the 6 is erased, 40 left. L2 "5 × 40 = 200", not 640, red cross.
- try1: pause card.
- sol1-bar: L1 tiles "h _ _": "hundreds part + the rest". L2 "640 = 600 + 40", 600 fades. L3 bar of five equal blocks = "whole number".
  L4 one block violet "the rest", four green "hundreds part". L5 "rest = hundreds part ÷ 4".
- sol1-list: a table "hundreds part ÷ 4 = rest → number". L1 "100 ÷ 4 = 25". L2 "125", "5 × 25 = 125". L3 "200 ÷ 4 = 50 → 250". L4 "300 ÷ 4 = 75 → 375".
  L5 "400 ÷ 4 = 100", red "too big". L6 "500, 600, …" greyed. L7 the three rows pulse, no count. L8 "3 numbers", check on C.
- sol2: L1 h and r tags. L2 `100h + r`, `5r`. L3 `100h + r = 5r`, "− r" on both sides. L4 `100h = 4r`, then `r = 25h`. L5 "r < 100", "h = 1, 2, 3". L6 pill.
- traps: chips turn red. L1 "400 + 100 = 500". L2 tiles 5 0 0, erased to "00", not 100. L3 "125", the other rows missing. L4 "250" crossed out. L5 "5 × 50 = 250", green check.
  L6 "500 ÷ 4 = 125", too big.
- variant: card "Erase the hundreds digit. `\dfrac{1}{6}` of the original is left. How many?"; no choices. try2: pause.
- variant-answer: L1 six blocks, one violet, five green. L2 "100 ÷ 5 = 20", "200 ÷ 5 = 40". L3 "300 ÷ 5 = 60", "400 ÷ 5 = 80", "500 ÷ 5 = 100" red.
  L4 the list 120, 240, 360, 480 (no count). L5 "4 numbers".
- recap: L1 "hundreds part | the rest". L2 "rest < 100". L3 `SignOff` "Happy erasing!".

## Traps
4: lets the rest reach 100 (bank note). 1: stops at 125. 2: throws out 250. 5: hundreds digits 4 and 5 fail (rests 100 and 125).

## Thumb
Hook "Shrink It!". Tiles "? ? ?" with an eraser over the first tile and a `1/5` tag. No 125, 250, 375, no blocks.
