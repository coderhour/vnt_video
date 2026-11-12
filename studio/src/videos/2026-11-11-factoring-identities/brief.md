# Build brief: 2026-11-11-factoring-identities

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND
`.claude/skills/math-explainer/SKILL.md` steps 4–8). Model in tone and build: `studio/src/videos/2026-11-11-pythagorean-theorem/`.
No `question_id`: `meta.json` gets `"contest": "AMC 10"`, `"formula": "amc10-factoring"`. Badge (Explainer `badge` prop):
`AMC 10 Core Formula`. `narration.json` and `verify.py` are the contract: don't change maths or meaning (reword only for
TTS, and list each rewording). Line numbers below are 1-based per scene. 85 lines.

## Colours (fixed for the whole video, figure AND KaTeX)
- a = violet `C.violet` #7b61ff, b = amber `C.amber` #f59f0a. KaTeX: `{\color{#7b61ff}a}`, `{\color{#f59f0a}b}`.
- Area pieces: a² square = violet tint `C.violetSoft`; b² square = amber tint `rgba(245,159,10,0.16)`; every a×b
  rectangle = blue tint `rgba(60,131,246,0.14)` with blue `C.blue` outline (blue means "ab" only, nowhere else).
- The shape a proof is building ((a−b)² square, the (a−b)×(a+b) rectangle) = green `C.primary` outline + `C.primarySoft`.
- Neutral cut pieces (proof3's two rectangles): pale grey `#eef0f6` / `#e2e6f0`, each with its own 3 px ink outline.
- Wrong moves red `C.red`, correct answers success green. In the examples the numbers are ink; when a number plays the
  role of a or b, put a small violet "a" / amber "b" tag above it (don't colour unrelated letters n, m, k violet/amber).

## Formula card (formulas, summary, thumbnail)
Three rows, ≥ 72 px, built term by term as they are spoken:
1. `(a+b)^2 = a^2 + 2ab + b^2`
2. `(a-b)^2 = a^2 - 2ab + b^2`
3. `a^2 - b^2 = (a-b)(a+b)`
Row labels left of each: "①", "②", "③" (formula one/two/three are referred to by number later: ex3-solve1 L2).

## Scenes
**intro** (frame 0, no fade): big centred `101^2 - 99^2 = \;?` (≥ 120 px), a small stopwatch icon with "10 s" and a
crossed-out calculator icon (L1 "no calculator"). L2: the three formula rows fly in small under it (preview), title
"Factoring Identities" (≥ 96 px). Do NOT show 400 here.

**formulas** L1–L3 build rows ①②③ (left half), each term highlighted as spoken. Right half: a tiny thumbnail of the
matching proof figure (the 4-piece square for ①, square with strips for ②, the L-shape for ③), just as icons, no motion.
L3 tag "difference of squares" under ③. L4 pill "any numbers a, b" and a two-way arrow under row ③:
`→ multiply out` / `← factor`.

**check** (right panel rows, one per line, never skip):
L1 `101^2 - 99^2`, tags "a" over 101 and "b" over 99. L2 `= (101 - 99)(101 + 99)`. L3 `= 2 \times 200 = 400` (reveal
here, soft chime at END of L3). L4 second column "the long way": `101^2 = (100 + 1)^2 = 10000 + 200 + 1 = 10201`
(say/show 10 000 + 200 + 1 on L4; the 10201 total may appear on L4's end, it's spoken in L6). L5
`99^2 = (100 - 1)^2 = 10000 - 200 + 1 = 9801`. L6 `10201 - 9801 = 400` ✓ (green tick).

## Proof figures — THE key visuals, build them exactly
All in maths coords, y up, unit = 80 px, a = 5 units, b = 2 units (a ≠ 2b so it doesn't look special). Never write
numbers on these figures, only letters. Outer-edge labels violet `a` / amber `b`, with small tick marks at the split.
Proof rows go in a right-hand panel, one row per line.

### proof1: (a+b)² (4 lines)
Big square (0,0)–(7,7).
- L1 outline draws; bottom and left edges labelled `a + b` (a part violet, b part amber); centre label `(a+b)^2`.
- L2 ticks at x = 5 on top/bottom and y = 5 on left/right; edge segments labelled a (0–5) and b (5–7) on all 4 sides;
  dashed cut lines x = 5 and y = 5 draw.
- L3 the four pieces tint and separate by pure translations of 0.3 units (35 frames, one after another):
  a² = (0,0)–(5,5) violet, moves (−0.3,−0.3); b² = (5,5)–(7,7) amber, moves (+0.3,+0.3);
  ab = (5,0)–(7,5) blue [b wide, a tall], moves (+0.3,−0.3); ab = (0,5)–(5,7) blue [a wide, b tall], moves (−0.3,+0.3).
  Labels inside: `a^2`, `b^2`, `ab`, `ab`.
- L4 row `(a+b)^2 = a^2 + 2ab + b^2`, each term lighting up its piece(s) (2ab lights both blue rectangles); pieces slide
  back together; tick ✓.

### proof2: (a−b)² (7 lines)
Square (0,0)–(5,5), violet outline, sides labelled `a` (left, bottom).
- L1 square draws, label `a^2` in it. L2 the target square (0,0)–(3,3) gets a green outline, sides labelled `a - b`;
  the strip widths labelled `b` (top band y 3–5 on the left edge, right band x 3–5 on the bottom edge).
- L3 top strip (0,3)–(5,5) [a wide × b tall] tints blue, label `ab`, slides up by (0,+2.6) to (0,5.6)–(5,7.6).
  Row 1 builds: `a^2 - ab`.
- L4 right strip (3,0)–(5,3) [b wide × (a−b) tall] tints light blue with a DASHED blue outline (it is NOT a full ab),
  slides right by (+2.6,0) to (5.6,0)–(7.6,3). Its edges labelled `b` (bottom) and `a - b` (right).
- L5 a dashed ghost square (5.6,3)–(7.6,5) labelled `b^2` appears on top of the strip, showing "strip + b² = b × a";
  row beside it: `b(a-b) = ab - b^2`.
- L6 row 1 completes: `(a-b)^2 = a^2 - ab - (ab - b^2)`; the remaining green square (0,0)–(3,3) pulses.
- L7 row 2: `= a^2 - 2ab + b^2`; on "adds it back" the `- (\,\dots - b^2)` part highlights and turns into `+ b^2`
  (green). Tick ✓.
No piece ever overlaps another during a move (both strips leave by straight translations into empty space).

### proof3: a² − b² (6 lines)
Square (0,0)–(5,5) again.
- L1 the corner (3,3)–(5,5) tints amber `b^2`, then slides right by (+5.5,0) to (8.5,3)–(10.5,5) and fades to 0 by
  the end of L1 (its path crosses nothing). A dashed ghost outline of the hole stays at (3,3)–(5,5) until L3.
- L2 label `a^2 - b^2` on the L-shape; a dashed cut line from (0,3) to (3,3) splits it into
  bottom rectangle R1 = (0,0)–(5,3) [a wide × (a−b) tall, grey #eef0f6] and top-left strip R2 = (0,3)–(3,5)
  [(a−b) wide × b tall, grey #e2e6f0]. Each gets its own outline. Edge labels: R1 bottom `a`, R1 right `a - b`;
  R2 top `a - b`, R2 left `b`.
- L3 R2 moves, one step at a time (~35 frames each), labels riding with it:
  (i) lift by (0,+1.2) → (0,4.2)–(3,6.2); (ii) rotate 90° clockwise about its centre (1.5,5.2) → (0.5,3.7)–(2.5,6.7)
  [now b wide × (a−b) tall]; (iii) slide right by (+4.5,0) → (5,3.7)–(7,6.7); (iv) slide down by (0,−3.7) → (5,0)–(7,3).
  Checked: none of these states overlaps R1 (0..5 × 0..3). The ghost hole fades out during (i).
- L4 green outline around (0,0)–(7,3); bottom edge labelled `a` + `b` = `a + b`, left edge `a - b`.
- L5 row `a^2 - b^2 = (a-b)(a+b)` big, strong motion beat (shotcraft reveal), soft chime at line end.
- L6 three mini figures side by side (final states of proof1–3) with "same area, counted two ways".

## ex1, ex1-solve (bank c1-829, choices dropped: Example 1 has no choices)
- ex1 L1–L2 the expression on one row (≥ 60 px): `50^2 - 49^2 + 48^2 - 47^2 + \cdots + 22^2 - 21^2`, terms appear as
  spoken; L2 "= ?".
- ex1-solve L1 the `-` signs between pair members pulse; tag "difference of squares". L2 brackets group the pairs:
  `(50^2 - 49^2) + (48^2 - 47^2) + \cdots + (22^2 - 21^2)`; first pair glows, tags "a" over 50, "b" over 49.
- L3 `(50 - 49)(50 + 49) = 1 \times 99 = 99`. L4 each bracket morphs into its sum: `(50+49) + (48+47) + \cdots + (22+21)`
  (show 48+47 and 22+21 only as written terms, no totals). L5 row `50 + 49 + 48 + \cdots + 21`, chip "30 numbers".
- L6 rainbow arcs pairing 50↔21, 49↔22, … each labelled 71 (show 3 arcs + "⋯"), chip "15 pairs", then
  `15 \times 71 = 1065` — answer reveal, chime at END of L6. 1065 must not appear before L6.

## ex2, try2, ex2-solve1, ex2-solve2 (bank c1-845, choices CHANGED to 50, 99, 148, 149, 150)
- ex2 L1 question card: "How many integers from 1 to 200 can be written as a² − b²?" L2 "a, b positive integers, a > b".
  L3 chips (A) 50 (B) 99 (C) 148 (D) 149 (E) 150. try2: standard pause card + `<Countdown seconds={5}>`.
- **The number grid** (main visual of ex2-solve*): 4 columns × 10 rows holding 1–40 (row r: 4r−3, 4r−2, 4r−1, 4r),
  cells ~70 px, then a "⋮ up to 200" row. Column headers by remainder when divided by 4: "1 more", "2 more", "3 more",
  "multiple of 4". This layout makes each rule a whole column.
- ex2-solve1 L1 row `a^2 - b^2 = (a-b)(a+b)`. L2 a bracket under the two factors: "differ by 2b → same parity";
  two pills "odd × odd" / "even × even". L3 `odd × odd = odd`, `even × even = 4 × \dots`. L4 the "2 more" column
  (2, 6, 10, …) turns red with ✗.
- ex2-solve2 L1 cells 5 and 7 turn green with mini labels `3^2-2^2`, `4^2-3^2`. L2 `(k+1)^2 - k^2 = 2k + 1`, the whole
  odd columns turn green EXCEPT 1. L3 cells 8, 12 green with `3^2-1^2`, `4^2-2^2`. L4 `(k+1)^2 - (k-1)^2 = 4k`,
  multiples-of-4 column green from 8 down. L5 cells 1 and 4 grey ✗ with `1 = 1 \times 1`, `4 = 2 \times 2`
  (small note "1 × 4: odd × even ✗"), each "→ b = 0".
- L6 counters: `3, 5, \dots, 199 → 99` and `8, 12, \dots, 200 → 49`. L7 `99 + 49 = 148` — answer reveal, chip C green,
  chime at END of L7. 148 must not appear earlier (no running counter that passes it).
- L8 chip B (99) grey tagged "odd only", chip A (50) grey tagged "4, 8, …, 200". L9 chip D (149) tagged "+1 or +4",
  chip E (150) tagged "+1 and +4".

## ex3, try3, ex3-solve1, ex3-solve2 (bank c1-636, choice 706 CHANGED to 756)
- ex3 L1 question card: "For which positive integers n is n(n + 100) a perfect square?" L2 "Find the sum of all such n."
  + chips (A) 80 (B) 576 (C) 626 (D) 656 (E) 756. try3 pause card.
- ex3-solve1 (rows left, one per line): L1 `n(n+100) = m^2` → `n^2 + 100n = m^2`. L2 `100n = 2 \cdot 50 \cdot n`,
  with the formula-① area picture on the right reused: square side `n + 50` split at n, pieces `n^2` (violet tint),
  two `50n` strips (blue), and the corner `50^2 = 2500` (amber, DASHED = missing). Tag "a" on n, "b" on 50 (here they
  play a and b of formula ①). L3 row `(n+50)^2 = n^2 + 100n + 2500`. L4 corner fills in; row
  `n^2 + 100n + 2500 = m^2 + 2500` then `(n+50)^2 = m^2 + 2500`. L5 `(n+50)^2 - m^2 = 2500`. L6
  `(n+50-m)(n+50+m) = 2500`, tags "a − b" and "a + b" over the brackets.
- ex3-solve2 L1 bracket "differ by 2m → same parity", "product even → both even". L2 table of the three even pairs:
  `2 \times 1250`, `10 \times 250`, `50 \times 50`. L3 the 50 × 50 row grey: `m = 0 → n = 0` ✗. L4 row
  `\dfrac{(n+50-m) + (n+50+m)}{2} = n + 50`. L5 table column "n + 50": 626 → "n": 576. L6 130 → 80. L7
  `576 + 80 = 656` — answer reveal (strong beat), chip D green, chime at END of L7. L8 chips A (80), B (576) grey tagged
  "only one". L9 chip C (626) tagged "n + 50", chip E (756) tagged "626 + 130".
  Don't show 576, 80 or 656 as results before their lines.

## traps (red ✗ / green ✓ cards, reuse proof1 figure small)
L1 red `(a+b)^2 \ne a^2 + b^2`. L2 `(3+4)^2 = 49`, `3^2 + 4^2 = 25`. L3 proof1 mini figure with the two blue rectangles
flashing, `2 \times 3 \times 4 = 24`, `25 + 24 = 49`. L4 `99^2 = 10000 - 200 \;{\color{#21c45d}+\,1}`, with a struck-out red
`- 1`. L5 `5^2 - 3^2 = 16`, red `(5-3)^2 = 4` ✗. L6 green `(5-3)(5+3) = 2 \times 8 = 16` ✓.

## tips
L1 `a^3 - b^3 = (a-b)(a^2 + ab + b^2)`. L2 `a^3 + b^3 = (a+b)(a^2 - ab + b^2)`. L3 with a = 2, b = 1:
`8 - 1 = 7`, `1 \times (4 + 2 + 1) = 7` ✓. (No cube blocks: keep it a short card.)

## summary
Formula card (rows ①②③, ≥ 72 px) + "any numbers a, b" + memory hook "minus between two squares → factor". L1 highlights
rows ① and ② together (the ± form), L2 row ③. L3 three mini reminders: "Ex 1: paired squares → fast sum",
"Ex 2: which numbers → parity", "Ex 3: complete the square → factor". Last line =
`<SignOff start={at(scene, 3, 0.6)} text="Go factor something, see you soon!" />` (start late in L4 so the card shows first).

## Thumbnail (`Thumb` on `ThumbFrame`)
Chip `AMC 10 Formula`. Hook lines `101² − 99²` / `in 10 seconds?` (≥ 96 px, fit the 560 px column; check it). Figure:
proof3 mid-move, big: R1 grey, R2 turned and halfway to its slot (state iii), dashed green outline of the target
(a−b)×(a+b) rectangle, letters a/b on edges. Never show 400.

## Meta (videos/2026-11-11-factoring-identities/meta.json)
```json
{"title": "AMC 10 Core Formula: Factoring Identities — Proof + 3 Problems",
 "description": "AMC 10 core formula: factoring identities, with a visual proof and AMC-style practice problems (basic to hard).\nWhy is (a + b)² = a² + 2ab + b², and why does a² − b² factor into (a − b)(a + b)? We cut squares into pieces and rearrange them, then use the formulas for a fast sum, to find which numbers are a difference of two squares, and backwards to build a perfect square.\nPlus the three traps to avoid and the cube formulas.\n\n<chapters from tts.py>\n\nVantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.\n\nSound effects: Freesound (CC0).",
 "pinned_comment": "How many integers from 1 to 200 can be written as a² − b², where a and b are positive integers and a > b? Comment your answer before you watch the solution!",
 "created": "2026-11-11", "contest": "AMC 10", "formula": "amc10-factoring",
 "tags": ["AMC 10", "AMC 10 formulas", "Factoring identities", "math competition", "Vantee", "math for kids"],
 "posts": [],
 "short": {"title": "Why a²−b² = (a−b)(a+b)? One cut proves it #Shorts",
           "description": "Cut a corner off a square, move one strip, and a² − b² turns into (a − b)(a + b).\n\nFull lesson with the proof and 3 practice problems: {full_video_url}\n\n#math #amc10 #mathformula",
           "tags": ["AMC 10", "Math Formula", "MathTok", "Math Tips"], "posts": []}}
```
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-11-factoring-identities <sec>`.

## Short (short/narration.json, ~30–35 s)
Chip "AMC 10 · Core Formula" (no challenge number). Big figure = proof3 figure re-laid out for 1080 × 1920
(unit ≈ 110 px, a = 5, b = 2, centred at y ≈ 1000), formula row on top.
- **hook** (frame 0, no fade): `a^2 - b^2 = (a-b)(a+b)` at ≥ 84 px, y ≈ 400, and the a × a square with its b × b
  corner outlined amber (frame 0 figure).
- **proof** reuses the long video's **proof3** animation, big: L1 corner tints amber and flies out (fade).
  L2 label `a^2 - b^2`, the cut line, R1 / R2 grey. L3 R2 lift → turn → slide right → slide down (SFX.whoosh on each
  move, something changes every 2–3 s). L4 green outline of (0,0)–(7,3), edges `a + b` / `a - b`, zoom in ~1.3 on the
  finished rectangle then back.
- **use** reuses the long video's **check** rows: L1 `101^2 - 99^2 = (101-99)(101+99) = 2 \times 200`. L2 answer chip
  `400` pops on the word "four hundred" (SFX.riser 31 frames before, chime + confetti at line end).
- **reveal** "Save this for the AMC 10! …" with `<CtaPill start={at(scene, 0)} />`; during it the figure animates back to
  the frame-0 state (a × a square, amber corner outlined) so the last frame matches frame 0 (clean loop).
Numbers in the short: 101, 99, 2, 200, 400 only (all from the long video's check scene).
