# Builder brief: 2026-12-25-seven-choose-two-apart

Question `amc_practice_amc10_counting_template:c1-582` (AMC 10, level 4, no bank figure).
Prompt: What is the value of \(\binom{7}{0}\binom{7}{2} + \binom{7}{1}\binom{7}{3} + \binom{7}{2}\binom{7}{4} + \binom{7}{3}\binom{7}{5} + \binom{7}{4}\binom{7}{6} + \binom{7}{5}\binom{7}{7}\)?
Choices A 1001, B 2002, C 3003, D 3432, E 4004. **Answer B = 2002.** Variant (row 6, two apart) = **495**.
Core trick: flip one row to its mirror so the bottoms add to 5, then the sum is 14 choose 5 (Vandermonde).
Hook pattern: **trap-first**, as assigned (3432 = 14 choose 7). Sign-off: `<SignOff text="Now go try the variant again without me!">`.
Chip "AMC 10-style". App-first: `mp4: pending`, no mp4 render. `narration.json` and `verify.py` are the contract: re-run `verify.py`
after any reword (a reworded line with a `captions` override needs its key updated too).
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter list from tts.py.

## Figures (px on 1920×1080, y down; stage above y = 860)
**SUM**: the full sum in KaTeX on two rows of three terms, digits ≥ 48 px (use `\dbinom`), rows starting with "+" on row 2.
First bottom number green, second purple, everywhere in the video. All six terms are always written out (no "…").

**ROW7**: eight cells, 150×110, centers x = 330 + 180·i (i = 0…7), y = 330. Value large inside; label \(\binom{7}{i}\) above each cell.
Values 1 7 21 35 35 21 7 1. A dashed mirror line at x = 960, between i = 3 and i = 4.
A product bracket joins cells i and i + 2 under the row (y ≈ 400–450); only ONE bracket at a time, it slides right.

**KIDS**: two rows of seven round shirts (r = 42), greens on y = 300, purples on y = 440, centers x = 180 + 115·i (i = 0…6, so x = 180…870).
Picked = solid with a white tick, not picked = faint outline. Label each row "7 green", "7 purple". The right half (x ≥ 980) holds the equations.
Picks (0-indexed): term 2 greens {2}, purples {1, 4, 5}; after the flip purples {0, 2, 3, 6}.
Term 3 greens {2, 5}, purples {0, 1, 4, 5}; after the flip purples {2, 3, 6}. A flip = picked and unpicked purples trade places, all at once.

## Never show early
- 2002 (as a result), or a mark on choice B, before `sol1-add` L2 (after the short pause). The unmarked choice row may show it from `question`.
- 1001 as a sum before `sol1-add` L1. Row 7 values only as each is spoken in `sol1-row`.
- "= 5", "14 choose 5" and any flipped bottom number not before `sol2-flip` / `sol2-count` L3.
- In `intro` D's 3432 may be shown and struck, but not its reason: "14 choose 7" waits for `traps` (the title already says it; the voice does not).
- Variant: 4, \(\binom{12}{4}\), 495 only in `variant-sol`, each on its line. Pause cards: sum and choices only.

## Scenes (L1 = first line)
**intro**: SUM on screen from frame 0. L1 big "3432?". L2 it is struck in red; beside it "one more step first".

**question**: SUM in a card with "What is the value of …?" from L1, choice row A–E below. L2 term 1 marked, L3 term 2 marked, then a quick sweep over
terms 3–5. L4 term 6 marked, then the whole sum.

**asked**: L1 small name moment, no wordmark. L2 \(\binom{7}{2}\) big, "pick 2 out of 7" with seven dots, two filled (do not show 21).
L3 under each term a small "+2" from the green to the purple bottom number. L4 terms get number tags 1–6.

**try1**: `<Countdown seconds={5}>`, SUM and choices visible.

**sol1-row**: L1 ROW7 with labels, empty cells. L2 cells 0 and 1 fill: 1, 7. L3 "(7 × 6) ÷ 2 = 21", cell 2 fills; note "A then B = B then A".
L4 "(7 × 6 × 5) ÷ 6 = 35", cell 3 fills; note "3 things: 3 × 2 × 1 = 6 orders". L5 the mirror line draws, values 35 21 7 1 copy across; show \(\binom{7}{4} = \binom{7}{3}\),
with seven dots split "4 to take | 3 to leave".

**sol1-mult**: L1 bracket on cells 0 and 2, "2 apart". L2 "1 × 21 = 21". L3 bracket slides to 1 and 3, "7 × 35 = 245". L4 cells 2 and 4, "21 × 35 = 735".
L5 bracket steps through 3–5, 4–6, 5–7 and writes "35 × 21 = 735", "35 × 7 = 245", "21 × 1 = 21". Products in two columns of three.

**sol1-add**: L1 left column "21 + 245 + 735 = 1001". L2 right column "= 1001" (same three), then "2 × 1001 = 2002", `Answer` badge "B · 2002", chime at line end (strong beat).

**sol2-story**: park "Solution 1: 2002" small in a corner. L1 KIDS, nobody picked. L2 term 2 at right; the 7s link to the two shirt rows.
L3 term 2 picks light up, "1 + 3 = 4 kids". L4 term 3 picks, "2 + 4 = 6 kids". L5 table at right "term 1: 2 kids, term 2: 4, term 3: 6, …" with "different sizes".

**sol2-flip**: L1 the purple row gets a "flip" tag. L2 term 2 picks back; the 3 purples and the 4 left out are outlined, \(\binom{7}{3} = \binom{7}{4}\) (both 35).
L3 the flip happens; \(\binom{7}{1}\binom{7}{4}\), "1 + 4 = 5 kids". L4 term 3: \(\binom{7}{4} = \binom{7}{3}\), flip, \(\binom{7}{2}\binom{7}{3}\), "2 + 3 = 5 kids".
L5 KIDS fade; all six flipped terms in a list: 0 + 5, 1 + 4, 2 + 3, 3 + 2, 4 + 1, 5 + 0, each "= 5".
The flip changes WHICH kids are shown but not HOW MANY ways there are: caption the equal sign "same number of ways".

**sol2-count**: L1 the list stays, the green counts 0–5 light in turn. L2 KIDS merged into one box "14 kids", one sample group of five (greens {2, 5}, purples {0, 3, 6})
flies to the "2 + 3" row. L3 "sum = \binom{14}{5}" (aha beat). L4 \(\dfrac{14·13·12·11·10}{120}\), side note "5 × 4 × 3 × 2 × 1 = 120 orders".
L5 "12 × 10 = 120", strike 12, 10 and 120 together. L6 "14 × 13 × 11 = 2002", tick next to the parked Solution 1 total, chime at line end.
L7 two small cards: "short row: multiply" / "long row: one big pick".

**traps**: one card per choice, red.
- L1 D: \(\binom{14}{7} = 3432\). L2 same card: ROW7 with each cell joined to itself, "1² + 7² + 21² + 35² + 35² + 21² + 7² + 1² = 3432"; beside it "ours: 2 apart".
- L3 C: \(\binom{14}{6} = 3003\), "6 kids ✕, 5 kids ✓".
- L4 A: "21 + 245 + 735 = 1001", the other three terms greyed "not added yet".
- L5 E: "2 × 2002 = 4004", second "× 2" struck.
The bank gives C and D as "bottom 6 / bottom 7 instead of 5" and A as halving; E has no bank note, so keep its "what you'd get if".

**variant**: L1 card with the full question: "What is the value of \(\binom60\binom62 + \binom61\binom63 + \binom62\binom64 + \binom63\binom65 + \binom64\binom66\)?" (five terms, all written out), "+2" tags. L2 first, then last term marked.
**try2**: `<Countdown seconds={5}>`, the same card.
**variant-sol**: L1 \(\binom62 = \binom64\), "0 + 4 = 4". L2 \(\binom63 = \binom63\), "1 + 3 = 4"; then 2 + 2, 3 + 1, 4 + 0 appear quietly. L3 \(\binom{12}{4}\).
L4 \(\dfrac{12·11·10·9}{24}\), side note "4 × 3 × 2 × 1 = 24 orders". L5 "= 11 × 5 × 9 = 495" with "12 × 10 ÷ 24 = 5" as the in-between row; chime at line end.
Optional small check row: "15 + 120 + 225 + 120 + 15 = 495".

**recap**: L1 the six original terms, "+2" tags, purple side flips. L2 "bottoms add to 5", "0 + 5, 1 + 4, 2 + 3, 3 + 2, 4 + 1, 5 + 0: every split", then \(\binom{14}{5} = 2002\). L3 SignOff.

## Thumb (`ThumbFrame`, 1280×720)
Chip "AMC 10 Practice". Hook, two lines at 96 px: "3432?" in red, "Nope!". Figure on the right: the first two terms, huge, \(\binom70\binom72 + \binom71\binom73\) stacked on two
lines and ending in "+ …", green and purple bottoms. No row values, no choices, no answer.

## Title + thumb pairs considered
1. "Why This Sum Isn't 14 Choose 7 | AMC 10 Counting" + "3432? Nope!" (chosen: names the exact trap, and the thumb gives its value without sharing a word)
2. "Six Products, One Big Pick | AMC 10 Counting" + "3432? Nope!" (runner-up: hints at the method, but nothing to disagree with)
3. "Think This Sum Is 3432? | AMC 10 Counting" + "One Step Missing" (the number means little before you see the sum)
4. "Row 7 of Pascal's Triangle, Two Apart | AMC 10 Counting" + "Add Them All?" (no trap)
5. "Flip One Side, Then Add | AMC 10 Combinations" + "14 Choose What?" (gives away the key step)
