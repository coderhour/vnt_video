# Build brief: 2026-12-15-over-sixty-by-eight

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c2-114` (difficulty 5). Answer **2048** (choice C, index 2).
Variant (subsets of 1..8, sum a multiple of 4 and greater than 18) answer **32**. `verify.py` brute-forces all 2^15 subsets,
checks the families-of-eight argument (every family has exactly one multiple of 8), the complement mirror, the bucket table
(level after 1,2,4, then doubling), every trap number, and the variant (all 2^8 subsets).
`narration.json` (56 lines, `caption_digits: true`) and `verify.py` are the contract: don't change maths or meaning (reword only
for TTS, list every reworded line). Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on 1920x1080 (y down). Stage above y ~ 860. App-first: NO mp4 / full render (`"mp4": "pending"`).

Bank prompt (verbatim on the question card): "How many subsets of \(\{1,2,3,\ldots,15\}\) have a sum that is a multiple of \(8\)
and greater than \(60\)? (The empty set has sum \(0\).)" Choices: A 1024, B 2047, C 2048, D 4096, E 16384 (>= 48 px).

Hook pattern: **real-world setup** (15 point tokens, "grab any handful"). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Title: "Subset Sums: Multiple of 8 AND Over 60 | AMC 10 Counting". Thumb hook: **"Think It's 4096?"** (trap D, red; no word shared with the title).
Related older videos (different trick, same family): `2026-11-30-subset-sums-by-three` (mod 3 table), `2026-12-15-clock-shift-subsets` (mod 13 clock). Don't reuse their look.

## Global rules
- Full question card + chips A-E on screen by ~8 s (card enters at question L1).
- No "2048", no check on chip C and no green answer badge before sol1-mirror L9 (chime at END of L9). "4096" first appears on sol1-count L2
  (except the choice chip D and the Thumb). Never show a counter ticking between values (it would pass through choice values).
- Hero figure = a row of **15 tokens** (circles r 40, number 48 px inside), built once as `Tokens({x0, y, gap, lit: number[], helper?: boolean})`.
  Default row: centres x = 150 + 115*(k-1) for k = 1..15 (k=1 at 150, k=15 at 1760), y = 220. Unlit = white, grey outline; lit (in the subset) =
  filled primary `#0cc281`, white digit. **Helpers 1, 2, 4** get a purple `#7b61ff` outline ring (3 px) from sol1-helpers L2 on, everywhere after.
- Good (multiple of 8) = success green `#21c45d`; traps = error `#ef4343`.
- Equal spacing, no coincidences: tokens are in a straight row, nothing should suggest the helpers are special by position.

## Scenes

### intro (chapter "The question"), 2 lines, <= 8 s
- Frame 0: the 15-token row (y 300), tokens 3, 9, 14 lit, a score box at right below the row "3 + 9 + 14 = 26".
- L1 "Grab any handful": a second handful lights ({5, 7, 12, 15} = 39 -> box "= 39") to show "any handful".
- L2: two tags pop under the box: "multiple of 8 ?" and "> 60 ?" (no number answers).

### question, 6 lines
- L1: question card (KaTeX prompt verbatim) slides in on the top half; the token row shrinks to a strip under it (y ~ 520, r 30).
- L2: highlight "multiple of 8" and "greater than 60" in the card (Mark sweep) as they are spoken.
- L3: highlight "(The empty set has sum 0.)".
- L4-L5: chips A-E (A 1024, B 2047, C 2048, D 4096, E 16384) appear, A-C on L4, D-E on L5. Neutral color.
- L6 "Hi, I'm Vantee.": nothing new.

### asked, 4 lines
- L1: each token gets a tiny "in/out" toggle; "2 × 2 × ... × 2 = 2^15" (15 factors written as `2^{15}`).
- L2: "2^15 = 32768".
- L3: two condition cards side by side: left "sum = 8, 16, 24, …" (green), right "sum > 60" (blue/purple).
- L4: left card gets a "1" badge, right card a "2" badge (order of attack).

### try1 (pause, hold 5): PauseCard + `<Countdown seconds={5}>`, question card + chips visible.

### sol1-helpers (chapter "Solution 1: families of eight"), 4 lines
- L1: condition card 1 only. Token row back at y 220.
- L2: tokens 1, 2, 4 get the purple ring and lift slightly.
- L3: a table of the 8 subsets of {1,2,4} with their sums, built one row at a time (left panel x 120-900, y 330-830, 2 columns of 4):
  {} = 0, {1} = 1, {2} = 2, {1,2} = 3, {4} = 4, {1,4} = 5, {2,4} = 6, {1,2,4} = 7. Then a strip "0 1 2 3 4 5 6 7" with every
  number ticked once.
- L4: right panel: three coins "1¢ 2¢ 4¢" (purple), small aside "any amount 0–7¢". Keep it light.

### sol1-family, 6 lines
- L1: tokens 3, 9, 14 lit green (non-helpers); the other non-helpers grey. Label "the other 12 numbers" over tokens
  {3,5,6,...,15} with a bracket (they're not contiguous: underline each non-helper token with a thin grey bar, helpers have none).
- L2: "3 + 9 + 14 = 26" on the right panel.
- L3: a column of 8 rows "26 + 0 = 26", "26 + 1 = 27", … "26 + 7 = 33" (each row shows which helpers: "+ {2,4}" etc.).
  A number line 24..34 below the token row with 26..33 bracketed "8 in a row".
- L4: the bracket label "exactly one multiple of 8".
- L5: row "26 + 6 = 32" (helpers 2 and 4) turns green; tokens 2 and 4 light in the row; 32 circled on the number line.
- L6: the 8 rows collapse into one card "family of {3, 9, 14}: 8 subsets, 1 good" with one green dot among 7 grey dots.

### sol1-count, 3 lines
- L1: many small family cards (each "1 good of 8") fan out; text "families = 2^12" (one per choice of the 12 other numbers).
- L2: "2^12 = 4096" big, green, label "sum is a multiple of 8".
- L3: "32768 ÷ 8 = 4096" under it.

### sol1-mirror, 9 lines
- L1: condition card 2 "sum > 60". Token row at y 220.
- L2: "1 + 2 + … + 15 = 120".
- L3: the row splits into two colours: subset tokens green, leftover tokens orange-ish outline (not red, it's not a trap) — label "subset" / "leftovers";
  "sum + leftover sum = 120".
- L4: example subset {2, 3, 4, 9, 14} lit (this is the family's good member from sol1-family L5). Right panel: "2 + 3 + 4 + 9 + 14 = 32",
  "leftovers: 120 − 32 = 88".
- L5: "120 = 8 × 15", "32 = 8 × 4", "88 = 8 × 11" (all green): partners are good together.
- L6: a seesaw / number line 0..120 with 60 marked at the centre; 32 and 88 placed symmetrically, an arc linking them. Text
  "one below 60, one above".
- L7: "60 ÷ 8 = 7.5" with a red x: "60 is not a multiple of 8".
- L8: pair card "{good subset, good leftovers}: exactly one is over 60".
- L9: "4096 ÷ 2 = 2048" then answer badge "2048", chip C checked, chime at END of L9.

### sol2-buckets (chapter "Solution 2: remainder buckets"), 7 lines
- Main visual: 8 buckets (bars) labelled remainder 0..7 along x 300-1620 (bucket width 120, gap 45), bottom y 800, a count over each bar.
  Bar heights use a log-ish or reset scale: show the COUNT text, and rescale bar heights after each doubling so they never overflow
  (all bars always equal height from L3 on — that IS the point).
- L1: empty buckets appear, label "remainder of the sum ÷ 8".
- L2: token strip at the top, 1, 2, 4 (purple rings) highlighted in order.
- L3: build: after 1 -> buckets 0,1 hold 1; after 2 -> 0..3 hold 1; after 4 -> all 8 hold 1 (three quick steps). Label "level".
- L4: token 3 lights; a copy of the 8 bars slides 3 buckets to the right and wraps around (5,6,7 -> 0,1,2) — show the wrap arrow.
- L5: stacked: every bucket shows 1 + 1 = 2. Label "level + level = level".
- L6: tokens 5, 6, 7, … step in one by one (fast, ~0.3 s each), the per-bucket count doubles: 4, 8, 16, … (counts of the form 2^n only,
  never a choice value except at the end). 2048 is a choice value: let this step flash by WITHOUT highlighting it, or show the count as
  powers of two `2^n` instead of digits during the run (preferred: show `2^1, 2^2, …, 2^12`).
- L7: final "each bucket: 2^12 = 4096", bucket 0 outlined green.

### sol2-line, 5 lines
- L1: number line 0..120 (x 160-1760, so 1 unit = 13.33 px), dots at 0, 8, …, 120 (16 dots, green), labels 48 px on alternate dots
  or all at 36 px angled is NOT allowed (keep >= 48 px: label only 0, 56, 64, 120 plus 8 and 112).
- L2: 60 marked with a purple tick and label "60", sitting halfway between 56 and 64 (both labelled).
- L3: mirror arcs: 0 <-> 120, 8 <-> 112, …, 56 <-> 64 (draw 0<->120 first, then the rest fade in). The arcs are symmetric around 60.
- L4: right half (64..120) tinted green, "4096 ÷ 2 = 2048".
- L5: side-by-side mini cards "Families: one good per 8" vs "Buckets: all 8 remainders level".

### traps (chapter "Common traps"), 6 lines (red trap cards)
- L1: card D "4096": "every multiple of 8 — forgot > 60" (red strike on the "> 60" tag).
- L2: card E "16384": "32768 ÷ 2 — forgot multiple of 8".
- L3: under E: "subsets with sum exactly 60 exist", "over 60: fewer than 16384" (do NOT show the exact count 16023).
- L4: card B "2047 = 2048 − 1": "took away one more set".
- L5: "empty set: sum 0, not > 60" — the "− 1" gets a red strike.
- L6: card A "1024 = 2048 ÷ 2": "halved one time too many".

### variant (chapter "Your turn: a variant"), 1 line
- Card: "How many subsets of {1, 2, …, 8} have a sum that is a multiple of 4 and greater than 18?" plus 8 tokens (x = 380 + 165*(k-1), y 520).

### try2 (pause, hold 5): PauseCard + `<Countdown seconds={5}>`, variant card visible.

### variant-answer, 4 lines
- L1: tokens 1, 2 purple-ringed; "{} 0, {1} 1, {2} 2, {1,2} 3".
- L2: "6 other numbers: 2^6 = 64 families", "64 sums are multiples of 4".
- L3: "1 + 2 + … + 8 = 36 = 4 × 9", "18 ÷ 4 = 4.5" (red x: 18 is not a multiple of 4).
- L4: "64 ÷ 2 = 32" answer badge, chime at END of L4.

### recap (chapter "Recap"), 3 lines
- L1: helper tokens 1, 2, 4 -> "0..7 once each" -> 8 level buckets.
- L2: mirror line at 60 with one arc; "÷ 2".
- L3: SignOff "Happy solving!".

## Thumb (`<slug>-thumb`, ThumbFrame)
- Chip "AMC 10 Practice". Hook 96 px: **"Think It's 4096?"** with "4096?" in red `#ef4343`.
- Figure: the 15-token row (two rows: 1-8 over 9-15, r 55, digits >= 64 px) with a handful lit {2, 3, 4, 9, 14} and a big sum tag
  beside it: "sum ÷ 8 ✓" and "sum > 60 ?" (purple). Never "2048", no choice row, no caption.
