# Review: 2026-12-01-up-down-one-dollar

Verdict: **FIXES 2 MUST + 5 NICE**. The math is correct.

## Math (checked)
I solved it blind before reading the solution: S·(1 − p²/10000) = S − 1 gives S·p² = 10000. S ≤ 100 forces p ≥ 10, and S whole forces p | 100,
so p ∈ {10, 20, 25, 50} → **4 (B)**. Each one checks: $100→110→99, $25→30→24, $16→20→15, $4→6→3. Variant S ≤ 400: p ∈ {5, 10, 20, 25, 50} → **5**.
`verify.py` passes. Every trap story is true as spoken (A drops 25; C p = 100 sends $1→$2→$0; D gives the 8 divisors < 100, and p = 1 → $10,000; E gives all 9).
Nothing is drawn to scale, so there is no off-scale issue.

## Leaks, sync and packaging (checked, OK)
- Intro 7.1 s. The question card and choice row are up at 7.1 s. Total length 5:48. All chapters are ≥ 10 s and match the description's timestamps.
- Nothing before the pause shows a formula, a divisor, 10/20/25/50 or the count. The "4" badge and the ✓ on B land on "Four… choice B". The variant's 5 badge lands after "Five!".
- Sync: every visual is keyed to word timings. The last chip of a list missing in a 90 % still is only the last word starting after that frame (checked against words.json); it is not a bug.
- Title (56 chars) leads with the hook, ends "| AMC 8 Percent Problem" and gives no answer. The description follows §7, including "(Level 5 of 5)". `pinned_comment` is present. The hook (real-world setup, "Elif") is unique in hooks.txt and leaks nothing.
- Sibling check: raise-then-sale (also 4 / variant 5) and stacked-store-discounts have different hooks (trap-first / guess-first), different titles and different thumbs (price tags / stacked stickers). None of their scenes is copied here. The one shared line is in NICE 5.

## Fixes

1. **MUST: variant-answer L1, overlap.** The tall `\left(\dfrac{100}{p}\right)^2` row (Eq y=200, size 60) reaches down to about y≈400. Its closing parenthesis cuts through
   "root divides 100" (Label y=380). Move the labels and the next row down: "root divides 100" to y=420, "root 1 is out" to y=490,
   and the `S ≤ 400 ⇒ √S ≤ 20` EqSplit to y=590. Everything still sits above 860.

2. **MUST: thumb hook repeats a title key word.** The title "Up p%, Down p%, Exactly **$1** Less?" and the thumb "Where'd **$1** Go?" share "$1".
   Change the `Thumb` lines to `["Where'd", <span style={{color: RED}}>It Go?</span>]`. The red "−$1" sticker on the receipt still carries the dollar.
   Keep the hooks.txt row in step (thumb column → "Where'd It Go?").

3. **NICE: sol1-solve L4, kid jump.** "p squared divides that exactly when p divides one hundred" is true but not obvious to an AMC 8 kid, and no reason is given.
   Add a small grey Label under the `\iff p | 100` row (x=1000, y=540, 48 px, color muted): "why? see Solution 2". It adds no new number. Solution 2's "100 over p must be whole" is the reason.

4. **NICE: sol1-trip L3, "is the same" claim without working.** Show the expansion in the right-hand row:
   `(1+x)(1-x)=1-x+x-x^2=1-x^2` (still one true chain and short enough to end before x≈1880 at size 58). Alternatively, keep the row and add a grey `1 - x + x - x^2` under it at y=320,
   moving "x is any number" to y=380.

5. **NICE: variant L1 wording is shared with stacked-store-discounts.** Both say "Your turn! Same store, same rule(s)…". Reword ours to
   "Your turn! Elif's shop again: up p percent, down p percent, one dollar lost." The caption becomes "Your turn! Elif's shop again: up p%, down p%, $1 lost."
   Then change the first VarRows label to "Elif's shop again: up p%, then down p%" and re-key `wf(s, 0, 'same store')` to `'shop again'`.
   (A TTS re-roll is needed for this line only.)

6. **NICE: traps L2–L3, Choice C strike sits too high.** The red Strike (x=20, y=116) crosses the top of "100" and the "=", so it reads as "p — 100".
   Move it to y=128 (the centre of the `p = 100` row) and make it w=230.

7. **NICE: traps L4–L5, Choice D card is cramped.** The "> $100" chip (y=226) touches the card's bottom border (h=315). Set the D and E cards to h=335
   (the bottom stays at 820, above 860).

## Fixed
1. done: variant-answer labels moved to y=420/490, EqSplit to y=590.
2. done: Thumb now "Where'd / It Go?"; hooks.txt row updated.
3. done: grey "why? see Solution 2" label under the `\iff p | 100` row.
4. done: grey `=1-x+x-x^2` row at y=310, "x is any number" to y=385, (p/100)^2 row to y=440, loss card to y=630 (h=195) to make room.
5. done: variant L1 reworded ("Elif's shop again..."), VarRows label and cues re-keyed ('shop again', 'one dollar'); TTS re-checked, words.json regenerated; meta.json chapters re-copied (4:59, 5:26).
6. done: Choice C strike at y=128, w=230.
7. done: D and E cards h=335.
