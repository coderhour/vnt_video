# Build brief: 2026-11-12-combinations

AMC 8 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`. No `question_id`: `meta.json` has
`"contest": "AMC 8"`, `"formula": "amc8-combinations"`. Badge (Explainer `badge` prop): `AMC 8 Core Formula`.
`narration.json` (85 lines) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
`narration.json` uses `"caption_digits": true` plus a `"captions"` override map (lines where "one" is a number, and
"n − 1"). If you reword a line that has an override, update its key in `captions` too.
Line numbers below are 1-based within each scene.
Likely TTS reword spots (reword only if `--check` flags them): the letter lists in says L3–L4 ("A with B, A with C…",
"B with A") and proof L4 ("A, B, C" / "B, A, C"). Do NOT show or say Pascal's rule, Pascal's triangle or grid paths
(a later AMC 10 video does those). Notation: always `\binom{n}{k}`, spoken "n choose k"; `C(n, k)` appears only once (says L5).

## Colours (one per quantity, whole video, figure AND KaTeX)
- **n** (how many to choose from, the pool) = blue `C.blue` #3c83f6.
- **k** (how many are picked) and the "k numbers" braces = violet `C.violet` #7b61ff.
- the **countdown / ordered lists** (n × (n−1) × …: 60 lists, 336, 42 hand-counts) = teal #0ea5a4 (local constant).
- the **repeats** k! (orders of one group: 6, 2, "counted twice") = amber `C.amber` #f59f0a.
- the **groups / the answer** (the value of n choose k: 6 pairs, 10 teams, 21 handshakes, 56, 115, 200) = primary green `C.primary` #0cc281.
- Example 2 only: girls = rose #e64980 (circles), boys = slate #475569 (rounded squares).
- Traps red `C.error` #ef4343, correct answers success green.
- Tokens (kids A–E, friends A–D): 96 px circles, pale neutral fill #e8edf5 (dark-mode token to match), 2 px slate
  outline, letter 52 px ink. A picked token gets a violet ring. A **list chip** (an ordered pick) = rounded rect with a teal
  outline and its letters in order ("A B C", 48 px); a **group** = a green rounded frame or green pill around the letters.
- KaTeX formula card (≥ 96 px):
  `\binom{{\color{#3c83f6}n}}{{\color{#7b61ff}k}} = \dfrac{\color{#0ea5a4}{\color{#3c83f6}n}\times({\color{#3c83f6}n}-1)\times\cdots}{\color{#f59f0a}{\color{#7b61ff}k}\times({\color{#7b61ff}k}-1)\times\cdots\times 1}`
  with a violet `\underbrace` "k numbers" under the top AND the bottom (use `\overbrace` on top if it reads better).
  Factorial card: `\binom{n}{k} = \dfrac{n!}{k!\,(n-k)!}` (n blue, k violet, k! amber).

## Figure H: the handshake circle (intro, hands)
Seven friend tokens (unlabelled person icons or plain tokens, 80 px) on a circle, centre (520, 470), radius 290, screen px:
P0 (520, 180), P1 (747, 289), P2 (803, 535), P3 (646, 731), P4 (394, 731), P5 (237, 535), P6 (293, 289).
Right panel x 1100–1880 holds the rows. Segments 4 px.
- **intro** L1 (frame 0: the seven tokens already on screen): P0's six segments draw out one after another (teal, ~6 frames
  each) with a small hand icon at P0's end; chip `6` teal; row `7 \times 6 = 42` (teal 42) with a red "?" then on "NO!" a red
  stamp ✗ over the 42. L2 all 21 segments flash in once (green, thin), green counter `21` (96 px) on "twenty-one", then the
  title card "Combinations" (≥ 96 px) top of the stage. Do not explain the halving yet.
- **hands** L1 card `\binom{n}{2} = \dfrac{n(n-1)}{2}` (n blue, ÷2 amber). L2 Figure H back (no segments), chip "7 friends".
  L3 P0's six segments again (teal) with `6`; then every friend's spokes counted at once by a teal counter
  `7 \times 6 = 42`. L4 the P0–P1 segment glows: a teal hand mark at BOTH ends, amber tag `counted twice`; row
  `42 \div 2 = 21` (amber 2, green 21); all 21 segments turn green. L5 pill "count, then divide by the repeats". Hold 1.5 s.

## says + formula (pairs of A–D, notation, formula card, factorial)
- **says** L1 three small chips "team", "group of books", "handshake" under a heading "order doesn't matter".
  L2 tokens A, B, C, D at (220, 330), (400, 330), (580, 330), (760, 330). L3 pair chips appear as said, each with a line
  briefly joining its two tokens: right panel rows of chips (green frames, letters 48 px):
  row 1 `AB AC AD` at y 300, row 2 `BC BD` at y 420, row 3 `CD` at y 540 (chips 130 px wide, x from 1100, 30 px gaps).
  Green counter `6` on "Six pairs". L4 a ghost chip `BA` (teal, dashed) slides onto `AB`, merges, amber tag "same pair".
  L5 card `\binom{4}{2} = 6` (≥ 96 px) with `C(4, 2)` beside it, label "4 choose 2" (48 px). No other number.
- **formula** L1 the formula card, built term by term (top countdown, then bottom countdown, then the two braces).
  L2 row `\binom{4}{2} = \dfrac{4 \times 3}{2 \times 1} = \dfrac{12}{2} = 6` ✓ (4 blue, 2 violet, 6 green).
  L3 three condition pills: "k different things from n", "order doesn't matter", "no repeats".
  L4 row `5! = 5 \times 4 \times 3 \times 2 \times 1` with the label "5 factorial". Do NOT write `= 120` (never said).
  L5 the factorial card under the first card; both stay. Hold 0.5 s.

## Figure P: teams of three from five kids (proof) — THE key visual, build it exactly
Screen px (y down). Stage until L5: tokens A–E in a row at y 200, x = 200, 340, 480, 620, 760. Three slot boxes
(150 × 150 px, labels "1st", "2nd", "3rd" above, 40 px) at x = 1150, 1340, 1530 (left edges), y 260–410; a `×` between boxes.
Right-panel rows from y 500, x 1150–1880.
- L1 tokens appear in turn on "A, B, C, D and E"; violet chip `k = 3`, blue chip `n = 5`.
- L2 a demo pick: token A flies into "1st", B into "2nd", C into "3rd" (one at a time, ~20 frames, straight lines, each
  token keeps its ring while it moves). The boxes now read a teal list chip "A B C" underneath.
- L3 the tokens return; counts appear in the boxes on the words: `5`, `4`, `3` (teal, 80 px); row
  `5 \times 4 \times 3 = 60` (teal 60), label "lists".
- L4 two list chips side by side: "A B C" (1240, 650) and "B A C" (1500, 650); a green group frame wraps both, with the
  label "same team" (green). Nothing else changes.
- L5 three tokens A, B, C line up in a mini row and swap places through their orders (fast, ~8 frames per order, honest
  swaps only); row `3 \times 2 \times 1 = 6` (amber 6).
- L6 the stage clears to the **grid**: 10 rows × 6 columns of list chips, chips 140 × 60 px, letters 46–48 px.
  Column c (0..5) left edge x = 120 + 156c; row r (0..9) top y = 150 + 66r (last row bottom y = 804, keep above 860).
  Row r = team r in this order: ABC, ABD, ABE, ACD, ACE, ADE, BCD, BCE, BDE, CDE. Within a row the six chips are that team's
  orders in this order (for ABC): ABC, ACB, BAC, BCA, CAB, CBA (same pattern for every team, letters in alphabetical rank).
  On L6 ONLY row 0 fills, one chip at a time (~12 frames each), amber brace above the six columns labelled `6 orders`
  (above y 140; check it doesn't hit the chapter pill). A green team pill `ABC` at the row's right end, x 1080–1180.
- L7 rows 1–9 fill, one row at a time (~10 frames per row: its six chips pop left to right, then its green team pill).
  Each row gets its own faint pastel tint behind it so the rows read as separate groups. No running counter (its numbers aren't spoken): the
  `5 \times 4 \times 3 = 60` row glows when the last row lands.
- L8 a green counter ticks 1 → 10 down the team pills; row `60 \div 6 = 10` (teal 60, amber 6, green 10), then
  `\binom{5}{3} = 10`. Strong motion beat (the ten pills glow in a wave), soft chime at the END of the line.
  Do NOT show 10 anywhere before this line.
- L9 right panel (grid stays, dimmed to 50 %): rows `\text{lists} = n \times (n-1) \times \cdots` (teal, violet brace
  "k numbers") and `\text{each group appears } k! \text{ times}` (amber).
- L10 boxed `\binom{n}{k} = \dfrac{n \times (n-1) \times \cdots}{k!}`, the formula card glows.
- L11 row `\dfrac{5!}{2!} = \dfrac{5 \times 4 \times 3 \times \cancel{2 \times 1}}{\cancel{2 \times 1}} = 5 \times 4 \times 3`
  (the `2 × 1` strike-through lands on "cancels"; no `= 60` here). Then the factorial card flashes once.
- L12 tie-back card: "Count in order, then divide out the repeats." Hold 1 s.

## Figure E1: library books (ex1, ex1-solve, short `use`)
Eight book spines in a row on a shelf line: rects 70 × 210 px, x = 140 + 90i (i 0..7), bottom at y 520, each a different
soft neutral shade (no numbers, no colours from the palette above). Heading "Ava's trip" (64 px). Right panel rows x 1100–1880.
- ex1 L1 books appear; chip `take 3` (violet 3). L2 three books lift 40 px and get a green outline, a dashed group frame
  "a group"; then they drop and three others lift (deterministic), "?" on the total. No choice chips in Example 1.
- ex1-solve L1 pill "order doesn't matter → choose". L2 chips `n = 8` (blue), `k = 3` (violet).
  L3 row `8 \times 7 \times 6 = 336` (teal). L4 rows `3 \times 2 \times 1 = 6` (amber), `336 \div 6 = 56`, `\binom{8}{3} = 56`;
  answer chip `56` green — chime at END of line. L5 red tag `336` ✗ "every book in every order".
- Do NOT show 336 before L3 or 56 before L4.

## Figure E2: the committee (ex2, try2, ex2-solve)
Question card on top. Six slate boy tokens (rounded squares 80 px) at y 300, x = 160 + 110i (i 0..5); four rose girl
tokens (circles 80 px) at y 460, x = 160 + 110i (i 0..3). Labels "6 boys" (slate), "4 girls" (rose), 48 px. Rows on the right.
- ex2 L1 tokens appear; chip `committee of 4`. L2 pill "at least 2 girls" (rose). L3 choice chips A–E: 90, 114, 115, 130, 195.
- try2: `<Countdown seconds={5}>`, question + tokens + chips visible.
- ex2-solve L1 three case columns appear as headers: "2 girls", "3 girls", "4 girls" (rose) with a `+` between them.
  L2 under "2 girls": rows `\binom{4}{2} = 6` (rose) and `\binom{6}{2} = 15` (slate) — no working on screen (not spoken);
  two girl tokens and two boy tokens ring as an example committee.
  L3 row `6 \times 15 = 90`. L4 under "3 girls": `\binom{4}{3} = 4`, `\binom{6}{1} = 6`, `4 \times 6 = 24`.
  L5 under "4 girls": the four girl tokens ring, `1`. L6 row `90 + 24 + 1 = 115`; chip 115 green — chime at END of line.
  Do NOT show 115 (other than its choice chip) before L6.
- L7 pill "all − bad". L8 rows `\binom{10}{4} = 210` (no working on screen),
  `\text{no girls: } \binom{6}{4} = 15`. L9 row `\text{one girl: } 4 \times \binom{6}{3} = 4 \times 20 = 80`.
  L10 row `210 - 15 - 80 = 115` ✓.
- L11 chip 90 grey + tag "exactly 2 only"; chip 114 grey + tag `90 + 24`. L12 chip 130 grey + tag `210 - 80`;
  chip 195 grey + tag `210 - 15`.

## Figure E3: the dot grid (ex3, try3, ex3-solve) — draw it as stated (3 rows of 4) before any highlight
Maths coords (x 0..3, y 0..2, y up) → screen x = 260 + 200x, y = 700 − 200y: columns x 260, 460, 660, 860; rows y 700, 500,
300. Dots 18 px radius, ink. Right panel x 1100–1880. Lines through dots are 6 px, extended 40 px past the end dots.
- ex3 L1 the 12 dots appear row by row; a small `1` unit tick between two neighbours. L2 a sample triangle (0,0), (2,1),
  (1,2) drawn green, fades. L3 choice chips 196, 200, 204, 208, 220.
- try3: `<Countdown seconds={5}>`.
- ex3-solve L1 three dots ring violet one after another, pill "3 corners → choose".
  L2 rows `12 \times 11 \times 10 = 1320` (teal), then `3 \times 2 \times 1 = 6` and `\binom{12}{3} = 1320 \div 6 = 220` (blue 12, violet 3, amber 6). L3 a red "no triangle" demo: three dots of the bottom row
  ring red, a flat line through them, ✗.
- L4 the three rows light one at a time (slate lines), each with tag `\binom{4}{3} = 4`; row `3 \times 4 = 12`.
- L5 the four columns light one at a time, tag `1` each; row `4 \times 1 = 4`.
- L6 ONE slant: (0,0)–(1,1)–(2,2), drawn up to the right.
- L7 the other three slants drawn ONE AT A TIME (~25 frames each): (1,0)–(2,1)–(3,2) (up to the right), then
  (0,2)–(1,1)–(2,0) and (1,2)–(2,1)–(3,0) (down to the right); tags `2` (up) and `2` (down), then `4` on "That's four more".
- L8 a ghost steep line from (0,0) through (1,2) runs off the top (would need a 5th row) and a ghost flat-ish line from
  (0,0) through (2,1) runs off the right (would need a 5th column), both dashed red ✗.
- L9 row `12 + 4 + 4 = 20`. L10 row `220 - 20 = 200`; chip 200 green — strong motion beat (the dots pulse, a few sample
  triangles flash green), chime at END of line. Do NOT show 200 (other than its choice chip) before L10.
- L11 chip 204 grey + tag `220 - 12 - 4`; chip 208 grey + tag `220 - 12`. L12 chip 196 grey + tag `220 - 12 - 4 - 4 - 4`;
  chip 220 grey + tag "no lines taken away".

## Traps, tips, summary
- **traps** L1 red header "Trap 1". L2 five tokens A–E; two job badges "President" and "Vice" on A and B, then they swap
  (B President, A Vice): two different cards side by side. L3 rows `5 \times 4 = 20` ✓ (teal) and red
  `\binom{5}{2} = 10` "pairs, not jobs". L4 pill "swap two picks: new? → order matters".
  L5 red row `60 \div 3 = 20` ✗ "Trap 2". L6 the six orders of A B C (mini chips) and `60 \div 6 = 10` ✓.
  L7 "Trap 3": the four rose girls, two ringed "must-haves", then a frame "any 2 of the other 8" around the other 8 tokens.
  L8 rows `\binom{4}{2} = 6`, `\binom{8}{2} = 28`, red `6 \times 28 = 168` ✗ (vs 115).
  L9 one committee {girl 1, girl 2, girl 3, boy 1} shown THREE times stacked; in each copy a different pair of its girls
  carries the "must-have" ring (1+2, 1+3, 2+3); tag `counted 3 times`.
- **tips** L1 row `\binom{10}{3} = \dfrac{10 \times 9 \times 8}{3 \times 2 \times 1}`. L2 strike-throughs: 9 and 3 → `3`,
  8 and 2 → `4`; row `10 \times 3 \times 4 = 120` (green). L3 ten tokens (two rows of five, unlabelled): three ringed green
  "team", the other seven ringed violet "left out"; then the rings swap roles (team of 7, 3 left out). L4 rows
  `\binom{10}{7} = \binom{10}{3} = 120` and the card `\binom{n}{k} = \binom{n}{n-k}`.
- **summary** (the screenshot frame): the formula card big + the factorial card + the handshake card `\dfrac{n(n-1)}{2}` +
  pill "order doesn't matter". L3 three mini reminders "Books: one group", "Committee: cases, then add",
  "Dots: all − lines". Last line = `<SignOff start={at(scene, 3, 0.6)} text="Choose wisely!" />` (0-based: line 4).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, hook lines `6 Lists =` / `1 Team?` (96 px; check the 560 px column), figure: the six
list chips of A B C (Figure P row 0, big, two rows of three) with teal outlines, arrows converging into one green team pill
`{A, B, C}`. The card `\binom{n}{k}` may appear small. Never an example's answer (no 56, 115, 200) and no 10.

## Meta
`videos/2026-11-12-combinations/meta.json` is written; add the chapter list from `tts.py` in place of `<chapters>`.
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-combinations <sec>` (step 7).

## Short (`short/narration.json`, 1080×1920; chip "AMC 8 · Core Formula", no challenge number)
Use the mean-sum short's header (`style` brisk, `line_gap` 0.15, `scene_tail` 0.4, `caption_digits` true). Lines (reword
only for TTS):
```
hook:   "AMC eight formula! Why do we DIVIDE when we count teams?"
proof:  "Pick a team of three from five kids. In order, that's five times four times three: sixty lists."
        "But A, B, C and B, A, C are the same team. Three kids line up six ways."
        "So every team shows up six times. The sixty lists sort into rows of six."
        "Sixty over six: ten teams. Count in order, then divide out the repeats!"
use:    "Ava takes three of eight books. Eight times seven times six is three hundred thirty-six."
        "Divide by three times two times one, six: fifty-six groups!"
reveal: "Save this for the AMC 8! Which formula should I do next? Tell me below!"  (hold 0.8)
```
- **hook** frame 0: tokens A–E (≈ 130 px) in a row at y ≈ 700, the card `\binom{n}{k}` (96 px) at y ≈ 385, three empty
  slot boxes at y ≈ 950. No fade-in.
- **proof** L1 A, B, C fly into the slots (whoosh), counts `5 4 3`, row `5 × 4 × 3 = 60` (teal). L2 chips "A B C" and
  "B A C" merge into one green team pill; row `3 × 2 × 1 = 6`. L3 the grid re-laid out for 9:16: 10 rows × 6 chips
  (chips ≈ 140 × 70, rows from y ≈ 560), row 0 fills chip by chip, then the other rows one at a time (`SFX.click` on every
  2nd row). L4 the team pills glow in a wave, row `60 ÷ 6 = 10` (zoom 1.3 on one row and back).
- **use** Figure E1 re-laid out (books in a row at y ≈ 700). L1 three books lift, rows `n = 8`, `k = 3`,
  `8 × 7 × 6 = 336`. L2 rows `3 × 2 × 1 = 6`, `336 ÷ 6 = 56`; answer chip `56` pops on "fifty-six" (riser 31 frames
  before, chime at line end).
- **reveal** `<CtaPill start={at(scene, 0)} />`; the last frame returns to frame 0's figure (same place) for a clean loop.
Every number in the short comes from the long video (5, 4, 3, 60, 6, 10, 8, 7, 336, 56), checked in verify.py.
