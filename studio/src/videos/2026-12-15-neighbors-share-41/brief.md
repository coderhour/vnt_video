# Builder brief: 2026-12-15-neighbors-share-41

Question `amc_practice_amc10_number_theory_template:c2-044` (AMC 10, level 5): for how many n, 1 ≤ n ≤ 2024, do n²+n+41 and
(n+1)²+(n+1)+41 share a factor > 1? Choices A 41, B 48, **C 49** (correct_index 2), D 50, E 98. `verify.py` passes (brute force 49; variant 47).
60 narration lines, `caption_digits: true`. Hook pattern: **which is bigger / guess first** (as assigned: "do neighbors EVER share one?").
Sign-off: "Now go try the variant again without me!" (`<SignOff start={at('recap', 2, 0.1)} text="Try the variant again without me!" />` or the full line if it fits).
App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4 (user: "Do not create mp4 yet and only for vnt repo").
Duplicate note: `2026-11-30-cubes-plus-three-gcd` (MAX gcd of n³+3 neighbours) and `2026-11-30-two-or-thirteen` (count for n²+3, n³+5)
use the same "shared divisor divides the difference" rule, but this one is a different problem (consecutive values of Euler's n²+n+41,
oddness drops the 2, the constant 41 is the culprit, then a multiples count). Don't copy their scene layouts or hook wording.

## Visual language (number theory, no bank figure)
- Recurring figure: a **number strip** of values of n²+n+41: tiles 150×110 with the value (KaTeX/Nunito ≥ 56 px) and a small grey "n = k"
  label under each (48 px). Intro strip: n = 1..5 → 43, 47, 53, 61, 71 then a "…" tile, centred on y ≈ 330, x from ≈ 330 to ≈ 1590
  (spacing ≈ 200). Neighbouring tiles are joined by small arcs above them.
- Two **pair tiles** for the rest: left **A = n² + n + 41** (primary green #0cc281 border), right **B = (n+1)² + (n+1) + 41**
  (secondary purple #7b61ff border), each ≈ 600×150, centred at (520, 230) and (1400, 230), KaTeX ≥ 60 px. Below them, the working
  panel: one idea per row, KaTeX ≥ 56 px, rows end before x ≈ 1880, stage above y ≈ 860.
- A "suspect" chip for p (round, amber outline) used in Solution 1 (prime detective); the number 41 gets a gold highlight wherever it is
  the culprit. Traps in red #ef4343, correct in green #21c45d.
- Choices row (A 41, B 48, C 49, D 50, E 98) in `Choices` with `<Tex>`.

## Global rules
- Never show 49 (or mark C) before line 35 ("The answer is C, forty-nine!"). The count animation in sol1-count steps through
  41·1, 41·2, … as a counter "×k"; it may show "41 × 49 = 2009" on line 33 (spoken there) — that is fine, but the "49 values" / green C
  badge waits for line 35 (chime at the END of line 35).
- Never show the shared pairs (n = 40, 81, …) in the intro strip / thumbnail: the intro strip stops at n = 5 (all coprime pairs, true).
- The variant answer 47 appears only on line 57.
- 1681 / 1763 appear only from lines 28/29.

## Scenes (line numbers are global, 1-based; `at(scene, i)` is 0-based within the scene)
**intro** (L1–2, chapter "The question"): strip on screen from frame 0. L1: the four tiles 43, 47, 53, 61 pulse in turn as they are spoken; each arc between neighbours gets a small grey "—" (nothing shared). L2: a big "EVER?" question badge over the strip + the "…" tile pulses. Full question card must be up by ~8 s.
**question** (L3–7): question card (the prompt in KaTeX: n²+n+41 and (n+1)²+(n+1)+41, 1 ≤ n ≤ 2024) with the choices row; the strip
shrinks to the top. L4 highlight "n² + n + 41"; L5 highlight "(n+1)² + (n+1) + 41" and draw a small "n → n+1" arrow; L6 highlight
"1 ≤ n ≤ 2024" and "common factor greater than 1"; L7 choices pop in A–E as read.
**asked** (L8–10): pair tiles appear labelled A and B (L8). L9: under them "n = 1: A = 43, B = 47" with both values tagged "prime".
L10: the dashed bridge between A and B labelled "shared prime p?".
**try1** (L11): pause card, `<Countdown seconds={5}>`, question still visible.
**sol1-rule** (L12–14, chapter "Solution 1: Prime detective"): suspect chip "p" drops onto the bridge (L12). L13: row
"p | A and p | B ⟹ p | B − A". L14: a mini example row "7 | 28, 7 | 21 ⟹ 7 | 28 − 21 = 7".
**sol1-diff** (L15–18): rows: L15 "B = (n+1)² + (n+1) + 41"; L16 "= n² + 3n + 43" (show the in-between row
"n² + 2n + 1 + n + 1 + 41" briefly, then collapse); L17 "B − A = (n² + 3n + 43) − (n² + n + 41)", strike n² from both (strike EVERY
cancelled term), result "= 2n + 2"; L18 "= 2(n + 1)", then "p | 2(n+1)" boxed.
**sol1-odd** (L19–22): L19 "A = n² + n + 41 = n(n+1) + 41"; L20 two little consecutive blocks "n" and "n+1", one tinted "even" (show both
cases, e.g. 4·5 and 5·6), "n(n+1) = even"; L21 "even + 41 = odd ⟹ A is odd ⟹ p ≠ 2" (red ✗ on a "2" chip); L22 "p | n + 1" boxed (the 2
from 2(n+1) fades out).
**sol1-41** (L23–26): L23 "A = n(n+1) + 41" with "n+1" underlined; L24 "p | n+1 ⟹ p | n(n+1)"; L25 "A − n(n+1) = 41 ⟹ p | 41";
L26 "41 is prime ⟹ p = 41": the suspect chip turns into a gold "41" chip (strong motion beat #1, the aha).
**sol1-check** (L27–31): L27 "n = 40, n + 1 = 41"; L28 "A = 1681 = 41 × 41"; L29 "B = 1763 = 41 × 43" + "Shared!" green tick on the bridge;
L30 "B = (n+1)(n+2) + 41" next to "A = n(n+1) + 41", both "n+1" factors underlined in gold; L31 "41 | n+1 ⟹ 41 | A and 41 | B".
Make the rule visible as a boxed line: "shared factor ⟺ 41 | n + 1".
**sol1-count** (L32–35): a number line 2 … 2025 (x 180 → 1740, y ≈ 520), "1 ≤ n ≤ 2024 ⟹ 2 ≤ n+1 ≤ 2025" row above it (L32).
L33: tick marks at multiples of 41 appear one by one in an accelerating sweep (step from tick to tick, never a smooth slide; ghosts stay)
with a "41 × k" counter; labels only on 41, 82 and the last one "41 × 49 = 2009". L34: a red tick "2050" just past the right end
"41 × 50 = 2050 > 2025". L35: "49 values of n" + choice C turns green, chime at the end of the line.
**sol2-chain** (L36–39, chapter "Solution 2: Shrink the pair"): a vertical chain of "gcd(…)" rows, each new row slides in under the last
with a "=" and a small grey reason tag on the right: L36 "gcd(A, B)" with the definition "greatest common divisor" under it;
L37 "= gcd(A, B − A)" tag "swap B for B − A"; L38 "= gcd(A, 2(n+1))"; L39 "= gcd(A, n+1)" tag "A is odd".
**sol2-41** (L40–43): L40 "= gcd(A − n(n+1), n+1)" tag "take away a multiple of n+1"; L41 "= gcd(41, n+1)"; L42 two outcome chips
"41 if 41 | n+1", "1 otherwise" and "→ 49 again" (49 is already revealed here); L43 a small "when to pick it" card: "messy expressions →
keep swapping for differences".
**traps** (L44–49, chapter "Common traps"): one red trap card per wrong choice, with its sum:
 - A 41 (L44): "41 = the shared factor, not the count".
 - B 48 (L45–46): the number line again with the 49 posts; brace "steps: (2009 − 41) ÷ 41 = 48"; L46 the posts light up, "posts = 48 + 1 = 49".
 - D 50 (L47): "round up → 50 ✗ … 41 × 50 = 2050 > 2025".
 - E 98 (L48–49): "49 + 49 = 98": extra n with 41 | n; L49 "n = 41: A = 41 × 43 ✓, B = 41 × 45 + 2 ✗" (remainder 2 in red).
**variant** (L50–51, chapter "Your turn: a variant"): new pair tiles "n² + n + 15" and "(n+1)² + (n+1) + 15", "1 ≤ n ≤ 100".
**try2** (L52): pause card, `<Countdown seconds={5}>`, variant still visible.
**variant-solve** (L53–57): L53 "gcd(A, B) = gcd(15, n+1)"; L54 "15 = 3 × 5" → "3 | n+1 or 5 | n+1"; L55 "2 ≤ n+1 ≤ 101": two chips
"multiples of 3: 33" and "multiples of 5: 20"; L56 a small Venn overlap "15, 30, 45, 60, 75, 90 → 6"; L57 "33 + 20 − 6 = 47" green.
**recap** (L58–60, chapter "Recap"): L58 card "d | a and d | b ⟹ d | a − b"; L59 "keep subtracting multiples → a plain number;
every shared factor divides it" (show the A/B chain collapsing to 41); L60 SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Any Common Divisor?"** (does not repeat the title's "Share a Factor"). Figure: the intro number
strip big — tiles 43, 47, 53, 61, 71, "…" with the arcs between neighbours, the formula "n² + n + 41" above the strip in purple.
No 41-pair, no 49, no choices.

## meta.json
Title chosen: "Do Neighbors in n²+n+41 EVER Share a Factor? | AMC 10 GCD" (57 chars). Considered:
1. "Do Neighbors in n²+n+41 EVER Share a Factor? | AMC 10 GCD" + thumb "Any Common Divisor?" (chosen)
2. "n²+n+41: When Do Neighbors Share a Factor? | AMC 10 GCD" + "Ever Together?"
3. "Euler's Prime List: Do Neighbors Share a Factor? | AMC 10" + "Primes Forever?"
4. "Think It's 50? Shared Factors in n²+n+41 | AMC 10 GCD" + "Count the 41s?" (trap-first, clashes with the guess-first hook)
5. "43, 47, 53, 61… Do Neighbors EVER Share? | AMC 10 GCD" + "Common Divisor?"
1 beat 5: it carries the searchable expression n²+n+41 and "Share a Factor" in the hook while still reading as a yes/no guess.
Description's chapter lines are the placeholder line "CHAPTERS": replace with tts.py's chapter list.
