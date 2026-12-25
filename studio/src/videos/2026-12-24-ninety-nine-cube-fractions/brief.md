# Builder brief: 2026-12-24-ninety-nine-cube-fractions

Question `amc_practice_amc10_algebra_template:c3-014` (AMC 10, level 4): value of ∏ (k³ − 1)/(k³ + 1), k = 2 to 100.
Choices A 2/3, B 3367/5050, C 3371/5050, D 3373/5050, E 3377/5050. Answer **B, 3367/5050**. Variant (k = 3 to 9): **13/15**.
`verify.py` asserts every number below. 58 lines, 853 words (expect about 6:50: if the timeline passes 7:00, cut the holds, not the maths).
Hook pattern: guess first ("above or below one half?"), as assigned. Sign-off: "Keep exploring!".
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the chapter list from tts.py.
Nearest earlier videos: `2026-12-01-twenty-fraction-dare` ((n⁴+4)/(n²+1)², also two chains, but a different factoring) and
`2026-12-14-eighteen-brackets-product`. Not duplicates; reuse their chain/cancel components if handy, but keep a different look for the intro and Thumb.

## Global rules
- No geometric figure. The "figure" is the product card `\displaystyle\prod_{k=2}^{100}\dfrac{k^3-1}{k^3+1}` (≥ 80 px).
- Colours all through: linear part (k−1)/(k+1) = green #0cc281, quadratic part (k²+k+1)/(k²−k+1) = purple #7b61ff, survivors = amber ring, cancelled = grey with a strike.
- Never show 3367 alone, 3367/5050 as a result, or B highlighted before sol1-answer line 1 (3367 alone may appear on sol1-chain2 line 8, its spoken line). The neutral choice row is fine.
- Never show "above 1/2" or "about 2/3" before sol1-answer line 2. Never show 13/15 before variant-answer line 3.
- Cancelling: ALWAYS strike both partners (one top AND one bottom, same number) in the same beat. Survivors are never struck. A row with "⋯" must keep its last two terms, so both end survivors are really on screen.
- Always `\dfrac`, digits ≥ 48 px. Rows end before x ≈ 1880, stage stays above y ≈ 860. Doubled backslashes in JS strings.
- In lines below, L0 = first line of the scene.

## Scenes
**intro** (chapter "The question", ≤ 8 s). From frame 0, centre: `\dfrac79 \times \dfrac{26}{28} \times \dfrac{63}{65} \times \cdots \times \dfrac{999999}{1000001}` (k = 2, 3, 4, …, 100), with a small "99 fractions, each < 1".
L1: a 0-to-1 number line under it (0 at x = 460, 1/2 at x = 960, 1 at x = 1460), left half tinted "below?", right half tinted "above?", with equal weight. NO marker for the product.

**question** (hold 0.6). L0: the product card, top centre. L1: under it "k = 2, 3, 4, …, 100" and "What is the product?".
L2: choice row; chip A `\dfrac23` pulses, then the bottoms 5050 of B–E pulse. L3: in B–E the shared "33" goes grey and the last two digits 67, 71, 73, 77 are highlighted, all in the same neutral colour. L4 name line: no change.

**asked** (hold 0.5). L0: arrow to ∏, label "multiply"; k=2 and 100 pulse. L1: `k=2:\ \dfrac{8-1}{8+1}=\dfrac79`, `k=3:\ \dfrac{27-1}{27+1}=\dfrac{26}{28}`, then ⋯.

**try1** pause: product card + choice row + `<Countdown seconds={5}>`.

**sol1-factor** (chapter "Solution 1: Two chains"). L0: title chip "factor, then cancel".
L1: `k^3-1=(k-1)(k^2+k+1)`, first factor green, second purple. L2: expansion row `k^3+k^2+k-k^2-k-1`; strike +k² with −k², then +k with −k; left with `k^3-1` ✓.
L3: `k^3+1=(k+1)(k^2-k+1)`; small grey check row `k^3-k^2+k+k^2-k+1 = k^3+1`.
L4: k = 4: `\dfrac{63}{65}=\dfrac{3\times21}{5\times13}` (3, 5 green; 21, 13 purple).

**sol1-split**. The fraction `\dfrac{(k-1)(k^2+k+1)}{(k+1)(k^2-k+1)}` pulls apart. L0: green `\dfrac{k-1}{k+1}` moves left. L1: purple `\dfrac{k^2+k+1}{k^2-k+1}` moves right.
L2: `\prod \text{(green)} \times \prod \text{(purple)}`, both lane headers "Chain 1", "Chain 2".

**sol1-chain1** (green). L0: `\dfrac13\cdot\dfrac24\cdot\dfrac35\cdot\dfrac46\cdot\dfrac57\cdots\dfrac{97}{99}\cdot\dfrac{98}{100}\cdot\dfrac{99}{101}`, building left to right; k labels (2, 3, 4…) small underneath.
L1: link the bottom 3 of 1/3 to the top 3 of 3/5 (two fractions later) and strike both; then bottom 4 of 2/4 with top 4 of 4/6. Then the rest strikes in a wave.
L2: amber rings on tops 1, 2 and then on bottoms 100, 101. Everything else struck.
L3: `\dfrac{1\times2}{100\times101}=\dfrac{2}{10100}=\dfrac1{5050}` (keep it as a green result card, corner).

**sol1-chain2** (purple). L0: a small table, header `\dfrac{k^2+k+1}{k^2-k+1}`, rows k = 2, 3, 4, 5. L1: fill 7/3, 13/7, 21/13, 31/21 as each is said (working small: `\dfrac{4+2+1}{4-2+1}` etc.).
L2: arrows from each top to the next bottom: 7→7, 13→13, 21→21; then a "?" after 31.
L3: "next bottom: k → k+1": `(k+1)^2-(k+1)+1`. L4: `=k^2+2k+1-k-1+1`. L5: `=k^2+k+1`, then a link to the numerator of the header fraction, "= this top" ✓.
L6: the full chain `\dfrac73\cdot\dfrac{13}7\cdot\dfrac{21}{13}\cdots\dfrac{10101}{9901}`, strikes sweep (7 with 7, 13 with 13, …; 9901 is struck too, by the top of k = 99), ring on the bottom 3 and on the last top. Until L7 draw the last top as `100^2+100+1`, not 10101.
L7: `100^2+100+1=10000+100+1=10101`. L8: `\dfrac{10101}{3}=3367` (purple result card).

**sol1-answer** (hold 1). L0: green card × purple card: `\dfrac1{5050}\times3367`. L1: `=\dfrac{3367}{5050}` + Answer badge B, choice B turns green, chime at the END of the line, the one strong motion beat.
L2: the intro number line returns with a dot at 2/3 of the way (x = 1127, same 460–1460 scale), "above 1/2". Label it "≈ 2/3", no decimals needed.

**sol2-small** (chapter "Solution 2: Start small"). A table with columns k | product so far | ÷ 2/3.
L1: k=2: 7/9; k=3: `\dfrac79\times\dfrac{26}{28}=\dfrac{13}{18}`. L2: k=4: `\dfrac{13}{18}\times\dfrac{63}{65}=\dfrac7{10}`; k=5: `\dfrac7{10}\times\dfrac{124}{126}=\dfrac{31}{45}`.
L3: a number line from 2/3 to 4/5 with a dashed wall at 2/3; dots at 7/9 ≈ 0.778, 13/18 ≈ 0.722, 7/10, 31/45 ≈ 0.689 step toward the wall (discrete dots, no continuous sweep). Factor `\dfrac23` slides out.
L4: third column: 7/6, 13/12, 21/20, 31/30. Show one check: `\dfrac23\times\dfrac76=\dfrac{14}{18}=\dfrac79` ✓.

**sol2-finish** (hold 1). L0: highlight 7 = 6+1, 13 = 12+1; then 6 = 2×3, 12 = 3×4 (also 20 = 4×5, 30 = 5×6), aligned with k = 2, 3, 4, 5, so "k × (k+1)" is visible.
L1: k = 100: `100\times101=10100`. L2: `\dfrac23\times\dfrac{10101}{10100}=\dfrac{2\times10101}{3\times10100}=\dfrac{3367}{5050}` (10101 ÷ 3 = 3367, 10100 ÷ 2 = 5050 as small notes) + B badge, soft chime at end.
L3: two pills: "small cases → quick check", "two chains → proof".

**traps** (chapter "Common traps"). L0: card A `\dfrac23` ✗ next to `\dfrac23\times\dfrac{10101}{10100}` (10101/10100 labelled "just above 1").
L1: a schematic zoom near the wall at 2/3: dots approaching from the right, "never lands"; label it "not to scale".
L2: cards C, D, E with bottoms 5050 ✓ and tops ✗. L3: B's check: `3367\times3=10101=100^2+100+1` ✓.
L4: C `3371\times3=10113` ✗, D `3373\times3=10119` ✗, E `3377\times3=10131` ✗. Do not claim a specific mistake beyond "a slip in the last top".

**variant** (chapter "Your turn: a variant"). L0: `\displaystyle\prod_{k=3}^{9}\dfrac{k^3-1}{k^3+1}`, "k = 3 to 9" highlighted. L1: "starts at 3", "stops at 9" tags. No answer.
**try2** pause: variant card + `<Countdown seconds={5}>`.

**variant-answer** (chapter "Variant: the answer", hold 1). L0: all 7 terms: `\dfrac24\cdot\dfrac35\cdot\dfrac46\cdot\dfrac57\cdot\dfrac68\cdot\dfrac79\cdot\dfrac8{10}`; strike 4, 5, 6, 7, 8 (top and bottom each).
L1: rings on tops 2, 3 and bottoms 9, 10; `\dfrac{2\times3}{9\times10}=\dfrac6{90}=\dfrac1{15}`.
L2: `\dfrac{13}{7}\cdot\dfrac{21}{13}\cdots\dfrac{91}{73}`; ring 7 (= 9 − 3 + 1) and 91 (= 81 + 9 + 1). L3: `\dfrac{91}7=13`, then `\dfrac1{15}\times13=\dfrac{13}{15}` + green badge, chime at end.

**recap** (chapter "Recap", hold 1). L0: `k^3\pm1` → factored green × purple, two chains collapsing to their ends. L1: amber rings on both ends, "who survives?".
L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook, 96 px, two lines: **"Above ½"** / **"or below?"** ("below?" in red).
Figure (right, about 660 px wide): three big fraction tiles 7/9, 26/28, 63/65 with × between them, then "× ⋯" and a large "= ?". At most two rows, digits ≥ 80 px. Never 2/3, never 3367/5050, no choice row.
Title: "Can You Multiply 99 Cube Fractions? | AMC 10 Telescoping" (no word shared with the hook).
Pairs considered: (1) the title above + "Above ½ or below?" (chosen: names the task and the search term, while the hook gives an instant guess);
(2) "99 Fractions, All Under 1: What's Left?" + "Almost Zero?" (runner-up: good curiosity, but no search word for the cubes);
(3) "(k³−1)/(k³+1), 99 Times Over" + "Who Survives?"; (4) "Two Chains Cancel 99 Fractions" + "Think It's 2/3?" (title gives the method away, hook sits too near the answer);
(5) "A Product of 99 Cube Fractions" + "By Hand?" (too close to `twenty-fraction-dare`).
