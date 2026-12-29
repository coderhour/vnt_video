# Build brief: 2026-12-24-nora-number-machine
AMC 8-style, `amc_practice_amc8_arithmetic_template:c1-960` (Level 4). Answer **3** (index 2, choice C). Variant answer **4**.
Nearest video: 2026-12-01-flip-or-subtract (NEAR: other rule, other count; nothing reused).

Prompt (verbatim): "A machine takes a positive whole number. If the number is even, the machine halves it. If the number is odd, the machine adds 5 to it. Nora puts in a number, then puts each output back in. After 3 steps the output is 4. How many different numbers could Nora have started with?"
Choices: 1, 2, 3, 4, 5.

## Global rules
- `narration.json` + `verify.py` are the contract; line numbers below are 1-based within each scene. `caption_digits` is on; some lines have `captions` overrides.
- NEAR video: new scenes, no parent scene is reused. Shown == said: numbers appear on the line that says them, and each list grows item by item.
- All five choice chips stay neutral until the traps scene: no tick, no colour. Traps in error red, the right chip in success green.
- question: the full prompt card and the five chips are on screen from line 1 ("Hi, I'm Vantee."); later lines only highlight.
- try1 / try2: pause card with a 5 s countdown; prompt (and chips for try1) stay visible.
- Reveal lines get the one strong motion beat plus a chime at the end of the line.

## Shared visual
A machine box with two labelled lanes, "even → ÷ 2" (green #0cc281) and "odd → + 5" (purple #7b61ff). Backward tree: 4 at the far right, one column per step back (columns "1 back", "2 back", "3 back"). Edges green for a halve, purple for an add. All tiles the same size.

## Scenes
- intro: the machine; a "?" tile goes in, three step dots light up, a "4" tile comes out.
- question: L3 lights the even lane, then the odd lane. L4: loop arrow from output to input, "3 steps", "4".
- asked: L1 forward chain 7 → 12 → 6 → 3, lanes lighting. L2: the 3 at the end gets a red "not 4"; the goal "? → ? → ? → 4".
- sol1-undo: L1 a 4 tile. L2–L3 generic back edge "× 2, always works". L4 back edge "− 5, only if odd and positive". No numbers besides 4, 5 and 2.
- sol1-rows: L1 column 1: 8; a ghost −1 crossed out. L2 column 2: 16 and 3. L3 column 3: 32 and 11. L4 adds 6; a ghost "3 − 5" crossed out.
- sol1-count: L1 circles 32, 11, 6 (counter shows "?"). L2 reveal "3 starting numbers". L3 the three forward chains, one row each.
- sol2: L1 two move tiles, H (halve) and A (add). L2 "odd + 5 = even, so A is followed by H". L3 third slot: A crossed out (−1), H locked. L4 orders H H H, A H H, H A H; A A crossed out. L5 starts beside them, in that order: 32, 11, 6.
- traps, a small copy of the tree:
  - 1: stopped at column 1 (8). L1
  - 2: stopped at column 2 (16, 3). L2
  - 4: two ways back for both 16 and 3; the ghost is −2 = 3 − 5. L3–L4
  - 5: one column too far (64, 27, 22, 12, 1). L5–L6
- variant: same machine, odd lane "+ 7", output 10, "3 steps", name Sam.
- variant-answer: tree 10 ← 20, 3; ← 40, 13, 6; ← 80, 33, 26, 12. L4: ghost "13 − 7 = 6" crossed out with "6 is even, so it is halved". L6 reveal "4 starting numbers".
- recap: the finished main tree; L2 check mark on the two lane rules; L3 SignOff "Keep tinkering!".

## Not on screen early
- Any tree column or "work backward" before sol1-undo. The count of starts before sol1-count L2 (no "×3" or numbered starts). Do not number the three chains.
- 80, 33, 26, 12 or the count 4 for the variant before variant-answer.

## Thumb
Hook "It Came Out 4". Figure: the machine with "?" going in and 4 coming out, lanes "÷ 2" and "+ 5". No tree, no count.


## As built
Scenes follow the plan above. Differences: tree columns 400 px apart with edge labels (x 2 / - 5); sol1-count L3 forward chains with the counter kept on the left; sol2 shows slot row (L3) then H/A order rows with the start chips (L5) and a closing note (L6); traps use a narrow 5-column tree plus a card with the struck chip (A 1, B 2, D 4, E 5); recap rule pills sit in a top row with ticks.
Review changes: try1 has the two rules as a row under the chips; the variant card says "positive whole number"; sol2 rows are headed "order of moves"; the trap ghost is −2; the variant tree labels its first two columns and rings the four starts.
