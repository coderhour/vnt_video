# Build brief: 2026-11-19-sixteen-divisors

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-189` (difficulty 5). Answer **120, choice A**
(= 2³ × 3 × 5, shape 4 × 2 × 2). Variant (smallest with exactly EIGHTEEN divisors) answer **180** (= 2² × 3² × 5).
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and
list every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860. No bank figure (number theory), so there is
nothing to draw off-scale; the visuals are prime tiles, a divisor chip row, "shape" cards and a pairs table (below).

Bank prompt (verbatim on the question card): "What is the smallest positive integer with exactly 16 positive divisors?"
Choices (letters fixed): A 120, B 210, C 216, D 384, E 480.

Hook pattern: **surprise**, not trap-first. The bank's main trap (210, four primes) is choice B, right next to the answer
A, so naming it would narrow the choices. The hook is a true fact: 2^15 = 32768 has exactly 16 divisors. It names no
choice and no method.

Related: `2026-11-12-divisor-count` (Core Formula) teaches the same recipe; this video re-teaches it in one scene
(sol1-recipe) and must stand alone. Don't reference that video on screen.

## Global rules
- Never show 120 as the answer, an A badge or ✓ on choice A, before `sol1-compare` L2. 120 is first said as one shape's
  value in `sol1-build` L7 (fine, shown as one of five candidates, no badge, no "smallest" tag, not yet sorted).
- Don't show 120's prime tiles (2, 2, 2, 3, 5) anywhere before `sol1-build` L6–L7 (not in the intro, question or Thumb).
- Never show the variant's answer 180, or 2² × 3² × 5, before `variant-answer` L5–L6. The variant card shows only the question.
  Don't show 131072: the voice only says "two to the seventeenth, another giant" → show `2^{17}` + a "giant" tag.
- No "d(n)", "τ", "#", "!", "mod". Write "divisors" in words. `2^{15}` etc. are fine on screen when the voice says "two to the
  fifteenth"; "two cubed" → `2^3`.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\times` not `·`, longest row ends before x ≈ 1880. One idea per row.
- Shown == said: the "Numbers" listed per line are the NEW numbers for that line; show nothing else numeric.
- Strike-throughs strike the whole row (factors AND result).
- Answer reveals (sol1-compare L2, variant-answer L6): chime at the END of the line.

## Colors (one meaning each, whole video)
- Prime tiles: 2 = blue, 3 = amber, 5 = pink, 7 = teal. Same in every scene.
- Violet `#7b61ff`: shape cards (16, 8×2, 4×4, 4×2×2, 2×2×2×2) and the plus-one numbers.
- Green `#0cc281` / success `#21c45d`: the winner, ✓, divisor pairs.
- Red `#ef4343`: traps, ✗, "too big", struck rows.

## Figure T (prime tiles)
Rounded squares (~100 px, digit 60 px) colored by prime. A number = a row of tiles with its value. A power like 2^7 can be
shown as 7 small blue tiles OR as a blue `2^7` chip when the tile row would be too long (use chips for 2^15, 2^17, 2^8, 3^7).

## Figure C (shape cards)
Five violet cards in a row (x ≈ 140–1780, y ≈ 180–330, ~300 px wide each): "16", "8 × 2", "4 × 4", "4 × 2 × 2", "2 × 2 × 2 × 2".
In sol1-build each card gets a value slot underneath (y ≈ 360–600): the tiles/chips and the value.

## Scenes

**intro** (chapter "The question", 1 line, hold 0.3): on screen from frame 0
- L1 big `2^{15}` center, then fifteen small blue 2-tiles stream into a row under it (no maths beyond that), then the value
  "32,768" pops; a violet chip "16 divisors" next to it. Numbers: 2, 15, 16, 32768. (Do not show any choice value.)

**question** (same chapter): full question card + choice chips up at scene start (≈ 5–6 s in).
- L1 "Hi, I'm Vantee." nothing new.
- L2 small "AMC 8-style" pill; mark-sweep "smallest" and "exactly 16 positive divisors". Numbers: 8 (in the pill), 16.
- L3 chips A 120, B 210, C 216 pulse as read. L4 chips D 384, E 480 pulse.

**asked** (card shrinks to a top strip with the choices)
- L1 "6" with its divisor chips 1, 2, 3, 6 appearing as read; count chip "4". Numbers: 6, 4, 1, 2, 3, 6.
- L2 goal chip: "smallest number with exactly 16 divisors". Numbers: 16.

**try1** (pause, hold 5): PauseCard, question + choices visible, `<Countdown seconds={5}>`.

**sol1-recipe** (chapter "Solution 1: build it from primes")
- L1 a fast ticker 1, 2, 3, 4, … fading out (≤ 5 values, gray, "too slow" feel), then big "24". Numbers: 24 (ticker digits are decoration: keep them tiny and gray, or skip it).
- L2 divisor chips of 24 one at a time as read: 1, 2, 3, 4, 6, 8, 12, 24; count chip "8" green. Numbers: those, 8.
- L3 row `24 = 2 \times 2 \times 2 \times 3` as tiles (three blue, one amber). Numbers: 24, 2, 3.
- L4 under the blue tiles a pick column "0, 1, 2, 3" + chip "4 options"; under the amber tile "out / in" + chip "2 options".
  Numbers: 0, 1, 2, 3, 4, 2.
- L5 row `4 \times 2 = 8` (4 and 2 violet); rule card (violet border): "Recipe: add 1 to how many times each prime appears,
  then multiply." Under it, small: `3 + 1 = 4`, `1 + 1 = 2`. Keep the rule card small top-right through sol1-build. Numbers: 4, 2, 8, 1.

**sol1-shapes**
- L1 violet slots "□ × □ × … = 16" with a tag "one plus-one number per prime". Numbers: 16.
- L2 shape cards 1–3 of Figure C appear as read: "16", "8 × 2", "4 × 4"; small note "each ≥ 2". Numbers: 2, 16, 8, 2, 4, 4.
- L3 cards 4–5: "4 × 2 × 2", "2 × 2 × 2 × 2"; count chip "5 shapes". Numbers: 4, 2, 2, 2, 5.

**sol1-build** (cards stay at the top; fill each card's value slot)
- L1 card "16": blue chip `2^{15}` = 32,768 (red "giant" tag). Numbers: 15, 2 (and 32768 shown small, already said in the intro; or omit it).
- L2 card "8 × 2": "one prime 7 times, another once"; tiles: one blue slot, one amber slot. Under the card: "smallest primes: 2, 3". Numbers: 8, 2, 7, 2, 3.
- L3 `2^7 = 128`, then `128 \times 3 = 384` (384 in the slot). Numbers: 7, 2, 128, 3, 384.
- L4 side row (red): `3^7 \times 2 = 4374`, struck red; rule tag (violet): "big powers → small primes". Numbers: 3, 7, 2, 4374.
- L5 card "4 × 4": `2^3 \times 3^3 = 8 \times 27 = 216`. Numbers: 4, 2, 3, 8, 27, 216.
- L6 card "4 × 2 × 2": "one prime 3 times + two primes once": blue blue blue | amber | pink slots. Numbers: 4, 2, 3.
- L7 `2^3 \times 3 \times 5 = 8 \times 15 = 120` (120 in the slot, plain, no highlight yet). Numbers: 2, 3, 5, 8, 15, 120.
- L8 card "2 × 2 × 2 × 2": tiles 2, 3, 5, 7 (blue, amber, pink, teal) and `2 \times 3 \times 5 \times 7 = 210`. Numbers: 2, 3, 5, 7, 210.

**sol1-compare**
- L1 the five values slide into one row, unsorted, in card order: 32,768 · 384 · 216 · 120 · 210 (each keeps its shape tag). Banner
  "every 16-divisor number fits a shape". Numbers: 16, 5.
- L2 (on "winner") the row sorts smallest-first: 120, 210, 216, 384, 32,768; 120 rings green, chip A lights green, Answer badge
  "120 — A". Chime at line END. Numbers: 120.

**sol2** (chapter "Solution 2: check with divisor pairs")
- L1 choice strip with "120" (A) ringed: "smallest choice"; question chip "16 divisors?". Numbers: 120, 16.
- L2–L4 a two-column pairs table (left small partner, right big partner), rows appear as read:
  1 | 120, 2 | 60, 3 | 40, 4 | 30, 5 | 24, 6 | 20, then a red row "7 ✗", then 8 | 15, a red row "9 ✗", then 10 | 12.
  (L2: 1|120, 2|60. L3: 3|40, 4|30, 5|24, 6|20. L4: 7 ✗, 8|15, 9 ✗, 10|12.) Each green row shows `a \times b = 120` small.
- L5 row `11 \times 11 = 121 > 120` (red "stop"); count chip "8 pairs → 16 divisors" green. Numbers: 11, 121 (say "already past"
  = show 121 small with ">120"), 120, 8, 16. If 121 feels unsaid, show only `11 \times 11 > 120`.
- L6 tag "smallest choice ✓ → answer (multiple choice)". No new numbers.

**traps** (chapter "Common traps"): one red trap card per line (choice chip + story), with its supporting row.
- L1 chip B "210": tiles 2, 3, 5, 7 + "16 divisors ✓" (it does have 16). Numbers: 210, 16 (4 primes as four tiles).
- L2 the teal 7 tile morphs into two blue 2-tiles; rows `\times 7 \to \times 4`, `210 \to 120` and `2 \times 2 \times 2 \times 2 = 16`
  → `4 \times 2 \times 2 = 16` ("still 16"). Numbers: 7, 2, 4, 16 (and 120 as the result; it's already the revealed answer).
- L3 chip C "216": `2^3 \times 3^3`, "4 × 4" tag, red "too big (> 120)". Numbers: 216, 4, 2, 3.
- L4 chip D "384": `2^7 \times 3`, "8 × 2" tag, red "too big". Numbers: 384, 8, 2, 7, 3.
- L5 chip E "480": `2^5 \times 3 \times 5`, then `6 \times 2 \times 2 = 24`, red "24 ≠ 16". Numbers: 480, 2, 5, 3, 6, 24 (and small `5+1`).
- L6 habit card: "16 divisors isn't enough. The answer must beat every other shape." Numbers: 16.

**variant** (chapter "Your turn: eighteen divisors")
- L1 question card: "Smallest positive integer with exactly 18 positive divisors?" ("18" violet, big). Numbers: 18.

**try2** (pause, hold 5): PauseCard with the variant card, `<Countdown seconds={5}>`.

**variant-answer** (chapter "Eighteen divisors: the answer")
- L1 four violet shape cards: "18", "9 × 2", "6 × 3", "3 × 3 × 2". Numbers: 18, 9, 2, 6, 3, 3, 3, 2.
- L2 card "18": blue chip `2^{17}` + red "giant" tag (no value). Numbers: 17, 2.
- L3 card "9 × 2": `2^8 \times 3 = 256 \times 3 = 768`. Numbers: 9, 2, 8, 3, 256, 768.
- L4 card "6 × 3": `2^5 \times 3^2 = 32 \times 9 = 288`. Numbers: 6, 3, 2, 5, 32, 9, 288.
- L5 card "3 × 3 × 2": `2^2 \times 3^2 \times 5 = 4 \times 9 \times 5` (result slot still "?"). Numbers: 3, 2, 5, 4, 9.
- L6 result "= 180" fills; 180 rings green over 288 and 768 (both turn gray); Answer badge "180". Chime at line END. Numbers: 180.

**recap** (chapter "Recap")
- L1 card: "Divisor count = product of (how many times each prime appears + 1)". Numbers: 1.
- L2 card: "Smallest number: biggest powers on the smallest primes, then compare every shape." Small example under it:
  "4 × 2 × 2 → 2³ × 3 × 5". No new numbers said beyond that; if the example feels unsaid, drop it.
- L3 small teaser chip "12 divisors?" then `<SignOff start={at(scene, 2, 0.1)} text="Happy hunting!" />`. Numbers: 12.
  (Never show the teaser's answer, 60.)

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice".
- Hook (96 px): "Smallest With 16 Divisors?" ("16" in violet).
- Figure: a big mystery box "n = ?" with sixteen small empty divisor chips "?" in a ring around it. No prime tiles of 120,
  no shape cards, no choice row, no 120/210 or any choice value.

## meta.json text (step 7)
- title (55 chars): `Smallest Number With 16 Divisors? | AMC 8 Number Theory`
- description:
  ```
  What is the smallest positive integer with exactly 16 positive divisors?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on counting divisors, solved with prime factorization and the divisor-count recipe. (Level 5 of 5)
  Vantee builds the number from its primes instead of checking numbers one by one, then shows a quick test-day check with divisor pairs.
  Plus every trap and an eighteen-divisor variant.

  <chapter lines from tts.py>
  ```
- pinned_comment: `What is the smallest positive integer with exactly 16 positive divisors? A) 120  B) 210  C) 216  D) 384  E) 480. Comment your answer before you watch the solution!`
- created `2026-11-19`, question_id `amc_practice_amc8_number_theory_template:c1-189`.
