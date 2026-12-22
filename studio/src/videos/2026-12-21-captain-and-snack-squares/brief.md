# Builder brief: 2026-12-21-captain-and-snack-squares

Question `amc_practice_amc10_counting_template:c1-585` (AMC 10, level 5). Answer **28160 (choice D)**.
Prompt (on screen, KaTeX): \(1^2\binom{10}{1} + 2^2\binom{10}{2} + 3^2\binom{10}{3} + \cdots + 10^2\binom{10}{10}\).
Choices: A 5120, B 23040, C 25600, D 28160, E 56320. Variant: \(\sum_{k=1}^{6} k^2\binom{6}{k}\) = **672**.
Contract: `narration.json` (60 lines, `caption_digits: true`, a few `captions` overrides with 2⁹ etc.) + `verify.py`
(direct sum, brute force of every (club, captain, snack leader) triple, every trap and the variant; all assert). Don't change maths or meaning.
`meta.json` has `"mp4": "pending"`: app-first, do NOT render video.mp4. Replace its `CHAPTERS` placeholder with tts.py's chapter list.
Hook pattern: which is bigger / guess first ("This sum, or thirty thousand?"), resolved on L26 (30000 is bigger, only just).
Sign-off: "You have got this!" (`<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`).

Title: "k² Times 10 Choose k, All Added Up | AMC 10 Counting" (52 chars). **Thumb hook: "Over 30,000?"** (no word shared with the title).
Pairs considered:
1. **"k² Times 10 Choose k, All Added Up | AMC 10 Counting" / "Over 30,000?"** (chosen)
2. "Squares Times Pascal's Row 10, Summed | AMC 10 Counting" / "Bigger or Smaller?"
3. "A Captain, a Snack Leader and 10 Kids | AMC 10 Counting" / "Add All 10?"
4. "Sum k² · C(10,k) Without a Calculator | AMC 10 Counting" / "Guess First!"
5. "Ten Choose k, Times k Squared: The Trick | AMC 10 Counting" / "Over 30,000?"
#1 beats #4: same search words (k², 10 choose k), no symbol soup, and the thumb carries the intro's exact guess-first hook.

## Global rules
- L-numbers are 1-based over the whole narration (L1 = "This sum, or thirty thousand…" … L60 = "You have got this!").
- Never show **28160** before L25, except as plain choice D in the choice row (question card from L4). Never show any running total
  past 10930 before L23/L24 (the running-total readout must not pass through 28160 early; just show 10930 on L23, 17230 on L24, 28160 on L25).
- Never show 5120 / 23040 as case results before L37 / L40 (plain choices only). Never show **672** before L55.
- Never show "30000 is bigger" / a tipped scale before L26.
- Notation on screen: \(\binom{10}{k}\) (KaTeX `\dbinom`, ≥ 48 px digits). Voice says "ten choose k"; put a small grey "= 10 choose k" label
  next to the first \(\binom{10}{k}\) on L7 so kids link word and symbol.
- Colours: captain = primary green `#0cc281` (a "C" badge / captain's hat), snack leader = secondary purple `#7b61ff` (an "S" badge / snack bag).
  Kid who does both = both badges stacked. "In" kids = filled circle, "out" kids = grey hollow circle. Traps red `#ef4343`, correct `#21c45d`.
- Kids are 10 simple round avatars (circles with numbers 1–10 or initials), in one row of 10, e.g. centres x = 260 + 150·i (i = 0..9), y ≈ 330,
  radius 50. Keep them identical in size so no kid looks special until it gets a badge.
- Stage above y ≈ 860 (captions). Longest KaTeX row must end before x ≈ 1880.

## Scenes
**intro (L1–L2, ≤ 8 s, figure from frame 0)**: the full sum in big KaTeX (centre, ~64 px) on the left of a balance/scale or a
"vs" layout; on the right a box "30,000". Big "?" between them, slight wobble. L2: a "Your guess: bigger / smaller" pill pulses. No answer.

**question (L3–L6)**: question card: "AMC 10-style" chip, the prompt sum, choice row A–E (plain values). L4 highlights the first two terms
as they are read (\(1^2\binom{10}{1}\), \(2^2\binom{10}{2}\)); L5 sweeps the ⋯ and \(10^2\binom{10}{10}\). L6 name line, card stays.

**asked (L7–L9)**: L7 a general term \(k^2 \binom{10}{k}\) appears big; under \(\binom{10}{k}\): the 10 kids row with k = 3 of them lighting up
(example), label "pick k of 10". L8 \(k^2\) glows. L9: a strip "k = 1, 2, …, 10" and "add all ten terms" with a Σ-free plain "+".

**try1 (L10)**: pause card, `<Countdown seconds={5}>`, prompt sum visible.

**sol1-row (L11–L15), chapter "Solution 1: a table"**: a table with columns k | \(\binom{10}{k}\) | \(k^2\) | product, rows k = 1..10
(row height ~56 px; fits y 150–770 if the header is compact; or two side-by-side 5-row blocks k = 1–5 left and k = 6–10 right — recommended,
it fits better and matches L23/L24's "first five / last five"). L12: small Pascal row 10 above or beside, "1 10 45 120 210 252 210 120 45 10 1".
L13: column fills 10, 45, 120, 210, 252 (k = 1..5) one by one with the words. L14: 210, 120, 45, 10, 1 (k = 6..10).
L15: mirror arcs connecting k ↔ 10 − k equal values (10↔10 at k=1/k=9, 45↔45, 120↔120, 210↔210; 252 in the middle), label
"pick k = leave 10 − k out". (k = 10 has 1, its mirror k = 0 is not in the table: just don't draw an arc for it.)

**sol1-mult (L16–L22)**: L16 the \(k^2\) column fills 1, 4, 9, …, 100. Then products appear on the words:
L17 "1 × 10 = 10", "4 × 45 = 180"; L18 "9 × 120 = 1080"; L19 "16 × 210 = 3360"; L20 "25 × 252 = 6300";
L21 7560 (36 × 210), 5880 (49 × 120); L22 2880 (64 × 45), 810 (81 × 10), 100 (100 × 1). Show each product in the product column; the
"a × b =" working may be a transient row on the side for L17–L20 only.

**sol1-add (L23–L27)**: L23 bracket the first five products: 10 + 180 + 1080 + 3360 + 6300 = 10930. L24 the last five:
7560 + 5880 + 2880 + 810 + 100 = 17230. L25 "10930 + 17230 = 28160", answer badge, choice D turns green, chime at END of L25.
L26: back to the intro's "vs" layout: 28160 vs 30,000, the scale tips toward 30,000; show only "28,160 < 30,000" (no difference: it isn't spoken). L27: the ten products fade to grey, a "10 multiplications" counter, then a "smarter way →" arrow.

**sol2-story (L28–L33), chapter "Solution 2: a club story"**: L28 the 10 kids row; a club bubble forms around a sample group (say kids 2, 4, 5, 7 → k = 4).
L29 green C badge lands on kid 4, purple S badge on kid 7; then (same line, "One kid may do both") both badges move onto kid 5. L30 inside the k = 4 club,
show "4 choices for C" and "4 choices for S" (arrows to each of the 4 members). L31 a 4 × 4 grid of (C, S) pairs (16 cells, the diagonal cells marked "same kid")
and "k × k = k²"; L32 term \(k^2\binom{10}{k}\) with braces: \(\binom{10}{k}\) = "clubs of size k", \(k^2\) = "ways to fill the jobs".
L33 the whole sum with one brace: "every club + its 2 jobs".

**sol2-count (L34–L43)**: L34 swap arrows: "jobs first → then the club". Split screen: Case 1 (left) / Case 2 (right).
L35 Case 1: one kid with both badges, "10 choices". L36 the other 9 kids each get an in/out toggle flickering (do not animate a smooth count),
label "2⁹ = 512". L37 "10 × 512 = 5120". L38 Case 2: C on one kid, S on another, "10 × 9 = 90". L39 the other 8 kids toggle in/out,
"2⁸ = 256" (stress: the 2 job kids are always IN, no toggle). L40 "90 × 256 = 23040". L41 "5120 + 23040 = 28160", green badge (chime at end).
L42 the long table (from sol1) appears small, L43 a stack hint "100 kids: 100 rows" vs "story: still 2 cases". No 100-kid formula numbers.

**traps (L44–L49), chapter "Common traps"**: trap cards, red border, each with its sum:
- L44 A 5120 = "10 × 512" = case 1 only (case 2 card shown crossed out).
- L45 B 23040 = "90 × 256" = case 2 only (case 1 card crossed out).
- L46 C 25600 = "100 × 256" (10 captain × 10 snack leader = 100 pairs, all with 2⁸). L47: highlight the 10 same-kid pairs: "9 kids left → 2⁹, not 2⁸".
- L48 E 56320: the job kids still flickering in/out (red). L49 "90 × 512 + 10 × 1024 = 56320" (46080 + 10240 may be shown small).
- Ends with D 28160 green as the one left standing (no voice needed, reuse the choice row).

**variant (L50–L51), chapter "Your turn: a variant"**: \(1^2\binom{6}{1} + 2^2\binom{6}{2} + \cdots + 6^2\binom{6}{6}\), six kids row.
**try2 (L52)**: pause card, `<Countdown seconds={5}>`, variant sum visible.
**variant-answer (L53–L57)**: L53 "6 × 2⁵ = 192"; L54 "6 × 5 × 2⁴ = 480"; L55 "192 + 480 = 672" badge (chime at end);
L56 table row 6, 60, 180, 240, 150, 36 (= 1·6, 4·15, 9·20, 16·15, 25·6, 36·1); L57 "= 672" check mark.

**recap (L58–L60), chapter "Recap"**: L58 card "k² = 2 jobs (one kid may do both)"; L59 "Jobs first, then everyone else: in or out → 2^(others)".
L60 SignOff.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice"; hook "Over 30,000?" at 96 px (the "30,000" in red or bold); figure = the sum
\(1^2\binom{10}{1} + 2^2\binom{10}{2} + \cdots + 10^2\binom{10}{10}\) big (≥ 72 px), optionally with a faint Pascal row 10 behind it.
No answer, no choices, no captions.
