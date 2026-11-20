# Builder brief: 2026-11-19-ht-th-switches

Question `amc_practice_amc8_counting_template:c1-921` (no bank figure). Answer **1/2, choice C** (index 2).
`python3 verify.py` brute-forces all 128 rows and checks every number below. Do not change any maths or line meaning.
48 lines. Hook pattern: **surprise** ("two counts can never get more than one apart": true for every row, see verify.py;
it narrows none of the five choices and names no shortcut).

## Visual language (all scenes)
- **Coin tile** = a circle (r ≈ 44 px in the main rows, ≈ 22 px in the 16-row list) with a big letter H or T (≥ 48 px in main rows).
  H = warm gold fill `#f5b301` with dark letter; T = cool grey-blue fill `#9aa8b8` with dark letter. Keep green/purple/red for switches and traps.
- **Row** = coins in a line with equal gaps. A **switch** = a small marker in the GAP between two coins whose faces differ:
  **HT switch = primary green `#0cc281`**, **TH switch = secondary purple `#7b61ff`** (a short arc/chevron or a colored bar under the gap,
  with a tiny "HT"/"TH" label ≥ 36 px in big rows). Same colors in every scene.
- Counters: two pills, "HT: n" (green) and "TH: n" (purple), next to any row whose switches are being counted.
- KaTeX ≥ 56 px, `\dfrac` for fractions (digits ≥ 48 px), `\times`, `-`, one idea per row, ending before x ≈ 1880. Stage above y ≈ 860.
- Choices row: `(A) 1/4  (B) 3/8  (C) 1/2  (D) 5/8  (E) 3/4` with `\dfrac`.
- `caption_digits` is on and `captions` overrides are in narration.json (spoken "H T" shows as "HT"). Keep each caption ≤ 2 lines.
- Off-scale: N/A (no measurable figure). But never show 1/2, 64-of-128 or "ends match" before sol1-small L4 / sol1-why, and never 31/64 or 62 before
  variant-answer. No running probability readout.
- Spoken "H T" / "T H": if `--check` hears "eighth"/"the" etc., reword to "head-tail switch" / "tail-head switch" and report it.

## Scenes (L = line within the scene; "Shown" = every number on screen during that line)

**intro** (chapter "The question"; ONE line, 15 words)
- Frame 0: a row of 7 coin tiles (H H T H T T T, the asked-scene row) center stage, switches marked green/purple, two counter pills
  "HT" and "TH" WITHOUT numbers, a bracket between them tagged "never more than 1 apart". Shown: 7, 1.

**question** (no hook repeat)
- L1 the FULL question card appears dimmed at once (right or top), and each sentence brightens as it is read: "A fair coin is flipped 7 times." The coin row may shrink to a corner. Shown: 7.
- L2 adds "Count the places where a head is followed right away by a tail" — an HT gap pulses green on the row. Shown: none.
- L3 adds "…and the places where a tail is followed right away by a head" — a TH gap pulses purple. Shown: none.
- L4 adds "What is the probability that the two counts are equal?" + the choices row. Shown: the 5 choices (that is the question).
- L5 "Hi, I'm Vantee." Nothing new.

**asked**
- L1 big row H H T H T T T (flips 1–7 numbered small above). Gaps where the face changes light up: between flips 2–3, 3–4, 4–5.
  Tag "switch = the face changes". Shown: 7.
- L2 gap 2–3 and 4–5 turn green with "HT"; gap 3–4 turns purple with "TH". Shown: none (labels only).
- L3 counters "HT: 2" "TH: 1" fill in. Shown: 2, 1.
- L4 goal card: "chance that HT count = TH count?" Shown: none.

**try1** pause card, `<Countdown seconds={5}>`, question card + choices visible. No working.

**sol1-small** (chapter "Solution 1: start small")
- L1 doubling chain: 2 → 4 → 8 → 16 → 32 → 64 → 128, each arrow labelled "1 more flip" (or ×2); "7 flips: 128 rows". Shown: 7, 2, 4, 8, 16, 32, 64, 128.
- L2 chain fades to "4 flips: 16 rows" (highlight the 16 in the chain); the 16 rows of 4 coins appear as a 4 × 4 block of small rows, in this
  order (row by row): HHHH, HHHT, HHTH, HHTT / HTHH, HTHT, HTTH, HTTT / THHH, THHT, THTH, THTT / TTHH, TTHT, TTTH, TTTT. Shown: 4, 16.
- L3 switches get marked in every row (green HT, purple TH), sweeping row by row; each row gets a tiny "a–b" count (HT–TH, e.g. "1–1").
  Shown: the small per-row counts (fine: they are what's being marked).
- L4 rows with unequal counts fade to 20%; 8 stay: HHHH, HHTH, HTHH, HTTH, THHT, THTT, TTHT, TTTT. Counter "8 of 16". Shown: 8, 16.
- L5 the first and last coin of each kept row get a ring (same color pair); tag "same face at both ends!". Shown: none.

**sol1-why**
- L1 big row of 7 (e.g. H H T T T H H) with a walking marker (dot under the coins) stepping coin to coin; at the first HT switch the marker
  arrives on tails: tag "now on tails". Step coin to coin; no smooth slide across gaps.
- L2 next switch lights purple TH; then the sequence of switch chips along the top: "HT, TH, HT, TH…" alternating colors; tag "they take turns".
  (For the row H H T T T H H: switches HT then TH. Add a ghost continuation chip "then HT…") Shown: none.
- L3 two chip strips: "HT TH" labelled "even" with green ✓ "equal", and "HT TH HT" labelled "odd" with red ✗ "not equal".
  Tag "equal counts = even number of switches". Shown: none (no digits).
- L4 face toggle: H → T → H → T … under each switch; after an even number of changes the face is back to H. Tag "even changes: back where you started". Shown: none.
- L5 summary card: "equal counts exactly when first flip = last flip". Shown: none.
- L6 back to a row of 7: first coin shown (H), coins 2–6 as "?" grey, last coin spinning (fresh, fair). Shown: 7.
- L7 last coin splits into H (matches, green ✓) and T (doesn't, red ✗), each `\dfrac{1}{2}`; then the answer chip `\dfrac{1}{2}` and choice C
  turns success green. Answer reveal + chime at the END of the line. Shown: 1/2, C.

**sol2** (chapter "Solution 2: pair them up")
- L1 a row of 7 coins; ONLY the last coin flips over (H ↔ T), with a curved arrow "change only the last flip". Shown: 7.
- L2 two example pairs side by side: H?????H ↔ H?????T ("ends match" ✓ → "ends differ" ✗) and T?????H ↔ T?????T (✗ → ✓). Use real letters for the
  middle coins (e.g. H T T H T H / T H H T T T), not "?". Shown: none.
- L3 a grid of 128 small dots (16 × 8) collapses into 64 linked pairs (each pair = one green ✓ dot + one grey dot). Show "128 rows" → "64 pairs".
  Shown: 128, 64.
- L4 row `\dfrac{64}{128} = \dfrac{1}{2}`; check "again!". Shown: 64, 128, 1/2.
- L5 compare chips: "Solution 1: start small, find the pattern" vs "Solution 2: change the last flip"; tag "long rows? e.g. 70 flips". Shown: 70.

**traps** (chapter "Common traps"; one red trap card per choice; strike WHOLE rows including the result)
- L1 card **A `\dfrac14`**: icon row "H ? ? ? ? ? H" kept (only HH ends). Shown: 1/4.
- L2 tree: "128 rows → start H: 64 → end H: 32". Shown: 128, 64, 32.
- L3 row `\dfrac{32}{128} = \dfrac14`, then a second icon "T ? ? ? ? ? T" pops in green with "also equal!", and the `\dfrac{32}{128}` row is struck
  (whole row). Shown: 32, 128, 1/4.
- L4 card **E `\dfrac34`**: icon "H ? ? ? ? ? T" struck out as "thrown out". Shown: 3/4.
- L5 tree again: "128 rows → start H: 64 → end T: 32"; row `128 - 32 = 96`. Shown: 64, 32, 128, 96.
- L6 row `\dfrac{96}{128} = \dfrac34`; then icon "T ? ? ? ? ? H" turns red "fails too!" and both rows are struck (whole rows). Shown: 96, 128, 3/4.
- L7 card **B `\dfrac38`**: the 8 kept 4-flip rows from sol1-small; HHHH and TTTT get thrown out (slide away). Shown: 3/8, 4.
- L8 "6 of 16" row `\dfrac{6}{16} = \dfrac38` struck; HHHH and TTTT come back with counters "HT: 0 = TH: 0 ✓". Shown: 6, 16, 3/8, 0, 0.
- L9 card **D `\dfrac58`**: the 16-row block; tag "only 1-switch rows fail?". Shown: 5/8, 4, 1.
- L10 the 6 one-switch rows highlight red: HHHT, HHTT, HTTT, THHH, TTHH, TTTH (2 rows per gap: 3 gaps × start H or T, `3 \times 2 = 6`);
  row `16 - 6 = 10`, `\dfrac{10}{16} = \dfrac58`. Shown: 3, 2, 6, 10, 16, 5/8.
- L11 HTHT lights up with its 3 switches (green, purple, green), tag "3 switches" and red ✗ "not equal"; THTH gets the same ✗;
  strike the whole `\dfrac{10}{16} = \dfrac58` row. Shown: 3.
- L12 habit card: "Switches take turns? Compare the start and the end." Shown: none.

**variant** (chapter "Your turn: at least one each")
- L1 card: "7 fair flips. Chance that HT count = TH count, and each count is at least 1?" with the coin row. Shown: 7, 1. Never 62 or 31/64.

**try2** pause card, `<Countdown seconds={5}>`, variant card visible. No working, no answer.

**variant-answer** (chapter "At least one each: the answer")
- L1 "equal counts = ends match"; row `\dfrac{128}{2} = 64` rows. Shown: 128, 64.
- L2 rows HHHHHHH and TTTTTTT shown with "no switches" and thrown out; row `64 - 2 = 62`. Shown: 64, 2, 62.
- L3 row `\dfrac{62}{128} = \dfrac{31}{64}`; "31/64" success green, chime at the END of the line. Shown: 62, 128, 31/64.

**recap** (chapter "Recap")
- L1 card: "HT and TH switches take turns → counts never more than 1 apart" with a chip strip HT TH HT. Shown: 1.
- L2 card adds: "Equal exactly when first flip = last flip: `\dfrac12` (2 or more flips)". Shown: 1/2, 2.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Count your own switches!" />`. (Line says "seven"; SignOff card covers the stage, so fine.)

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"HT vs TH: Tied?"**
- Figure big: a row of 7 big coin tiles (H H T H T T T) with the green HT and purple TH switch markers. No counts, no fractions,
  never 1/2, no choice row, no captions.

## meta.json (step 7)
- **title**: `7 Coin Flips, 2 Counts That Can't Drift Apart | AMC 8 Probability` (66 chars)
- **description**:
  ```
  Flip a fair coin 7 times and count every head-then-tail and every tail-then-head. What's the chance the two counts are equal?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on coin-flip probability, solved by starting small and spotting a pattern, then by pairing up outcomes. (Level 5 of 5)
  Vantee solves it two ways, explains every wrong choice, and gives you a twist to try yourself.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `A fair coin is flipped 7 times. Count the places where a head is followed right away by a tail, and the places where a tail is followed right away by a head. What is the probability that the two counts are equal? Comment your answer before you watch the solution!`
- `created`: 2026-11-19, `question_id`: `amc_practice_amc8_counting_template:c1-921`, `posts`: [].

## TTS watch-outs
- "H T" / "T H" letter pairs (see above). "one over two" may be heard as "one half"; if flagged, keep "one over two" and add the noun ("a one over two chance").
- "heads, tails, heads, tails" (traps L10) may be merged; if flagged, say "the row heads, tails, heads, tails".
