# Builder brief: 2026-12-01-socks-until-a-match

Question `amc_practice_amc10_counting_template:c5-116` (AMC 10, level 5). A drawer holds 5 pairs of socks, each pair a
different colour; socks are drawn at random until two of the same colour are out. Expected number of socks drawn.
Answer **C = 256/63** (correct_index 2). Choices: A 193/63, B 2194/625, C 256/63, D 319/63, E 382/63.
`verify.py` brute-forces every ordered draw of the first 6 socks (exact Fractions), checks the stop distribution
(1/9, 2/9, 2/7, 16/63, 8/63 for socks 2..6), every safe chance, both methods, every trap value, the variant (4 pairs:
128/35, brute force too) and a Monte Carlo run. **58 narration lines.** `caption_digits: true`.
Hook pattern: **surprise** ("two socks from five pairs match just one time in nine", verified = 1/9).
Duplicate check: `2026-10-31-sock-pairs` is a different question (counting 4-sock sets with a pair, AMC 8);
`2026-11-30-climbing-die-rolls` shares the "add the chances of keeping going" idea but is a different problem. Not duplicates.
Title: "Socks Until a Match: How Many? | AMC 10 Expected Value" (54 chars).
Thumb hook: **"5 Pairs, Grab Blind"** (no word shared with the title). Sign-off: `<SignOff text="Keep that pencil moving!" />`.
App-first: meta.json has `"mp4": "pending"` and a `CHAPTERS` placeholder line in the description.

Title + thumb pairs considered: (1) "Socks Until a Match: How Many? | AMC 10 Expected Value" / "5 Pairs, Grab Blind" — chosen:
"socks" + "match" + "expected value" are exactly what a searcher types; (2) "Pull Socks Till Two Match | AMC 10 Probability" /
"Just 1 in 9?" — runner-up, but "Probability" is weaker than "Expected Value" for this question and the hook is less of a
question; (3) "5 Pairs of Socks: How Many Till a Pair? | AMC 10 Expected Value" (63 chars, too long); (4) "Grab Socks Blind
Until They Match | AMC 10 Expected Value" / "How Many Pulls?"; (5) "The Sock Drawer Puzzle | AMC 10 Expected Value" / "1 in 9
Match" (no number/name hook). Query test: "expected number of socks until a pair", "AMC 10 expected value socks",
"sock drawer probability problem" → title + description lines 1 and 3.

## Shared visuals
**Sock icon:** a simple SVG sock (cuff rectangle + leg + foot turning right, rounded), about 70×110 px, solid colour fill,
#333 stroke 3 px. Five colours (avoid trap red / success green): **blue #3b82f6, yellow #f5b800, purple #7b61ff,
pink #ec4899, teal #14b8a6**. Two socks per colour. Narration says "blue, yellow, then blue" in `asked` L1, so those
colours must be blue and yellow.
**Drawer:** a wide rounded rectangle (light wood tone #f3e3c7, stroke #c9a36b) at the LEFT, x 80–760, y 200–620, with
the 10 socks in two rows of 5, shuffled colour order, fixed seed. Row 1 (y≈260): blue, pink, yellow, teal, purple.
Row 2 (y≈440): yellow, purple, blue, pink, teal. Partners are NOT next to each other.
**Pulled row:** six numbered slots on the RIGHT, "sock 1" … "sock 6", x 860–1840, pitch 160, y≈300, labels 1–6 under them
(≥ 48 px). Socks fly from the drawer into the slots one at a time (stepped, ~8 frames each); the drawer's spot goes empty
(dashed outline).
**Safe / bad colouring:** in the drawer, the socks that would make a match (partners of pulled socks) get a red
#ef4343 glow ring = "bad"; the others a green #21c45d ring = "safe". Use this consistently in sol1-safe.
Fractions as KaTeX `\dfrac`, ≥ 56 px. Line indices below are 0-based within each scene.

## Scenes
**intro** (chapter "The question", ≤ 8 s, figure on screen from frame 0): the drawer with all 10 socks at frame 0.
L0: two socks fly out (first a blue, then a pink: no match); a big `\dfrac{1}{9}` "match" chip pops on the right
(NOT a choice value). L1: the blue sock is held up; the 9 socks left in the drawer pulse; ONE of them (the other blue)
gets a ring + "partner" label, the other 8 dim slightly. Count "9 left" in a small pill.

**question**: question card at top (prompt text, with "5 pairs", "different colour", "until two of the same colour",
"expected number" marked by `Mark` sweeps on L0–L2), the drawer smaller below-left, choices row:
A `\dfrac{193}{63}`, B `\dfrac{2194}{625}`, C `\dfrac{256}{63}`, D `\dfrac{319}{63}`, E `\dfrac{382}{63}`. Full card up
by ~8 s. L3: the four "/63" denominators glow together, then B's 625.

**asked**: L0 name line (card shrinks up). L1: pulled row: blue (slot 1), yellow (slot 2), blue (slot 3) drop in step by
step; slots 1 and 3 joined by an arc + "match!" and a "STOP" tag; counter "3 socks". L2: small text "expected = average
over many tries". L3: a range bar 2 … 6 with brackets "fewest 2", "most 6". L4: six socks in the six slots, five colours
plus one repeat (e.g. blue, yellow, purple, pink, teal, then a 6th that matches one: highlight the forced pair). Caption
"6 socks, 5 colours".

**try1** (pause): `PauseCard` / `<Countdown seconds={5}>`, question card + choices visible.

**sol1-safe** (chapter "Solution 1: Sock by sock"): drawer left, pulled row right, and a "safe chance" row under the
slots (y≈470) that fills one fraction per sock. Draw order used here (must match the words): blue, pink, yellow, teal,
purple — five different colours (so the 6th must match).
- L0: "safe = no match yet" pill.
- L1: blue → slot 1; under it `1` (green). Drawer: 9 left.
- L2: drawer: the other blue gets a red ring (1 bad), 8 green rings → `\dfrac{8}{9}` under slot 2; pink drops into slot 2.
- L3: 8 left: other blue + other pink red (2 bad), 6 green → `\dfrac{6}{8}` under slot 3; yellow drops in.
- L4: 7 left, 3 red, 4 green → `\dfrac{4}{7}` under slot 4; teal drops in.
- L5: 6 left, 4 red, 2 green (the two purples) → `\dfrac{2}{6}` under slot 5; purple drops in.
- L6: 5 left, all 5 red → `0` safe under slot 6 (red "always matches").
Check: the drawer counts shown must be 9/8/7/6/5 left with 1/2/3/4/5 red — exactly the narrated numbers.

**sol1-stop**: keep the safe row `1, 8/9, 6/8, 4/7, 2/6, 0` small at the top. Below, a "stop at sock k" table, one row per
line, each with its full product (never skip the product the voice skips):
- L0: header "stop = stay safe, then pull a partner" (safe chances green, last factor red).
- L1: sock 2: `\dfrac{1}{9}`.
- L2: sock 3: `\dfrac{8}{9}\times\dfrac{2}{8}=\dfrac{2}{9}`.
- L3: sock 4: `\dfrac{8}{9}\times\dfrac{6}{8}\times\dfrac{3}{7}=\dfrac{2}{7}`.
- L4: sock 5: `\dfrac{8}{9}\times\dfrac{6}{8}\times\dfrac{4}{7}\times\dfrac{4}{6}=\dfrac{16}{63}`; sock 6:
  `\dfrac{8}{9}\times\dfrac{6}{8}\times\dfrac{4}{7}\times\dfrac{2}{6}\times 1=\dfrac{8}{63}`. (If too wide, put the sock-6
  product on its own row.) The red last factors: 2/8, 3/7, 4/6, 1 (5 of 5 left are partners).
- L5: each result morphs to /63: `\dfrac{7}{63}, \dfrac{14}{63}, \dfrac{18}{63}, \dfrac{16}{63}, \dfrac{8}{63}`, then
  `7+14+18+16+8=63` with a green check. (Optional small bar chart of 7, 14, 18, 16, 8; sock 4 is the tallest bar.)

**sol1-avg**: table `socks | 2 3 4 5 6` / `out of 63 | 7 14 18 16 8`.
- L1: `2\times7 + 3\times14 + 4\times18` appear one by one. L2: `+ 5\times16 + 6\times8`.
- L3: under each, `14, 42, 72, 80, 48`, then `= 256`.
- L4: `\text{average} = \dfrac{256}{63}` → **answer reveal** (strong motion beat, `Answer`, chime at the END of the
  line): choice C goes green. Small "just over 4" note (4.06 on screen only if you wish, never spoken).

**sol2-idea** (chapter "Solution 2: Add the chances"):
- L0: title pill "no weights".
- L1: 63 tiny "try" dots (a 9×7 grid) at left, label "63 tries".
- L2: six columns "reached sock 1 … sock 6" fill as tally bars: **63, 63, 56, 42, 24, 8** (these are exactly 63 × the
  chance each sock comes out; numbers appear on the bars). A brace "= all socks pulled".
- L3: equation `\text{average} = P(\text{sock 1 out}) + P(\text{sock 2 out}) + \dots + P(\text{sock 6 out})`.
  Don't reveal the bar heights' sum here (256 comes in sol2-add L5).

**sol2-add**: the safe row from sol1 again on top: `1, 8/9, 6/8, 4/7, 2/6`.
- L0: `1 + 1` (socks 1 and 2).
- L1: `+ \dfrac{8}{9}` (sock 3), an arrow from the safe row's 8/9.
- L2: `\dfrac{8}{9}\times\dfrac{6}{8}=\dfrac{2}{3}` (sock 4).
- L3: `\dfrac{2}{3}\times\dfrac{4}{7}=\dfrac{8}{21}` (sock 5), `\dfrac{8}{21}\times\dfrac{2}{6}=\dfrac{8}{63}` (sock 6).
- L4: row `\dfrac{63}{63}+\dfrac{63}{63}+\dfrac{56}{63}+\dfrac{42}{63}+\dfrac{24}{63}+\dfrac{8}{63}`; these match the
  sol2-idea bar heights (flash them).
- L5: `= \dfrac{256}{63}` + "Same answer, C!" check (soft chime at line end).
- L6: tip pill "messy stops? add the chances of keeping going".

**traps** (chapter "Common traps"): L0: range bar 2 … 6 (from `asked`) at the top, with C 256/63 marked on it.
Red trap cards, each with its sum:
- L1: **E** `\dfrac{382}{63} = \dfrac{256}{63} + 2`, and on the range bar a red marker just past 6 (382/63 ≈ 6.06 →
  "more than 6!", big red X).
- L2–L3: **D** `\dfrac{319}{63} = \dfrac{256}{63} + 1`; L3: the matching sock in slot k drawn twice (a ghost copy struck
  out) → "already counted".
- L4: **A** `\dfrac{193}{63} = \dfrac{256}{63} - 1`: the sol2 sum with the first `1` struck out:
  `\cancel{1} + 1 + \dfrac{8}{9}+\dfrac{2}{3}+\dfrac{8}{21}+\dfrac{8}{63}`.
- L5: **B** `\dfrac{2194}{625}`: a five-sided die (pentagon) with the five sock colours on it.
- L6: comparison: "with a die: sock 2 safe `\dfrac{4}{5}`" (red) vs "really: `\dfrac{8}{9}`" (green); a sock going back
  into the drawer crossed out. (For reference only, B = 1 + 1 + 4/5 + 12/25 + 24/125 + 24/625; not spoken.)

**variant** (chapter "Your turn: a variant"): a smaller drawer with 8 socks (4 colours: blue, yellow, purple, pink), the
question text "4 pairs, each a different colour. Expected number of socks until two match?".

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-sol**:
- L0: safe row `\dfrac{6}{7}, \dfrac{4}{6}, \dfrac{2}{5}` (under sock slots 2, 3, 4; 8-sock drawer: 7, 6, 5 left with
  1, 2, 3 partners).
- L1: running products `\dfrac{6}{7}`, `\dfrac{6}{7}\times\dfrac{4}{6}=\dfrac{4}{7}`, `\dfrac{4}{7}\times\dfrac{2}{5}=\dfrac{8}{35}`.
- L2: `1+1+\dfrac{6}{7}+\dfrac{4}{7}+\dfrac{8}{35}=\dfrac{128}{35}` (in 35ths: 35+35+30+20+8 = 128), green answer chip.

**recap** (chapter "Recap"): L1: big card "average count = sum of the chances each step happens". L2: the safe-chance
row `\dfrac{8}{9}\to\dfrac{6}{8}\to\dfrac{4}{7}\to\dfrac{2}{6}` with "multiply as you go". L3:
`<SignOff start={at(scene, 3, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`Thumb` export, `ThumbFrame`, 1280×720)
Chip "AMC 10 Practice". Hook **"5 Pairs, Grab Blind"** at 96 px (one line, or two lines "5 Pairs," / "Grab Blind").
Figure: the open drawer with the 10 coloured socks (big, right half), a hand-free arc of two socks flying out (a blue and
a pink) with a big "?" between them. No fractions, no answer, no choices, no captions.
