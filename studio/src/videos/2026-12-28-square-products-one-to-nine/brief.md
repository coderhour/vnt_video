# Build brief: 2026-12-28-square-products-one-to-nine

Question `amc_practice_amc10_counting_template:c5-021` (level 4). Answer **C = 32** (index 2). Variant (1 to 14) answer **256**.
Parent: `2026-12-01-square-product-subsets` (1 to 20, non-empty, 4,095). Reuse its tiles, lights and scene code.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question visible, chime at the END of each
reveal line. The bank has no figure. App only (`"mp4": "pending"`): no full render.

Prompt (verbatim): "How many subsets of \(\{1,2,3,4,5,6,7,8,9\}\) have a product of their elements that is a perfect square? (The empty set has product \(1\) and counts.)"
Choices: A \(16\), B \(31\), C \(32\), D \(64\), E \(128\).

## What differs from the parent (leftovers to delete)
- 9 tiles and 4 lights, not 20 and 8. No 11, 13, 17, 19 in the main question, no 4,095 / 4,096, no "a million", no "dozens or thousands" cards.
- **The empty set COUNTS.** Nothing is subtracted, never strike it through, never write "non-empty". Dropping it is trap B.
- Worked example is 6 and 8, fixed by 3 (not 6 and 10). Solution 2 is a list (new), not the parent's fair-share grid.
- Letters: A forgot 1, B dropped the empty set, D seven let in, E five and seven let in.

## Figures
- **Tiles 1-9**: 3 x 3, tile 130, gap 24: x = 120 + 154c, y = 220 + 154r (box x 120-558, y 220-658). Number 60 px. States as parent: neutral;
  prime purple (2, 3, 5, 7); free green (1, 4, 6, 8, 9); picked = thick ring + lift; out = 35% opacity.
- **Four lights**: r 46, centres x = 960, 1160, 1360, 1560, y = 260, labels 2, 3, 5, 7 below at y ~ 350. Off grey, on yellow.
  Exactly one flip per prime factor spoken, never through a wrong state.
- Equation rows: right panel x 760-1880, y 420-820, one idea per row.
- **Variant tiles 1-14**: 5 columns, tile 110, gap 20: x = 100 + 130c, y = 190 + 130r (rows 1-5, 6-10, 11-14).

## Not on screen too early
- No 32, no tick or green on C before sol1-count L6. sol1-count L4 shows `2 × 2 × 2 × 2 × 2`, L5 the same row, no value and no `2^5 = 32`.
- The free / prime colours: not before sol1-primes L0 (primes) and sol1-free L1 (free). The intro and Thumb use neutral tiles.
- Variant: no 256 before variant-answer L2 (which starts with `2^8 = ?`). No colours on tiles 1-14 before variant-answer.

## Scenes
- **intro**: tiles from frame 0, 2 and 7 ringed; right: `2 × 7 = 14`, "perfect square? ✗", tile 7 pulses on "seven". Don't say why.
- **question**: L0 question card (whole prompt, with chips A-E). L1 underline the bracket about the empty set. L2 chips light as read. L3 name.
- **asked**: L0 rings on 4 and 9, then cleared to an empty box "∅: product 1". L1 `36 = 6 × 6`. L2 tiles 2, 3, 6; `2 × 3 × 6 = 36 = 6²` ✓. L3 only tile 1; `1 = 1 × 1` ✓.
- **try1**: countdown, question card and chips.
- **sol1-lights**: as parent. L0 "perfect square?". L1 `36 = 2 × 2 × 3 × 3`. L2 brackets "2: twice", "3: twice" → even ✓. L3 only lights 2 and 3: 2 on, off, 3 on, off. L4 card "perfect square ⇔ every light ends OFF".
- **sol1-primes**: L0 tiles 2, 3, 5, 7 turn purple as named, then the 4 lights slide in ("4 primes → 4 lights"). L1 thin arrow from each prime tile to its light. L2 tile 7 tapped: light 7 on, others still off; then tapped again, off. L3 label "fix-it buttons" on the purple tiles.
- **sol1-free**: L0 piles separate. L1 tiles 1, 4, 6, 8, 9 turn green as named, label "free pile". L2 6 and 8 ringed. L3 `6 = 2 × 3`, lights 2 and 3 on. L4 `8 = 2 × 2 × 2`, light 2: off, on, off. L5 light 3 still on; tile 3 pressed, light 3 off. L6 `6 × 8 × 3 = 144 = 12²` ✓, all lights off.
- **sol1-count**: L0 "on → press it, off → leave it". L1 lights 5 and 7 tagged "never flipped"; tiles 5 and 7 fade out. L2 tile 7 pulses with `7, 14, 21, …` as multiples, 14 and 21 greyed "not in 1-9". L3 "any pick from the free pile" ⇄ "exactly 1 square subset". L4 in/out toggles on the five green tiles, `2 × 2 × 2 × 2 × 2`. L5 all toggles out → `∅` ✓ "counts". L6 `2^5 = 32`, badge, chip C ✓, chime.
- **sol2**: L0 tiles 5 and 7 out. L1 tiles 1, 4, 9 move to a "free" box: `1`, `4 = 2 × 2`, `9 = 3 × 3` (lights end as they began). L2 `2 × 2 × 2 = 8 ways`. L3 tiles 2, 3, 6, 8 with factors `2`, `3`, `2 × 3`, `2 × 2 × 2`; a link joins 3 and 6. L4 column "3 and 6 out": `∅ → 1`, `2 × 8 = 16`. L5 column "3 and 6 in": light 2 on, "2 or 8, not both". L6 `3 × 6 × 2 = 36`, `3 × 6 × 8 = 144`. L7 the four groups ticked, `4 × 8 = 32`. No chime.
- **sol2-when**: two cards: "small set → list" and "big set → free pile".
- **traps**: L0 card B `32 − 1 = 31`, "∅ left out". L1 card A `2^4 = 16`, tile 1 crossed, free pile 4, 6, 8, 9. L2 `{2, 8}` and `{1, 2, 8}` both ✓, `16 × 2 = 32`. L3 card D `2^6 = 64`, free pile + 7. L4 card E `2^7 = 128`, free pile + 5 + 7. L5 lights 5 and 7 stuck on, both tiles fade out.
- **variant**: L0 neutral tiles 1-14. L1 the question "Subsets of {1, 2, …, 14} with a perfect-square product? (∅ counts)". **try2**: countdown, same text.
- **variant-answer**: L0 tiles 2, 3, 5, 7, 11, 13 purple, "6 buttons". L1 tiles 1, 4, 6, 8, 9, 10, 12, 14 green, "8 free". L2 `2^8 = ?` → `= 256` badge, chime.
- **recap**: L0 tiles and lights small. L1 "perfect square ⇔ every prime an even number of times". L2 "pick the free pile, let the primes fix the lights". L3 `<SignOff text="You have got this!" />`.

## Thumb
Chip "AMC 10 Practice", hook **"Multiply Your Picks"** ("Picks" red). Figure: the nine neutral tiles, 2, 3 and 6 ringed, tag "× = ?²". No lights, no pile colours, no choice value.
Title: "How Many Subsets of 1–9 Make a Square? | AMC 10 Counting" (no shared word).

## As built (deviations)
- sol1-primes: the arrows to lights 2 and 3 arrive from above, those to 5 and 7 from below (none runs behind another light); "4 primes → 4 lights" and "tap 7" labels sit at y 650 below them.
- sol2: the "free" box (L1-L2) shrinks to a chip "free: 8 ways" from L3; tiles 1, 4, 9 turn green instead of moving; L3 factors are a 2x2 grid of `tile k: …`; the 3-6 link is a short violet bar between tiles 3 and 6.
- Reworded line: sol1-count L1 now "No number in that pile flips the five light or the seven light, so five and seven always stay out." (TTS heard "free" as "three").
