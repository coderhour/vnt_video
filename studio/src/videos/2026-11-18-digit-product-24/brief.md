# Builder brief: 2026-11-18-digit-product-24

Question `amc_practice_amc8_mixed_template:c1-447` (no bank figure). Answer **D = 25** (two-digit: 38, 83, 46, 64 = 4;
three-digit sets {1,3,8}, {1,4,6}, {2,3,4} give 6 orders each and {2,2,6} gives 3, so 21; total 25). Variant (digit
product 16) answer **15**. `narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any
reworded line. Line numbers are 0-indexed within each scene (L0 = first line). 49 lines. Hook pattern: real-world setup
(Maya's forgotten locker number).
`caption_digits: true` is set, with `captions` overrides for the lines where auto digits read oddly (sets as `{1, 3, 8}`,
splits as `3-0`). Add more overrides if a caption reads oddly; never change the spoken text for that.

Choices (letters fixed): A `19`, B `21`, C `24`, D `25`, E `27`.
Prompt on screen: "How many whole numbers from 1 to 999 have digits whose product is 24?"

## Global rules
- **Never show 25 / "D" as a result before `sol1-orders` L5.** Never show 21 as a total before `sol1-orders` L4. Never
  show 15 before `variant-answer` L3. No running counter that ticks through choice values (19, 21, 24, 25, 27) on the way:
  the count tiles appear in groups (4, then 6, 6, 3, 6) and the total is shown only when said.
- **Central objects:**
  1. A **locker door** (grey-blue metal, vents, a dial/keypad window with 3 digit slots). Used in intro, question, Thumb, recap.
  2. **Number tiles**: rounded cards holding a number (e.g. `38`), 2-digit tiles in primary `#0cc281` outline, 3-digit
     tiles in purple `#7b61ff` outline. Grouped by digit set, each group with a small label chip (`{1, 3, 8}` ×6).
  3. **Digit boxes** (Solution 2): three empty square boxes side by side; the factor pieces are round chips `2`, `2`, `2`
     (blue) and `3` (orange) that drop into boxes; each box shows its product underneath (empty box = `1`).
- Before the pause (intro, question, asked, try1): show NO digit sets, no example with product 24, no count. The only
  number examples are 24 (the target), 999 and 123 (product 6).
- Equation rows on a right panel, one idea per row, KaTeX ≥ 48 px, every row ends before x ≈ 1880. Stage above
  y ≈ 860. Trap red `#ef4343` for trap cards and strikes; success `#21c45d` for checks; text `#333`.
- No jargon on screen: no "!", no "permutations", no "multiset", no "prime factorization" (say "pieces of 24").
  Curly-brace sets are shown as digit chips in a rounded group; if you print braces, label it "digits {1, 3, 8}".
- Use `×` for multiplication on screen (KaTeX `\times`), never `·`.
- Shown == said: the numbers listed per line must be on screen during that line, and nothing extra.
- Any strike-through strikes the whole row including its result (e.g. strike all of `2 × 12 = 24`, not just the 12).

## intro (1 line, chapter "The question")
- L0 (frame 0): the locker door, its digit window showing `? ? ?`, a thought bubble from a simple girl icon ("Maya")
  with `□ × □ × □ = 24`. Shown: 24.

## question (2 lines), full prompt + choices on screen by ~8 s
- L0: prompt card appears in full at the START of L0 (top); locker shrinks aside. Mark-sweep "1 to 999" and "product is 24".
  Shown: 1, 999, 24.
- L1: a row of small locker icons fades in behind the locker with "?" tags (a faint, uncountable row, e.g. 8 icons with
  an ellipsis; NOT 25 icons). At the END of L1 the choices row pops in (A 19, B 21, C 24, D 25, E 27); not read.
  Poster fallback: ~0.5 s after the choices appear.

## asked (3 lines)
- L0: name line (shared clip). Question card shrinks to the top.
- L1: example card: tile `123` → `1 × 2 × 3 = 6` with a small grey "not 24" note. Shown: 123, 1, 2, 3, 6.
- L2: goal chip "count numbers ≤ 999 with digit product = 24". Shown: 999, 24.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## sol1-two, Solution 1: list the digit sets (5 lines)
- L0: three column headers: "1 digit", "2 digits", "3 digits" (empty columns). Shown: 1, 2, 3 (as headers).
- L1: "1 digit" column: row `digit = product`, a red "none" stamp ("no digit is 24"). Shown: 24.
- L2: "2 digits" column: rows `3 × 8 = 24`, `4 × 6 = 24` (green). Shown: 3, 8, 4, 6, 24.
- L3: row `2 × 12 = 24` appears and the WHOLE row is struck in red, note "12 is not a digit". Shown: 2, 12.
- L4: tiles `38`, `83` under `3 × 8`; `46`, `64` under `4 × 6`; column badge "4". Shown: 38, 83, 46, 64, 4.

## sol1-three (7 lines). The "3 digits" column becomes the main stage (2-digit column collapses to a small "2 digits: 4" chip).
A vertical ladder of "biggest digit" rungs: 8, 7, 6, 5, 4, 3, ≤2. Each rung lights as it is said, with its row on the right.
- L0: ladder appears, rung labels 8 … ≤2 in grey. Shown: (rung labels only; they are the digits being walked).
- L1: rung 8 lit: `8 × □ × □`, `□ × □ = 3` → chips `1, 3` → set group `{1, 3, 8}`. Shown: 8, 3, 1, 3.
- L2: rung 7 greyed with "doesn't divide 24"; rung 6 lit: `6 × □ × □`, `□ × □ = 4`. Shown: 7, 24, 6, 4.
- L3: two chips appear: `1, 4` → `{1, 4, 6}` and `2, 2` → `{2, 2, 6}`. Shown: 1, 4, 2, 2.
- L4: rung 5 greyed "doesn't divide 24"; rung 4 lit: `4 × □ × □`, `□ × □ = 6`, each box tagged "≤ 4"; a faint
  `1 × 6` is shown and struck whole ("6 > 4", that one was already found under 6); chips `2, 3` → `{2, 3, 4}`.
  Shown: 5, 24, 4, 6, 2, 3.
- L5: rung 3 lit: `□ × □ = 8` using `1, 2, 3`; a small grid of products of 1–3 (1, 2, 3, 4, 6, 9) with no 8 → red "no
  pair". Shown: 3, 8, 1, 2. (The product grid can stay small/faint.)
- L6: rung ≤2: `2 × 2 × 2 = 8` with "max 8 < 24" note. Shown: 2, 8.

## sol1-orders (6 lines)
- L0: the four set groups lined up: `{1, 3, 8}`, `{1, 4, 6}`, `{2, 2, 6}`, `{2, 3, 4}`. Shown: those digits, "four sets".
- L1: three slots `_ _ _` with `3 × 2 × 1 = 6` beneath, the digits 1, 3, 8 dropping into slots (3 choices → 2 → 1);
  then six tiles for {1,3,8} fan out: 138, 183, 318, 381, 813, 831 (shown, not read). Shown: 3, 2, 1, 6.
  Then the {1,4,6} and {2,3,4} groups each get a "×6" badge.
- L2: {2, 2, 6} group: the two 2 chips swap places and a "same!" tag appears; then the 6 chip hops through the three
  slots. Shown: 2, 2, 6, 3.
- L3: tiles 226, 262, 622 appear one by one with the hops. Shown: 226, 262, 622.
- L4: row `6 + 6 + 6 + 3 = 21` under the four groups. Shown: 6, 6, 6, 3, 21.
- L5: row `21 + 4 = 25`, the "2 digits: 4" chip flies in; at the END of L5 the answer badge "25 — choice D" + chime +
  confetti (the one strong motion beat). Shown: 4, 25, D.

## sol2, Solution 2: share the factors (9 lines)
- L0: title chip "pieces of 24". Shown: 24.
- L1: row `24 = 2 × 2 × 2 × 3`; four chips (2, 2, 2 blue; 3 orange) above three empty boxes. Shown: 24, 2, 2, 2, 3, "3 boxes".
- L2: empty box shows `1` underneath; the 3 chip hovers over each box in turn (three ghost positions, "×3" counter).
  Shown: 1, 3.
- L3: the 3 chip sits in box 1; a 2 joins it → box reads `6` ✓; a second 2 tries → box would read `12`, red ✗ bounce.
  Row `3 × 4 = 12` (too big). Shown: 3, 4, 12, (2 and 6 may show as chip/box values).
- L4: case "3 alone": the three 2 chips split between the two other boxes, stepping through 4 states (left-right count of
  twos): 3-0, 2-1, 1-2, 0-3, each with the box values beneath (8|1, 4|2, 2|4, 1|8). Counter "4 ways". Step state to state,
  never tween through in-between chip positions. Shown: 3-0, 2-1, 1-2, 0-3, 4.
- L5: case "3 takes a 2 → 6": two 2 chips split 2-0, 1-1, 0-2 (box values 4|1, 2|2, 1|4). Counter "3 ways". Shown: 3, 2, 6,
  2-0, 1-1, 0-2, 3.
- L6: row `3 × (4 + 3) = 21`. Shown: 3, 4, 3, 21.
- L7: two boxes: row `2 × 2 = 4` with labels "2 spots for the 3" and "2 ways each" (3 alone → 8; 3 + 2 → 6 and 4).
  Then `21 + 4 = 25` may appear small in green (already revealed). Shown: 2, 2, 4.
- L8: side card "pick this when the list gets long" (no numbers).

## traps (6 lines), red trap cards, one per line (each card: choice letter + value + the working)
- L0: card B `21`: `6 + 6 + 6 + 3 = 21` (only 3-digit numbers); the 4 two-digit tiles (38, 83, 46, 64) flash in with a
  "forgot these" tag, 38 highlighted. Shown: 21, 4, 38.
- L1: card A `19`: the {2, 3, 4} group fades out (dashed outline); row `4 + 6 + 6 + 3 = 19`. Shown: 19, 2, 3, 4, 6, 6, 3.
- L2: card C `24`: four set groups each with a "×6" badge, row `4 × 6 = 24` (only 3-digit). Shown: 24, 6, 4.
- L3: same card: {2,2,6}'s "×6" badge struck and replaced by "×3" (strike the whole `4 × 6 = 24` row too); the two 2s
  swap with "same number" tag. Shown: 2, 2, 6, 3.
- L4: card E `27`: two extra tiles `24`, `42` slide in beside a small "our list" pile, labelled "+ 24, 42 → 27".
  Shown: 27, 24, 42.
- L5: rows `24: 2 × 4 = 8` and `42: 4 × 2 = 8`, then strike both tiles (whole tiles). Shown: 24, 2, 4, 8.

## variant, Your turn: product sixteen (1 line)
- L0: new card "Your turn!" + the locker with `□ × □ × □ = 16` and "from 1 to 999". Shown: 1, 999, 16. No choices.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, the variant card visible.

## variant-answer, Product sixteen: the answer (4 lines)
- L0: rows `2 × 8 = 16` → tiles 28, 82; `4 × 4 = 16` → one tile 44 with a "just once" tag (a ghost second 44 struck).
  Shown: 2, 8, 28, 82, 4, 44.
- L1: group `{1, 2, 8}` ×6 with its six tiles (128, 182, 218, 281, 812, 821; not read). Shown: 1, 2, 8, 6.
- L2: groups `{1, 4, 4}` ×3 (144, 414, 441) and `{2, 2, 4}` ×3 (224, 242, 422), repeat digits highlighted. Shown: 1, 4, 4,
  2, 2, 4, 3.
- L3: rows `6 + 3 + 3 = 12`, `12 + 3 = 15`; at the END of L3 the answer badge "15" + chime. Shown: 6, 3, 3, 12, 15.

## recap (3 lines)
- L0: rule card: "Split by number of digits → list digit sets, biggest digit first." Shown: no numbers.
- L1: two chips: "all different → 6 orders" and "exactly two match → 3 orders". Shown: 6, 3.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook at 96 px: **"Digits Multiply to 24?"**; figure: the big locker door, digit window `? ? ?`,
and beneath it `□ × □ × □ = 24`, with a "How many?" sticker. No digit sets, no tiles, no choices, no 25.

## meta.json (step 7)
- title: `Locker Digits Multiply to 24: How Many? | AMC 8 Counting` (57 chars)
- description:
```
Maya forgot her locker number from 1 to 999, but its digits multiply to 24. How many numbers could it be?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on counting numbers by the product of their digits, solved by listing digit sets and counting their orders, and by sharing out the factors of 24. (Level 5 of 5)
Watch out for repeated digits and the two-digit numbers.
Then try digit product 16 on your own.

<chapter lines from tts.py>
```
- pinned_comment: `How many whole numbers from 1 to 999 have digits whose product is 24? Comment your answer before you watch the solution!`
- question_id: `amc_practice_amc8_mixed_template:c1-447`, created `2026-11-18`, posts `[]`, no status.
