# Builder brief: 2026-12-22-call-the-card-color

Question `amc_practice_amc10_counting_template:c5-135` (AMC 10, level 4). Answer **C = 41/10**. Variant (2 red + 4 black, same rule) = **67/15**.
`verify.py` brute-forces all 20 orders (15 for the variant) and asserts every number below. 60 lines.
Hook = real-world setup ("Game night!"). Sign-off "See you at the next one!" (`SignOff text="See you at the next one!"`).
Related older video: `2026-12-21-red-cards-stop-rule` (same 3♥/3♠ deck, but a stop game). Reuse its card look if you like, but this
video's star visuals are the per-card chance strip (Solution 1) and the gap path (Solution 2).
Title: "Guess Red or Black: How Many Right? | AMC 10 Probability". Thumb hook: **"Think It's 9/2?"** (shares no word with the title).

## Visual language
- Cards: white face, rounded 16 px, 2 px #333 border. Red card = big red ♥ (#c62828, not the trap red #ef4343), black card = big
  black ♠ (#333). Face-down = Vantee purple #7b61ff back, light diamond pattern. Card 150×210, gap 30: a row of six spans 1050 px,
  centred x 435…1485, top y ≈ 200. With a right-hand panel: cards 110×155, gap 20 (row 760 wide, x 80…840).
- "Cards left" piles: two small stacks with count badges, "♥ 3" and "♠ 3", that tick down as cards flip (≥ 48 px digits).
  The bigger pile gets a green outline = Ann's guess; on a tie both piles get a grey "coin flip" coin icon between them.
- Ann's guess = a speech bubble above the next face-down card with a ♥ or ♠ (or a coin on a tie). No "Ann" avatar needed.
- Card orders are drawn as rows of mini-cards (♥/♠ chips 44×60), never as letters.
- All fractions `\dfrac`, ≥ 48 px. Stage above y ≈ 860. KaTeX rows end before x ≈ 1880.
- Choice row (when shown): A 7/2, B 19/5, C 41/10, D 9/2, E 26/5.

## Global rules
- Lines are 1-based within each scene (L1 = first line).
- Never show 41/10 as a result, or highlight / check choice C, before sol1-sum L3.
- Never show the "exactly 3 untied right, every game" claim (or a "3" downs counter total) before sol2-gap L7.
- Never show 11/5 ties before sol2-ties L3; never show 67/15 before variant-sol L6; never show 14/15 before variant-sol L5.
- Every card's chance appears only on the line that says it (card 1 = 1/2 on sol1-early L1, etc.).
- Do not let any running counter pass through 41/10 or a choice value early.

## Scenes
**intro** (chapter "The question", 2 lines, ≤ 8 s). Frame 0: row of six face-down cards, two piles "♥ 3" "♠ 3" small at the left.
L1: the cards flip one by one quickly (order ♥♠♠♥♠♥), then flip back. L2: a speech bubble "♥ or ♠?" pops over card 1 and a
"? right" counter chip appears top-right.
**question** L1 "Hi, I'm Vantee." By L2 (≤ ~8–10 s) the full question card: text left, six face-down cards right.
L3: bubble over card 1. L4: piles with counts, bigger pile outlined green (show a 2-vs-3 example state on the piles).
L5: piles equal 2 & 2 → coin icon. L6: goal chip "expected # correct = ?". L7: choice row A–E.
**asked** L1: three faded mini-game rows stacked, "average over many shuffles". L2: rule chips: "more left → guess it" (green),
"tie → coin flip ½" (grey).
**try1** pause, `<Countdown seconds={5}>`, question + choices still visible.

**sol1-idea** (chapter "Solution 1: Card by card"). L1: strip of six slots under card positions 1–6 labelled "card 1 … card 6",
each slot empty with "?". L2: a "+" between slots and "= expected total" at the end (no value).
**sol1-early** L1: piles 3·3, coin → slot 1 fills `\dfrac12`. L2: one card gone (show ♥ face up), piles ♥2 ♠3, ♠ pile outlined,
"3 of 5" → slot 2 `\dfrac35`. L3–L4: mini tree from the first two cards: branch "differ" `\dfrac35` → piles 2·2 → `\dfrac12`;
branch "match" `\dfrac25` → piles 1·3 → `\dfrac34`. L5: row `\dfrac35\cdot\dfrac12+\dfrac25\cdot\dfrac34`. L6:
`=\dfrac{3}{10}+\dfrac{3}{10}=\dfrac35` → slot 3 `\dfrac35`.
**sol1-late** L1: three cards left → "3 is odd: no tie" chip. L2: mini-cards ♥♥♥ with `\dfrac25\cdot\dfrac14=\dfrac1{10}`.
L3: piles 0·3 → "sure: 1". L4: piles 2·1 → `\dfrac23`. L5: row `\dfrac1{10}+\dfrac9{10}\cdot\dfrac23=\dfrac7{10}` → slot 4.
L6: last two cards highlighted (positions 5–6), "one of each `\dfrac35` → coin flip", "a pair `\dfrac25` → sure".
L7: `\dfrac35\cdot\dfrac12+\dfrac25\cdot1=\dfrac7{10}` → slot 5. L8: one card left → slot 6 = 1 (green "sure").
**sol1-sum** L1: the strip glows slot by slot `\dfrac12, \dfrac35, \dfrac35, \dfrac7{10}, \dfrac7{10}, 1`.
L2: each turns into tenths 5, 6, 6, 7, 7, 10 → sum "= 41 tenths". L3: Answer reveal `\dfrac{41}{10}`, choice C checked, chime at line end.

**sol2-gap** (chapter "Solution 2: Watch the gap"). Right panel graph: x = cards flipped 0…6, y = gap 0…3.
Coordinates (1920×1080): x(k) = 1060 + 120k (k = 0…6 → 1060…1780), y(g) = 720 − 120g (g = 0 → 720, 1 → 600, 2 → 480).
Left: card row (small size, x 80…840) + piles. Example game ♥♥♠♠♠♥ (verify: ties before cards 1 & 5, wrong guess on card 2,
right untied on cards 3, 4, 6), gap path 0,1,2,1,0,1,0.
L1: piles + gap readout "gap = |♥ left − ♠ left|" = 0. L2: dots at (k=0, g=0) and (k=6, g=0) with "start 0" / "end 0".
L3: "each flip: ±1" chip. L4: a right untied step drawn going DOWN in green (use card 3: gap 2→1). L5: a wrong step UP in red
(card 2: 1→2) and a tie step UP in purple (card 1: 0→1). Then the full path is drawn step by step with its colours.
L6: counters "↑ 3  ↓ 3". L7: green downs = right untied guesses; banner "3 untied right, every game!".
**sol2-ties** L1: tie spots marked on the x axis before cards 1, 3, 5 (k = 0, 2, 4). L2: under them "1", `\dfrac35`.
L3: third `\dfrac35`; row `1+\dfrac35+\dfrac35=\dfrac{11}5`. L4: `\dfrac12\cdot\dfrac{11}5=\dfrac{11}{10}`, then
`3+\dfrac{11}{10}=\dfrac{41}{10}` with a check. L5: two method cards: "Card by card: always works" / "Gap: each step moves ±1".

**traps** (chapter "Common traps"). One red trap card per line with its sum:
L1 A `\dfrac72 = 3+\dfrac12` (only the first tie). L2 B `\dfrac{19}5 = 3+\dfrac45` (missed one later tie; small note
`\tfrac12(1+\tfrac35)` is fine). L3 D `\dfrac92=3+\dfrac32` (all three tie spots sure). L4 E `\dfrac{26}5=3+\dfrac{11}5`.
L5: on card E, a coin icon and "only half count" crossing out the `\dfrac{11}5` → `\dfrac{11}{10}` (green).
**variant** (chapter "Your turn: a variant"). L1: piles ♥2 ♠4, six face-down cards. L2: "expected # correct = ?".
**try2** pause, `<Countdown seconds={5}>`, variant still visible.
**variant-sol** L1: gap graph, start dot g = 2, end g = 0; "6 moves: ↓4 ↑2". L2: "4 untied right"; tie = "2 and 2 left".
L3: mini-cards ♠♠ first with `\dfrac46\cdot\dfrac35=\dfrac25`. L4: last two one of each, "8 of 15" → `\dfrac{8}{15}`.
L5: `\dfrac25+\dfrac8{15}=\dfrac{14}{15}`. L6: `\dfrac12\cdot\dfrac{14}{15}=\dfrac7{15}` and `4+\dfrac7{15}=\dfrac{67}{15}` reveal.
**recap** (chapter "Recap"). L1–L2: the gap path from sol2 with "↑ = ↓ when start = end". L3: `<SignOff text="See you at the next one!" />`.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice". Hook "Think It's 9/2?" at 96 px with "9/2" in red (#ef4343). Figure: big row of six cards,
cards 1–2 face up (♥ ♠), cards 3–6 face down, a speech bubble "♥ or ♠?" over card 3. No answer, no choices, no captions.
