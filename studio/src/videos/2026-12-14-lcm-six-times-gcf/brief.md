# Build brief: 2026-12-14-lcm-six-times-gcf

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-420` (difficulty 5). Answer **4** (choice C,
index 2): n = 5, 20, 45, 180. Variant (LCM with 42 = 42 × GCF with 42) answer **8**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-18-product-3600-gcf-30`** (GCF 30, ordered pairs, "factor times partner" cofactor trick). Same topic
only, different problem. Keep visuals different: NO "30x × 30y" cofactor split blocks here. Our routes are (1) the
GCF × LCM product rule over a factor list of 30, and (2) prime-by-prime exponent "gap" switches.

**No figure.** The bank has no SVG. Visuals = equation rows, a factor-chip row for 30, a candidate check table, and a
prime-power table. Nothing drawn to scale, so no off-scale concern.

Bank prompt (verbatim on the question card): "How many positive integers \(n\) have least common multiple with \(30\)
equal to \(6\) times their greatest common factor with \(30\)?"
Choices (in this order, lettered A–E): 2, 3, 4, 6, 8. Letters are safe here (the variables are n and G).

Hook pattern: **guess-first** with a claim by Lior ("Lior says only one number does this with thirty. Guess first: is he
right?"). One is not a choice, so the claim rules nothing out; no size claim, no method named.

## TTS notes
- "n" mid-line is read "en"; "G" is read "gee". No line starts with a bare letter ("If G is five…", "So n has…").
- "GCF" / "LCM" spelled as letters. If `--check` hears "Lior" badly, keep the name (assigned) and re-roll.
- "one over five", "four over five" are spoken; captions show `1/5`, `4/5` (overrides in narration.json).

## Global rules
- Never show 4 (as the count), "4 numbers", or a ✓ on the C chip before sol1-reveal L2. The candidate chips 5, 10, 15, 30
  may appear in sol1-solve L4, but no "4" count/tally next to them, and no "four values" label.
- The full list 5, 20, 45, 180 builds up one value per line in sol1-check; no running count badge.
- Pre-pause scenes (intro, question, asked, try1): no "n = G²/5", no product rule, no 5/20/45/180, no "multiple of 5".
- Never show the variant's answer 8 or "2 × 2 × 2" before variant-answer L3; the variant and try2 cards show only the
  variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` for fractions (never `\tfrac`).
  One equation per row: never chain a false equation.
- Answer reveals (sol1-reveal L2, variant-answer L4): chime at the END of the line, the strong motion beat.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`. G is styled in secondary `#7b61ff`
  everywhere, n in primary `#0cc281`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: big centered condition card: `LCM(n, 30) = 6 × GCF(n, 30)` with n as a green "?" tile. A small speech bubble
"Only one number works!" with the name tag "Lior" on the left. On "Guess first" a "Guess first!" pill pops. Numbers: 30, 6.
(1 is in Lior's bubble as the word "one".)

### question, 4 lines
The condition card shrinks to the top (y ≈ 150); the full prompt card + the **choice row (A 2 · B 3 · C 4 · D 6 · E 8)
appear together on L1** ("Hi, I'm Vantee."), so the full question and choices are on screen by ~6 s.
- L2: highlight "How many positive integers n". L3: highlight "least common multiple with 30" and "6 times their greatest
  common factor with 30". L4: each choice chip pulses as it is said.

### asked, 3 lines
Two definition rows, then a test row.
- L1: "GCF = biggest number into both n and 30". Numbers: 30.
- L2: "LCM = smallest number both n and 30 go into". Numbers: 30.
- L3: test row with n = 10: `GCF(10, 30) = 10`, `LCM(10, 30) = 30`, `30 = 3 × 10`, then a red tag "not 6 × → 10 fails".
  Numbers: 10, 30, 3, 6.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-rule (chapter "Solution 1: try each GCF"), 4 lines
- L1: `G = GCF(n, 30)` in purple, arrow "goes into 30". Numbers: 30.
- L2: row of 8 factor chips of 30, one per spoken value: 1, 2, 3, 5, 6, 10, 15, 30, then a small "8 options" tag.
- L3: rule card: `GCF × LCM = n × 30` (first in words "the two numbers multiplied", then the row). No new numbers except 30.
- L4: check row `10 × 30 = 300` (GCF × LCM, labelled) and beside it `10 × 30 = 300` (n × 30, labelled), green ✓.
  Numbers: 10, 30, 300.

### sol1-solve, 4 lines
Keep the factor chips small at the top.
- L1: `LCM = 6G`, then `G × 6G = n × 30`. Numbers: 6, 30.
- L2: `\dfrac{6}{30} = \dfrac{1}{5}`, then `n = \dfrac{G × G}{5}` (two separate rows). Numbers: 30, 6, 1, 5.
- L3: tag "G × G must be a multiple of 5 → G must be a multiple of 5". Numbers: 5.
- L4: in the factor chips, 5, 10, 15, 30 glow purple; 1, 2, 3, 6 fade grey (not struck: they're just out). No count label.
  Numbers: 5, 10, 15, 30.

### sol1-check, 4 lines
A 4-row table, columns: G | n = G×G/5 | GCF(n,30) | LCM(n,30) | ✓. One row per line, ✓ green at "Yes!".
- L1: G 5 · `\dfrac{25}{5} = 5` · 5 · 30 · `30 = 6 × 5` ✓. Numbers: 5, 25, 30, 6.
- L2: G 10 · `\dfrac{100}{5} = 20` · 10 · 60 · `60 = 6 × 10` ✓. Numbers: 10, 100, 5, 20, 60, 6.
- L3: G 15 · `\dfrac{225}{5} = 45` · 15 · 90 ✓. Numbers: 15, 225, 5, 45, 90.
- L4: G 30 · `\dfrac{900}{5} = 180` · 30 · 180 ✓. Numbers: 30, 900, 5, 180.

### sol1-reveal, 2 lines
- L1: the n column (5, 20, 45, 180) lifts out into four green chips. No count yet.
- L2: big "4" badge, chip C turns green with ✓ (strong motion beat), Lior's bubble "Only one!" gets a red strike. Chime at
  line end. Numbers: 4.

### sol2 (chapter "Solution 2: prime by prime"), 8 lines
A 3-column table, one column per prime 2 | 3 | 5; rows "power in 30" / "gap needed" / "power in n".
- L1: `30 = 2 × 3 × 5`, the three column headers appear. Numbers: 30, 2, 3, 5.
- L2: a small example bar for one prime: GCF takes the smaller power, LCM the bigger, the ratio = prime^gap (text, no numbers).
- L3: `6 = 2 × 3` (and a grey "no 5"). Fills the "gap needed" row: 1 | 1 | 0. Numbers: 6, 2, 3, 5.
- L4: column 2: "power in 30: 1", "gap: 1", "power in n: 0 or 2" (two toggle chips). Numbers: 2, 1.
- L5: column 3: same, "0 or 2". No new numbers beyond those shown in the table.
- L6: column 5: "power in n: exactly 1", plus a grey note "other primes: none". Numbers: 0, 1 (said as "zero", "one").
- L7: `2 × 2 × 1 = 4` under the table, then the four numbers as products: `5`, `2² × 5 = 20`, `3² × 5 = 45`,
  `2² × 3² × 5 = 180` (one row each). Numbers: 2, 1, 4, 5, 20, 45, 180.
- L8: "When to use it" pill: "small ratio, primes easy to see". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its letter + value; voiced card full opacity, others dimmed.
- L1 (A, 2): number line 0–30 with 5 and 20 marked, "searched up to 30 → 2"; then 45 and 180 appear off the end in
  green "count too". Numbers: 2, 30, 45, 180.
- L2–L3 (B, 3): row "GCF < 30 → 5, 20, 45 → 3"; L3: `180 = 6 × 30`, `GCF(180, 30) = 30` green. Numbers L2: 3, 30.
  L3: 180, 30.
- L4–L5 (D, 6): chips 5, 10, 15, 20, 25, 30 → "6"; L5: two rows (never one chained row): `n = \dfrac{20 × 20}{5} = 80`, then `GCF(80, 30) = 10` with "≠ 20" red. Numbers L4: 6, 5, 30, 20, 25.
  L5: 30, 20, 80, 10.
- L6–L7 (E, 8): all 8 factor chips → "8"; L7: `\dfrac{2 × 2}{5} = \dfrac{4}{5}` with "not a whole number" red.
  Numbers L6: 8, 30. L7: 2, 5, 4.
(Everything these stories claim is checked in verify.py.)

### variant (chapter "Your turn: LCM with 42"), 2 lines
Variant card: `LCM(n, 42) = 42 × GCF(n, 42)`, "How many n?". Numbers: 42. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "LCM with 42: the answer"), 4 lines
Reuse the prime table look with columns 2 | 3 | 7.
- L1: `42 = 2 × 3 × 7`, ratio `= 42`. Numbers: 42, 2, 3, 7.
- L2: every "gap needed" = 1, every "power in n" = "0 or 2". Numbers: 1, 0, 2.
- L3: `2 × 2 × 2` (no "= 8" yet). Numbers: 2, 3 ("three primes").
- L4: `= 8`, green badge "8 numbers", chime at line end. Numbers: 8.

### recap (chapter "Recap"), 3 lines
- L1: card `GCF × LCM = n × 30` → "a rule for G". (Show "the two numbers multiplied" in words; 30 is fine as it's in the row.)
- L2: card "List the possible GCFs → check each one really is the GCF". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Lior Says Just One"** (red "One"). Figure: the condition card
`LCM(n, 30) = 6 × GCF(n, 30)` big, with the green "?" tile for n. Never 4, no choice row, no 5/20/45/180.

## Title + thumb options
1. `LCM Is 6 Times the GCF: How Many Numbers? | AMC 8 GCF & LCM` (59) + "Lior Says Just One" ← picked
2. `Six Times the GCF: How Many Numbers? | AMC 8 GCF and LCM` (56) + "Only One Number?"
3. `LCM = 6 × GCF With 30: How Many n? | AMC 8 GCF and LCM` (54) + "Is Lior Right?"
4. `One Number or More? LCM vs GCF | AMC 8 Number Theory` (52) + "Guess First!"
5. `LCM and GCF With 30: How Many Fit? | AMC 8 Number Theory` (55) + "6× Apart?"
Picked 1: it states the whole puzzle in search words ("LCM", "GCF") first; 2 drops "LCM", which parents type.
Query test: "AMC 8 LCM GCF problem", "lcm 6 times gcf" → title has LCM, GCF, AMC 8.

## meta.json
Written at `videos/2026-12-14-lcm-six-times-gcf/meta.json` (no chapters yet: add them from tts.py, then the line
"Sound effects: Freesound (CC0)." like recent videos).
