# Build brief: 2026-12-01-stacked-store-discounts

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-245` (difficulty 5). Answer **3** (third
choice, index 2). Variant (two discounts take exactly 64% off in all, same rules) answer **5**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (plus a `captions` map for % / $ / powers). Line numbers below are 1-based
within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No bank figure.** Visuals: a price tag, a two-step price bar, equation rows and a factor-pair list. The answer is a
count, so no length/area on screen can act as a ruler for it; the price bar may be drawn to scale (100 → x → 48).

Bank prompt (verbatim on the question card): "A store takes \(a\)% off a price. Then it takes \(b\)% off the new price.
Here \(a\) and \(b\) are whole numbers from 1 to 99, and \(a \le b\). The two discounts together take exactly 52% off the
original price. How many pairs \((a, b)\) are possible?"
Choices (in this order): 1, 2, 3, 4, 6. Show them as chips A–E is fine here (the puzzle's letters are lowercase a, b), but
the narration never says "choice A/B"; style the puzzle's a, b (and x, y) italic in `#7b61ff` so they never read as choice
letters. Reveal highlights the **3** chip by value.

Hook pattern: **guess-first imperative** ("Stack two discounts to take exactly fifty-two percent off. Guess how many pairs
work!"). No size claim, no method named, rules out no choice.

## TTS notes
- The narration never says the letters a / b (TTS reads "a" as an article): it says "the first discount" / "the second".
  The screen shows a, b. x and y are spoken ("x times y"); if `--check` hears "ex"/"why" that's fine; if it drops them,
  reword minimally and list it.
- "two to the sixth" (sol2 L2, L5) must keep "sixth"; caption override shows 2⁶.

## Global rules
- Full question card AND the choice row on screen by ~8 s: the card appears on question L1 ("Hi, I'm Vantee.", ~4 s) and
  the chips by the end of L2 at the latest (they are re-highlighted one by one on L5).
- Never show 3, a ✓ on the 3 chip, the pairs (4, 50) / (20, 40) / (25, 36), the leftovers 96 / 80 / 75 / 64 / 60 / 50, or
  4800 before the pause ends (pre-pause: intro, question, asked, try1 show only the prompt, 52%, 1–99 and the choices).
- The answer **3** first appears on sol1-reveal L3 ("Three!"), never on L1–L2 (L1 lists the three pairs as pairs, no
  count, no "×3", no "3 pairs" badge until L3).
- Never show the variant's answer 5, its 3600, 36, or any of its pairs before variant-answer. variant / try2 cards show
  only the variant question (no choices).
- Shown == said: numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row; never chain equations
  (`80 × 60 = 4800` and `4800 = 2⁶ × 3 × 5²` are separate rows). Fractions with `\dfrac` (never `\tfrac`).
- Answer reveals (sol1-reveal L3, variant-answer L6): chime at the END of the line, strong motion beat.
- Trap cards use error red `#ef4343`; correct pairs / count use success `#21c45d`.

## Shared visual: the price tag strip
A horizontal bar of length 900 px (x 510 → 1410) labelled "$100", splitting in two steps: first a grey chunk "a% off" is cut
off the right end, leaving the x-part; then a second grey chunk "b% of the new price" comes off what's left, leaving a green
"$48" part. Pre-pause: only "$100", "a% off", "b% off", "52% off in all" labels (no 48 before sol1-setup L2, no x/y before
L3). Scale: 48 % of 900 = 432 px for the final green part.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a big price tag "$100" with two red sale stickers stacked on it ("a% off", "b% off") and a "= 52% off" badge.
A "Guess!" pill pops on "Guess". Numbers: 52 (the "two" is the two stickers).

### question, 5 lines
Tag shrinks to the top-left (scale 0.5); the full prompt card appears on L1 ("Hi, I'm Vantee.").
- L2: highlight "takes a% off a price" and "takes b% off the new price".
- L3: highlight "whole numbers from 1 to 99" and "a ≤ b". Numbers: 1, 99.
- L4: highlight "exactly 52% off the original price". Numbers: 52.
- L5: choice chips pulse one per value as said: 1, 2, 3, 4, 6.

### asked, 2 lines
Right panel "What we know".
- L1: rows "a, b: whole numbers, a ≤ b" and "together: 52% off". Numbers: 2 (two discounts), 52.
- L2: the price tag strip: the second cut is taken from the **new** (shorter) bar, with an arrow "off the new price" and a
  crossed-out faint arrow "off $100?". No numbers beyond $100 (already shown).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices visible, calm.

### sol1-setup (chapter "Solution 1: a hundred-dollar price tag"), 5 lines
Price strip at top (y ≈ 180). Equation rows below.
- L1: strip labelled "$100". Numbers: 100.
- L2: green end part "$48", row `100 − 52 = 48`. Numbers: 100, 52, 48 (100 already up; the row shows the "52% off" step).
- L3: label the middle cut point "x dollars left"; row `x = 100 − a`. Numbers: 100.
- L4: label "y% of x is kept"; row `y = 100 − b`. Numbers: 100.
- L5: row `\dfrac{x \times y}{100} = 48`, then a second row `x × y = 4800` (motion beat on 4800). Numbers: 100, 48, 4800.

### sol1-limits, 2 lines
- L1: row `1 ≤ a, b ≤ 99` → row `1 ≤ x, y ≤ 99`. Numbers: 1, 99.
- L2: two mini price bars: a small first cut leaves a long bar (x) vs a big first cut; row `a ≤ b  →  x ≥ y`. No new numbers.

### sol1-pairs, 4 lines
A list "y × x = 4800" growing downward (left half), rows appear as said:
- L1: header "factor pairs of 4800, y going up". Numbers: 4800.
- L2: row `48 × 100` in red with tag "x = 100 > 99"; then row `50 × 96` green ✓. Numbers: 48, 100, 50, 96.
- L3: a grey compact row "51 … 59: no" (no strikes of true equations); then `60 × 80` ✓ and `64 × 75` ✓.
  Numbers: 51, 59, 60, 80, 64, 75.
- L4: grey row "65 … 69: no"; then row `70 × 70 = 4900` with tag "4900 > 4800, too much" (true equation, not struck).
  Numbers: 65, 69, 70, 4900, 4800.

### sol1-reveal, 3 lines
- L1: beside each green pair, an arrow to the discounts: `a = 100 − 96 = 4`, `b = 100 − 50 = 50` style compressed to
  pills "4% then 50%", "20% then 40%", "25% then 36%". Numbers: 4, 50, 20, 40, 25, 36.
- L2: lead-in, the three pills glow in turn (no number, no "3" badge).
- L3: big "3" in green + the **3** chip ✓ (strong beat, chime at line end). Numbers: 3.

### sol2 (chapter "Solution 2: build from primes"), 6 lines
- L1: `4800` with a factor tree starting. Numbers: 4800.
- L2: row `4800 = 2⁶ × 3 × 5²`. Numbers: 2, 6, 3, 5 (squared).
- L3: a number line 40 → 80 with a green window from 49 to 69; labels "bigger ≤ 99 → smaller ≥ 49" and "smaller < 70".
  Numbers: 49, 99, 70.
- L4: inside the window, tiles `50 = 2 × 25` and `60 = 4 × 3 × 5` pop up green. Numbers: 49, 69, 50, 2, 25, 60, 4, 3, 5.
- L5: tile `64 = 2⁶`; the other numbers 49–69 shown greyed as small ticks, with a note "needs 7 or more, or too many 3s"
  (54 = 2 × 27 is the only one with just 2, 3, 5, but needs three 3s; don't show it unless as that example). Numbers: 64, 2, 6, 7, 3.
- L6: "When to use it" pill: "big target, built from a few small primes". No numbers.

### traps (chapter "Common traps"), 7 lines
One red card per wrong choice, headed by its value; voiced card full opacity, others dimmed.
- L1–L2 (6): two pills "4% then 50%" and "50% then 4%" (the same pair in both orders) under a red "6" header.
  L2: the swapped pill is struck with the tag "first ≤ second". Numbers L1: 6, 4, 50. L2: none new.
- L3 (4): pill "0% then 52%", then the "0%" gets a red tag "not allowed" (no `100 × 48` row: unspoken).
  Numbers: 4, 0, 52.
- L4 (1): pill "20% then 40%" with a "round only" tag; others greyed. Numbers: 1, 20, 40.
- L5 (2): pairs `50 × 96`, `60 × 80` with the zero digits highlighted; tag "factor ending in 0". Numbers: 2, 50, 96.
  (60 × 80 may appear faint, it is part of the "ending in zero" list.)
- L6: `64 × 75` pops in green with a "hidden!" tag. Numbers: 64, 75.
- L7: row `20 + 40 = 60` with a red "≠ 52" tag (no strike: the sum is true). Numbers: 20, 40, 60, 52.

### variant (chapter "Your turn: sixty-four percent off"), 2 lines
Price tag "$100" with two stickers and "= 64% off" badge; text "Same rules: whole numbers 1 to 99, first ≤ second.
How many pairs?". Numbers: 64 (L1). L2: "How many?" pill.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Sixty-four percent off: the answer"), 6 lines
- L1: rows `100 − 64 = 36` and `x × y = 3600`. Numbers: 64, 36, 3600.
- L2: number line window 37 → 60, row `60 × 60 = 3600`. Numbers: 37, 60, 3600.
- L3: five green rows as said: `40 × 90`, `45 × 80`, `48 × 75`, `50 × 72`, `60 × 60`.
- L4: the `60 × 60` row gets pill "40% then 40%" and "a = b is OK (a ≤ b)". Numbers: 60, 40.
- L5: lead-in, the five rows glow in turn (no count badge).
- L6: big green "5" badge, chime at line end. Numbers: 5.
(Pairs as discounts, for reference only, not on screen: (10, 60), (20, 55), (25, 52), (28, 50), (40, 40).)

### recap (chapter "Recap"), 3 lines
- L1: card "Discounts multiply, they don't add. Track what's left." No numbers.
- L2: card "leftovers → a product → count the factor pairs that fit". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy shopping!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Sale on a Sale?"**. Figure: the $100 price tag with two stacked red stickers
"a% off" / "b% off" and a "52% off" badge. Never 3, no pairs, no choice row.

## Title + thumb options
1. Two Discounts in a Row, 52% Off: How Many? | AMC 8 Percent — "Sale on a Sale?" **(picked)**
2. Stacked Sales Take 52% Off: How Many Pairs? | AMC 8 Percent — "a% Then b%?"
3. 52% Off From Two Sales: Which Pairs Work? | AMC 8 Percent — "Multiply or Add?"
4. a% Off, Then b% Off = 52% Off? | AMC 8 Percent Problem — "Count the Pairs"
5. Two Discounts, 52% Off: How Many Pairs? | AMC 8 Percent Problem — "Sale on a Sale?" (63 chars, too long)
Picked 1 over 2: "discounts" is the word a parent searches ("AMC 8 discount problem", "two discounts in a row
percent"), and "in a row" says successive; "Multiply or Add?" (3) names the method, so it's out.

## meta.json
Written at `videos/2026-12-01-stacked-store-discounts/meta.json` (chapters: builder appends the tts.py chapter lines and
"Sound effects: Freesound (CC0)." to the description).
