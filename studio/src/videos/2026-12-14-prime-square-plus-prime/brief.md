# Build brief: 2026-12-14-prime-square-plus-prime

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-971` (difficulty 5). Answer **8**
(choice D, index 3). Variant (q³ + r instead of q² + r, under 100, no choices) answer **10**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `"captions"` overrides (q² / q³, "case two" / "test two" kept as words, the asked L2
caption starts with q). Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (topic only):** the hint `2026-11-29-square-minus-square` is a different problem (difference of squares, no
primes). Closest in meaning: `2026-10-30-prime-square-remainder` (p² + 17 mod 12) and this batch's
`2026-12-14-primes-product-11-sum` (bank neighbour c1-972, also prime cards). Keep visuals different from the latter:
NO face-down prime cards / product rows here; this video uses an "q² + r" machine and a 1–100 prime grid. Space them
apart when publishing.

**No figure.** Number theory: a "square-and-add machine", parity tiles, a two-column r → 4 + r table, a 10×10 grid of
1–99. Nothing drawn to scale, so no off-scale concern.

Bank prompt (verbatim on the question card): "How many prime numbers less than \(100\) can be written as \(q^2 + r\),
where \(q\) and \(r\) are both prime?"
Choices (in this order): A 5, B 6, C 7, D 8, E 9.

Hook pattern: assigned trap-first was NOT used: the bank's trap is 9 (choice E, 11 counted twice), right next to the
answer 8, so naming it would narrow the choice. Used **guess first / real-world**: "Cosmo squares a prime, then adds a
prime. Guess how many primes he hits!" (14 words, no method, no size claim).

## Global rules (most important)
- **Pre-pause leak:** before sol1-parity, never show "2", "odd/even", any concrete q, r pair or any result (7, 11, 17…).
  The intro machine shows `?² + ? = ?` with blank prime slots only. The only numbers before the pause: 100 (and 2 as
  the exponent), and the five choices.
- Never show the total 8, a ✓ on chip D, or a "×8"/counter before sol1-count L2. The case-one list may grow line by
  line (it is the solution) but NO running count number next to it until sol1-count L2.
- Never show 11 as a double before sol1-r2 L4 (the "already on the list" beat). Trap 9 / "11 twice" only in traps.
- Never show the variant's answer 10, its results or 29 before variant-answer. variant / try2 cards show the variant
  question only (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears. Exception,
  allowed as faint context: the prime tiles in sol1-parity L1 and the waiting r queue in sol1-q2 L2 (small, grey).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. No `\tfrac`. No chained
  equations: `2^2 + 7 = 11` and `3^2 + 2 = 11` are two rows, never `2^2+7 = 11 = 3^2+2`.
- q in primary `#0cc281`, r in secondary `#7b61ff` everywhere (machine slots, rows, table headers).
- Odd tiles light grey; the even tile (the prime 2) gets a `#7b61ff` outline and the label "even". Trap marks `#ef4343`,
  correct results `#21c45d`.
- Answer reveals (sol1-count L2, variant-answer L6): chime at the END of the line; strong motion beat (shotcraft card).

## TTS notes
- "q" must be read as the letter ("cue"). If `--check` flags it, reword only the spoken line and update its `captions` key.
- No line starts with a bare letter; keep it so. Choice row (question L4) keeps every "Choice X:" label.

## Shared visual: the machine
A rounded panel "square-and-add machine": slot `q` (green) with a small ² badge, "+", slot `r` (purple), "=", output
slot. Center stage in intro/question (y ≈ 300, ~900 px wide); small (scale 0.55) top-left at y ≈ 110 in solution scenes.

## Shared visual: prime grid
10×10 grid of 1–99 (cells 64 px, top-left ≈ (1150, 200)); the 25 primes below 100 in bold, others faint. Used in sol2
(and as a faint backdrop of found results in sol1-count).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the machine center stage with blank slots `?² + ? = ?` and a "Cosmo" name tag. On "squares a prime" the `q`
slot glows green with the ² badge; on "adds a prime" the `r` slot glows purple; on "Guess" a big "?" bounces in the
output slot. No numbers in slots.

### question, 4 lines
Prompt card (KaTeX) + choice chips (A 5 … E 9) appear on L1 under the shrunken machine, so the full card AND the choice
row are up by ~8 s.
- L1 ("Hi, I'm Vantee."): card + chips in.
- L2: highlight "\(q^2 + r\)" and "both prime".
- L3: highlight "prime numbers less than \(100\)".
- L4: each chip pulses as it's read.

### asked, 2 lines
Right panel "What we know".
- L1: row `prime < 100` = `q^2 + r` (q green, r purple). Numbers: 100, 2 (exponent).
- L2: two rows: "q and r: same or different, both OK"; "every prime < 100 we can make counts". Numbers: 100.
  (Do NOT hint that a result can be made two ways before the traps / sol1-r2 L4.)

### try1 (pause, hold 5)
PauseCard / `<Countdown seconds={5}>`, prompt card + choice chips still visible.

### sol1-parity (chapter "Solution 1: odd or even?"), 5 lines
Parity tiles: 2×2 table "q odd/two" × "r odd/two".
- L1: a row of prime tiles 2, 3, 5, 7, 11, 13 …; 2 tile turns purple-outlined "even", the rest grey "odd". Numbers: 2.
- L2: row `odd² = odd`, then `odd + odd = even`. Table cell (odd, odd) fills "even".
- L3: row `3^2 + 3 = 12` (smallest case), "even and ≥ 12 → not prime", red ✗ on cell (odd, odd). Numbers: 9, 3, 12.
- L4: row `2^2 + 2 = 6`, red ✗ on cell (two, two). Numbers: 2, 4, 6.
- L5: the two remaining cells glow: "q = 2" (green) and "r = 2" (purple). Numbers: 2.

### sol1-q2, 6 lines
Two-column table "r → 4 + r" (left x ≈ 200–800), machine above showing `2² + r`.
- L1: machine q slot = 2, output shows `4 + r`. Numbers: 2, 4.
- L2: table header appears; a faint queue of the 23 odd primes 3 … 89 waits to the right. Numbers: 4.
- L3: rows 3→7, 7→11, 13→17, 19→23 drop in, each output green ✓.
- L4: rows 37→41, 43→47.
- L5: rows 67→71, 79→83. (Table now has 8 green rows. NO count label.)
- L6: a few misses flash red and fade: 5→9, 11→15, 31→35 (the spoken examples); then the rest of the queue greys out
  with small ✗. Numbers: 9, 15, 35 (5, 11, 31 as their r values).
Hold the finished green list on the left; it stays (small) through sol1-r2.

### sol1-r2, 4 lines
Right side (x ≈ 1000–1850), machine shows `q² + 2`.
- L1: machine r slot = 2; note "q odd, q² < 100" → q ∈ {3, 5, 7}. Numbers: 2, 100.
- L2: row `3^2 + 2 = 11` green ✓. Numbers: 3, 2, 11.
- L3: rows `5^2 + 2 = 27` and `7^2 + 2 = 51`, red ✗, small "= 3 × 9", "= 3 × 17" tags. Numbers: 5, 27, 7, 51, 3.
- L4: the new 11 slides left onto the case-one 11 row (7 → 11) and merges with it (one pulse, "already there").
  Numbers: 11, 7, 4.

### sol1-count, 2 lines
- L1: the 8 green results line up as chips: 7, 11, 17, 23, 41, 47, 71, 83 (counting tick per chip, no number yet).
- L2: big **8**, chip D ✓ green, chime at end of line. Numbers: 8.

### sol2 (chapter "Solution 2: start from the primes"), 5 lines
The prime grid (right), two test badges (left).
- L1: grid builds; the 25 primes bold. Label "25 primes". Numbers: 25, 100.
- L2: badge "Test 1: p − 4 prime?"; sweep the grid: passing primes ring green (7, 11, 17, 23, 41, 47, 71, 83). Numbers: 4, 2.
- L3: badge "Test 2: p − 2 ∈ {9, 25, 49}?"; small row `9 = 3^2`, `25 = 5^2`, `49 = 7^2`. Numbers: 2, 9, 25, 49.
- L4: only 11 gets a purple ring too (double ring); label "8 circled, each once". Numbers: 11, 8.
- L5: card "Short target list → test each target". No numbers.

### traps (chapter "Common traps"), 5 lines
Trap cards in red.
- L1: card "E · 9" with 11 shown twice. Numbers: 9, 11.
- L2: rows `2^2 + 7 = 11` and `3^2 + 2 = 11` (two separate rows), then "8 + 1 = 9" in red. Numbers: 2, 7, 11, 3, 2, 9.
- L3: the two 11s merge into one chip; caption tag "primes, not ways". Numbers: 11.
- L4: card "C · 7": the 79 → 83 row from the table fades out, count shows 7 in red. Numbers: 7, 79, 4.
- L5: card "A · 5, B · 6": the r list cut by a red line after 37 (→ 5) and after 43 (→ 6); labels "stop at 40", "stop
  at 50". Numbers: 5, 6, 40, 50.

### variant (chapter "Your turn: cube it"), 2 lines
Variant card: "How many primes less than 100 can be written as \(q^3 + r\), with \(q\) and \(r\) both prime?" The machine's
badge changes ² → ³.
- L1: machine with ³ badge. Numbers: 3 (exponent).
- L2: variant card. Numbers: 100.

### try2 (pause, hold 5)
PauseCard / `<Countdown seconds={5}>`, variant card visible, no choices.

### variant-answer (chapter "Cube it: the answer"), 6 lines
- L1: rows `odd³ + odd = even`, `2^3 + 2` with a red ✗ "not prime" (do NOT show its value 10, the variant answer), then
  "one of them is 2". Numbers: 2 (and the exponent 3).
- L2: machine `2³ + r` = `8 + r`; table rows 3→11, 5→13, 11→19, 23→31. Numbers: 2, 8, 3, 5, 11, 23, 11, 13, 19, 31.
- L3: rows 29→37, 53→61, 59→67, 71→79, 89→97 (table: two columns of rows if needed, keep ≥ 48 px).
- L4: row `3^3 + 2 = 29`, green ✓ and a "NEW" badge (29 is not in the case-one outputs); `5^3 = 125` faded with ✗.
  Numbers: 3, 2, 29, 5.
- L5: "9 + 1" (no total). Numbers: 9, 1.
- L6: big **10**, chime at end. Numbers: 10.

### recap (chapter "Recap"), 3 lines
- L1: card "Odd prime result → one piece is even → it's 2".
- L2: card "Split into cases · count each result once".
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Square a few primes over breakfast, and see which sums stay prime. Take care!" />`

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook (96 px) **"How Many Under 100?"** (does not repeat the title's words); figure: the machine
big with `q² + r` (q green, r purple) and a "= prime?" output slot. No answer, no choice row, no 11, no 9.

## Title + thumb pairs (picked #1)
1. "Prime Squared + Prime = Prime? | AMC 8 Number Theory" (52) / "How Many Under 100?"  ← picked
2. "Square a Prime, Add a Prime: Still Prime? | AMC 8 Primes" (56) / "Count Them All"
3. "q² + r, Both Prime: How Many Primes? | AMC 8 Number Theory" (58) / "Below 100 Only"
4. "Square a Prime, Add a Prime, Get a Prime? | AMC 8 Number Theory" (63, too long) / "Which Ones Work?"
5. "Primes Under 100 as q² + r: Count Them! | AMC 8 Number Theory" (61, too long) / "Square + Add"
#1 beats #2: it carries the search words "AMC 8 Number Theory" and the hook reads alone in ~30 chars; #2's "AMC 8 Primes"
is weaker as a search phrase.
