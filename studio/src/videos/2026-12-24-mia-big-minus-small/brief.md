# Build brief: 2026-12-24-mia-big-minus-small
Question `amc_practice_amc8_number_theory_template:c1-728` (AMC 8, Level 4). Answer **7 (choice B, index 1)**. Variant answer **5**.
Nearest video: `2026-11-29-distinct-digits-by-3` (same Mia, same digit cards 1–9, different problem: reuse the card look only). Also near: `2026-12-24-largest-plus-smallest` (sum instead of difference).

Contract: `narration.json` + `verify.py`. Line numbers are 1-based per scene. Shown = said: each new number appears with its line and stays on screen >= 2 s.
try1 / try2: standard pause card, `<Countdown seconds={5}>`, question (try1: with choices) still visible. Never write "mod" on screen.
Colours: primary #0cc281, secondary #7b61ff, traps #ef4343, correct #21c45d. KaTeX rows >= 56 px, one idea per row, never `\tfrac`.
No labelled lengths or areas in this video (digit tiles and rows only), so nothing needs off-scale drawing.

Prompt (verbatim): "Mia picks three different digits from \(1\) to \(9\). She makes the largest and the smallest three-digit numbers with them and subtracts. How many different answers are possible?"
Choices A–E: 6, 7, 8, 9, 10

## Figure
None in the bank. Running visual: digit cards 1–9 in a row; the chosen three rise. "Gap" = an arc from small to big.

## Scenes
- intro: three "?" cards sort to a tall number, then a short one, with a minus sign. question: prompt card with choices on L1; L4 pulses each choice.
- asked: L1 cards 2, 5, 7 → 752. L2 257, `752 - 257 = 495`. L3 pill "count DIFFERENT answers".
- sol1-place: L1 the 5 card swaps for 3. L2 `732 - 237 = 495`, both 495s glow. L3 cards named big / middle / small. L4 big: `100 - 1 = 99`. L5 small: `1 - 100 = -99` as "99 less"; middle: `10 - 10`, fades. L6 `99 \times (\text{big} - \text{small})`.
- sol1-gaps: card row 1–9 with the arc. L1 arc 1–9, `9 - 1 = 8`. L2 arc over neighbours 4–5, no card between ✗. L3 arc 1–3, gap 2. L4 small stays at 1, arc end slides 3 → 9. L5 gap chips 2 3 4 5 6 7 8. L6 "7 answers", choice B ✓.
- sol2: column subtraction big/middle/small over small/middle/big. L2 ones: borrow. L3 tens: 9. L4 hundreds: gap − 1. L5 gap 2 → 198, gap 8 → 792. L6 hundreds digit strip 1–7 (full list 198, 297, 396, 495, 594, 693, 792 may show).
- traps: L1 C card: arc over neighbours, no room. L2 A card `8 - 2 = 6` beside seven gap chips. L3 D card: gaps 0 and 1 in red. L4 E card: gaps 0–9 with 0, 1, 9 in red; `9 - 1 = 8`.
- variant card: cards 1–7. variant-answer: L1 `99 \times \text{gap}`. L2 `7 - 1 = 6`, smallest 2. L3 chips 2 3 4 5 6. L4 "5 answers".
- recap: middle card drops out, the arc stays. SignOff text "Until next time!".

## Not before
the arc / the word "gap" before sol1-place L6; gap chips before sol1-gaps L5; 7 as the count before sol1-gaps L6 (card 7 and the choice row are fine); 5 as the count before variant-answer L4.

## Traps
A 6: 8 − 2 without counting both ends. C 8: gap 1 allowed (bank note). D 9: gaps 0 and 1 let in. E 10: every gap 0 to 9.

## Thumb
Hook "Pick Three Cards". Three digit cards "? ? ?" sorted down, minus the same sorted up. No arc, no 99, no count.

## As built (Composition.tsx)
Scene ids: intro, question (the prompt card; the brief's "asked" = `asked`, which also shows the question card, choices and 2-5-7 example), try1, sol1-place, sol1-gaps, sol2, traps, variant, try2, variant-answer, recap.
Differences: sol1-place keeps the 5→3 swap and the two 495 boxes until L4, then the big / small / middle rows and `99 × gap`, then `gap = big − small` (the word "gap" first on L6). sol1-gaps keeps `9 − 1 = 8` and `3 − 1 = 2` on screen (left / right) until L5 so each result stays ≥ 2 s; 7 answers chip + choice B ✓ on L6. sol2 shows `10 − gap` / `9` / `gap − 1` under the columns, then the seven results 198…792. traps = four cards (C, A, D, E) in a 2×2 grid. Thumb: "Pick Three Cards", six "?" cards, minus sign, faint row 1–9.
