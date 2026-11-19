# Build brief: 2026-11-16-mean-11-add-29

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-196` (difficulty 5). Answer **5, choice C**.
`narration.json` (57 lines) and `verify.py` are the contract. Don't change the maths or the meaning. Reword a line only for TTS, and list every reworded line.
`caption_digits` is on (captions show 11, 29, 18…; the voice reads words). Keep it.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860 (captions).
Hook pattern: **which is bigger / guess first** ("Whole-number new means: one, or many?"). Intro is ONE line, 15 words even counting hyphen parts.

The bank has **no figure**. Choices (letters fixed): A 3, B 4, C 5, D 6, E 18.
Question text for the card: "A list of whole numbers has mean 11. The number 29 is added to the list, and the new mean is also a whole number.
How many different values could the new mean be?"

The maths in one line: n numbers with total 11n; add 29: new mean = (11n + 29)/(n + 1) = 11 + 18/(n + 1). n ≥ 1, so n + 1 ∈ {2, 3, 6, 9, 18},
new means 20, 17, 14, 13, 12. Five values. Each is reachable with n copies of 11.

## Colours (one meaning each, the whole video, shapes AND KaTeX)
- **old numbers / the mean level** = primary green `#0cc281` (the 11-block towers, the "mean 11" level line, `11` in equations).
- **the 29 and its extra 18 blocks** = secondary violet `#7b61ff` (the 29 tower, the 18 extra blocks wherever they move, `18` / `29` in KaTeX).
- **the new mean** = orange `#f59e0b` (the new level line and the new-mean values 20, 17, 14, 13, 12).
- the answer = success `#21c45d`. Traps / leftovers / "not whole" = error `#ef4343`. Text `#333333`.

## Shared component: `Towers`
A row of block towers on a baseline. Props: `x0, baseY` (baseline, use 820 when full-height), `block` (block height and width,
default 22 px tall × 56 px wide, 14 px gap between towers), `heights: number[]`, per-block colour function, optional level line.
Each tower is a stack of unit blocks (thin white separators so blocks are countable). 29 blocks × 22 px = 638 px → top at y = 182, fits.
A dashed green level line at height 11 labelled `mean 11` (48 px) on the left. Label each tower's height under/over it (≥ 48 px) only where the
script says the number.
**Leveling animation** (the one strong motion beat, sol1 L5 and sol1-try L1): the top 18 violet blocks of the 29 tower lift off and
travel one at a time (stagger ~3 frames) to the tops of the towers, round-robin, so every tower ends with the same number of violet blocks on top.
Blocks move in discrete hops tower to tower (never a smear). The 29 tower keeps its bottom 11 green blocks plus its own share.

## Scenes

**intro** (chapter "The question"; 1 line; figure from frame 0)
- Frame 0: `Towers` with 4 green towers of 11 and the level line `mean 11`, plus a violet tower of 29 sliding in on "Add twenty-nine" (label `29` on top).
  On "one, or many?" two chips appear right side: `one?` and `many?` (outlined, neutral grey, 56 px), each pulsing as it's said.
  No new-mean numbers, no 5, no choice row.

**question** (no chapter)
- L1: the towers shrink to the left column (x 80–560, block 10 px) and the question card appears on the right (x 620–1840, ≥ 48 px).
  Full question on screen by ~8 s.
- L1 Mark sweep `mean 11` (green). L2 Mark sweep `29 is added` (violet) and `also a whole number` (orange). L3 Mark `How many different values`.
- L4–L5 choice row `(A) 3  (B) 4  (C) 5  (D) 6  (E) 18` (≥ 56 px) under the card, each chip lighting as it's read.
- L6 name line, nothing new.

**asked** (no chapter)
- L1: on the small towers, a `? numbers` brace under the green towers (red `?`); the towers flicker between 2, 4 and 7 towers (discrete).
- L2 goal card: "Count every possible whole-number new mean, for any length of list" (orange outline). Choice row stays visible.

**try1** pause card `<Countdown seconds={5}>`, question card + choice row still visible.

**sol1** (chapter "Solution 1: share the extra"), full-size `Towers`, title chip "level it out" top-left.
- L1: 4 green towers of 11 (any count works; this is just a picture) with the `mean 11` line.
- L2: show an uneven list (unlabelled heights 8, 14, 9, 13) leveling to 11, 11, 11, 11 (blocks hop from tall to short; no height labels,
  so no unspoken numbers). Text chip: `same total as all 11s`.
- L3: the towers sit at 11 each.
- L4: violet tower of 29 joins on the right. Show `29 − 11 = 18` (KaTeX, 56 px) and a violet brace on its top 18 blocks labelled `18 extra`.
- L5: the leveling animation starts (just lift the 18 violet blocks and hover them above the row; they land in sol1-try L1).
- L6: highlight all 5 towers (4 old + the 29 tower) with a pulse each and a chip `old towers + the 29 tower share`.

**sol1-try** (no chapter)
- L1: reset to **2** green towers + the 29 tower (= 3 towers). The 18 violet blocks land round-robin, 6 per tower. Show `18 ÷ 3 = 6` (KaTeX).
- L2: all three towers now 17 tall; orange level line `new mean 17` and `11 + 6 = 17` (orange 17). Green check.
- L3: reset to **3** green towers + the 29 tower (= 4 towers). Blocks land 4 per tower (16 blocks), then **2 red leftover blocks** remain hovering.
  Show `18 ÷ 4 = 4½` and a red `not whole ✗`. (Don't cut blocks in half on screen; the 2 red leftovers say it.)
- L4: rule card: `number of towers must divide 18` (violet 18).

**sol1-count** (chapter "Solution 1: count the towers")
- L1: divisor chips row `1  2  3  6  9  18` (violet, 60 px), each popping in as it's said.
- L2: chip `1` gets a red strike, note `≥ 1 old number → ≥ 2 towers`.
- L3–L5: table under the chips, columns `towers` | `each gets` | `new mean` (orange), ≥ 52 px, rows filling as said:
  L3 `2 | 18 ÷ 2 = 9 | 11 + 9 = 20`; L4 `3 | 18 ÷ 3 = 6 | 11 + 6 = 17` and `6 | 18 ÷ 6 = 3 | 11 + 3 = 14`; L5 `9 | 18 ÷ 9 = 2 | 11 + 2 = 13` and `18 | 18 ÷ 18 = 1 | 11 + 1 = 12`.
  Do not number the rows and show no count of rows before L7.
- L6: small inset (right side): 17 green towers of 11 + one violet 29 tower → leveled to 18 towers of 12 (block 8 px so it fits x 1100–1860).
  Labels `17 × 11` and `29`, then `mean 12`.
- L7: the five orange new means `20, 17, 14, 13, 12` pulse one by one, then Answer chip `5 values ✓ (C)` (chime at the END of the line).

**sol2** (chapter "Solution 2: write the total"), equation rows on the right panel, one idea per row, ≥ 52 px; a small towers icon left.
- L1 `n` numbers (chip "let n = how many numbers").
- L2 row `\text{total} = 11n`.
- L3 row `\text{new total} = 11n + 29`, and below it `\text{new mean} = \dfrac{11n + 29}{n + 1}`.
- L4 row: the `29` splits into `11 + 18` (29 travels down and breaks into a green 11 and a violet 18): `11n + 11 + 18`.
- L5 row `= 11(n + 1) + 18` (voice says "eleven groups of n plus one"; TTS note: "eleven n" may transcribe as "eleven and", reword if flagged) (bracket the `11n + 11` and show it become `11(n+1)`).
- L6 row `\text{new mean} = 11 + \dfrac{18}{n + 1}` (the `n+1` cancels in the first part: show the in-between `\dfrac{11(n+1)}{n+1} + \dfrac{18}{n+1}` row first, with the cancel striking both `(n+1)`).
- L7 rows `n + 1 \text{ divides } 18` and `n \ge 1 \Rightarrow n + 1 \ge 2`.
- L8 row `n + 1 = 2, 3, 6, 9, 18` → small `5 values` chip (green).
- L9 chip "when to pick it: numbers too big to picture".

**traps** (chapter "Common traps"), one red trap card per choice, stacked top to bottom; keep each card ≤ 2 lines.
- L1 card D: `(D) 6 — used 1, 2, 3, 6, 9, 18` (the `1` in red).
- L2 under it: a lone violet 29 tower with an empty dashed slot labelled `0 old numbers`, red `empty list: no mean ✗`.
- L3 card B: `(B) 4 — forgot 18`: chips `2 3 6 9` with a missing red-outlined `18`.
- L4: mini inset `17 × 11 + 29 → mean 12` (green check, "allowed").
- L5 card E: `(E) 18 — the gap 29 − 11`, with `18 = extra blocks, not a count of means`.
- L6 card A: `(A) 3 — only tried lists of 1 to 5 numbers`; a mini table `n = 1 … 5` with whole means only at n = 1, 2, 5.
- L7: in that mini table `20, 17, 14` orange; then `13, 12` appear in red outline with a note `need longer lists`
  (13 needs 8 old numbers, 12 needs 17; not said here, so don't show those counts).
- L8 habit card (green outline): `list every divisor → check each can happen`.

**variant** (chapter "Your turn: a variant")
- L1 card: "A list of whole numbers has mean 10. The number 2 is added." Small towers: green towers of 10 + a short violet tower of 2.
- L2 card line 2: "The new mean is still a whole number. How many different values could it be?" No choices for the variant.

**try2** pause card `<Countdown seconds={5}>`, variant card visible.

**variant-answer** (no chapter)
- L1 `10 − 2 = 8`; chip `n = how many old numbers` back on screen for this scene; the 2 tower shows a red dashed outline of 8 missing blocks (`8 short`).
- L2 row `\text{new mean} = 10 - \dfrac{8}{n + 1}`; animation: each tower gives up a share of blocks to fill the gap (one beat, discrete).
- L3 chips `2  4  8` (divisors of 8 that are ≥ 2; also show `1` struck in red briefly).
- L4 rows `8 ÷ 2 = 4`, `8 ÷ 4 = 2`, `8 ÷ 8 = 1`.
- L5 rows `10 − 4 = 6`, `10 − 2 = 8`, `10 − 1 = 9` (orange results).
- L6 Answer chip `3 values ✓` (chime at the END of the line).

**recap** (chapter "Recap")
- L1 card: `new number's gap shared by everyone` (a 3-tower mini picture with violet blocks spreading).
- L2 `\text{new mean} = \text{old mean} + \dfrac{\text{gap}}{\text{new count}}`.
- L3 `whole old mean: new mean whole ⇔ new count divides the gap` (write "exactly when" in words instead of ⇔ if it reads better for kids).
- L4 `<SignOff start={at(scene, 3, 0.1)} text="Try the variant again without me!" />`.

## Numbers on screen per line (shown == said)
intro: 11, 29. question: 11, 29; choices 3, 4, 5, 6, 18. sol1 L2 11; L3 11; L4 29, 11, 18; L5 18.
sol1-try L1 2 (towers: 2 green), 3, 18, 6; L2 11, 6, 17; L3 3, 4, 18, 4½; L4 18.
sol1-count L1 1 2 3 6 9 18; L2 1, 2; L3 2, 18, 9, 11, 20; L4 3, 6, 17, 6, 3, 14; L5 9, 2, 13, 18, 1, 12; L6 18, 17, 11, 29; L7 20 17 14 13 12, 5, C.
sol2 L2 11n; L3 11n + 29, n + 1; L4 29 = 11 + 18; L5 11(n+1) + 18; L6 11 + 18/(n+1); L7 18, n ≥ 1, n + 1 ≥ 2; L8 2 3 6 9 18.
traps L1 6, 18, 1; L2 29; L3 4, 18; L4 18, 17, 11; L5 18; L6 3, 1, 5 (the mini table's n = 1…5 rows show only n and the three whole means); L7 20 17 14 13 12;
L8 none. variant L1 10, 2. variant-answer L1 10, 2, 8; L2 10, 8, n + 1; L3 8, 2, 4, 8; L4 8/2 = 4, 8/4 = 2, 8/8 = 1; L5 6, 8, 9 (10 − 4 etc.); L6 3.

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook at 96 px: **"Add 29. How Many Means?"** ("29" in violet). Figure: big `Towers` with 4 green towers of 11,
the dashed `mean 11` line, and a tall violet 29 tower with its top 18 blocks bracketed `+18`. No new-mean values, no 5, no choice row.

## meta.json text
- **title** (65 chars): `AMC 8 Practice: Mean of a List and Divisors — How Many New Means?`
- **description** line 1: `AMC 8 practice problem on the mean of a list, solved by sharing out the extra and counting divisors. (Level 5 of 5)`
  Then: `A list of whole numbers has mean 11. Add 29, and the new mean is still whole. How many values could it be?` /
  `Vantee levels out towers of blocks, then writes the total with algebra, and explains every wrong choice.` /
  `Then try the variant: a list with mean 10 gets the number 2.`
  Then a blank line and the chapter lines from `tts.py`.
- **pinned_comment**: `A list of whole numbers has mean 11. The number 29 is added, and the new mean is also a whole number. How many different values could the new mean be? Comment your answer before you watch the solution!`
