# Build brief: 2026-12-14-primes-product-11-sum

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-972` (difficulty 5). Answer **26**
(choice C, index 2). Variant (product = 23 times the sum, no choices) answer **39**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `"captions"` overrides for the "x minus 1" / "1 times 12" lines (so a
caption never mixes the word "one" with digits). Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (topic only): `2026-11-19-digit-product-equals-sum`** (digits whose product equals their sum). Different
problem and method, but keep visuals different: no digit tiles / slot strips here; this video uses prime cards and
equation rows. Space the two apart when publishing. (Related formula video `2026-11-12-simons-factoring-trick` teaches
the "add one, factor" move in general; this problem is not one of its examples.)

**No figure.** The bank has no SVG. Number theory: prime cards, equation rows, a small x/y table. Nothing drawn to scale,
so no off-scale concern.

Bank prompt (verbatim on the question card): "Three different prime numbers have a product equal to \(11\) times their
sum. What is the largest possible sum of the three primes?"
Choices (in this order): A 21, B 24, C 26, D 30, E 33.

Hook pattern: **trap-first**, assigned. The bank's trap is 21 (choice A, the 3, 7, 11 set), which is NOT adjacent to
the answer 26 (24 sits between), so trap-first is allowed. Wording: "Delia's three primes really work, and they add to
twenty-one. Is she done?" It names no method and makes no size claim beyond "maybe not 21".

## Global rules (most important)
- **Pre-pause leak:** before sol1-eleven, never show Delia's actual primes (3, 7, 11), 231, 13, 2, "11 is one of
  them", "x − 1", "12" or any factor pair. Delia's set in the intro = three FACE-DOWN cards with a green ✓ and a
  speech bubble "21". The only numbers before the pause: 3 (three primes), 21, 11, and the five choices.
- Never show 26, a ✓ on the 26 chip, or "2, 11, 13" as a set before sol1-list L8. The 13 first appears in sol1-list L2.
  The 26 first appears on sol1-list L9 (reveal), green ✓ on choice C then.
- Never show the variant's answer 39, its pairs or "3, 13, 23" before variant-answer. variant / try2 cards show the
  variant question only (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Use `\dfrac` if any fraction,
  never `\tfrac`. No chained equations (`2y = y + 13 = …`): one `=` per claim, separate rows.
- Variables x, y italic in the brand secondary `#7b61ff`; the fixed prime 11 (and 23 in the variant) in primary
  `#0cc281` on a "prime card" (rounded card, 120×150 px, big number).
- Answer reveals (sol1-list L9, variant-answer L8): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct set uses success `#21c45d`.

## TTS notes
- "two y", "three y", "four y" may be heard as "why": if `--check` flags it, reword to "two times y" and list the change.
- Never start a line with a bare letter; the lines already avoid it.
- Choice row line (question L4) must keep every "Choice X:" label.

## Shared visual: the prime cards
Three cards in a row with "×" between them and, to the right, `= 11 × (sum)`. In solution scenes: card 1 = `11`
(green), cards 2 and 3 = `x` and `y` (purple), filled with numbers as they are found. Reuse it small (scale ~0.6) at
the top of each solution scene, y ≈ 120.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: three face-down prime cards center stage with a "Delia" name tag and a speech bubble. On "really work" a green
✓ pops over the cards; on "twenty-one" the bubble shows **21**. On "Is she done?" a big "?" wiggles next to the bubble.
Numbers: 3 (as the three cards), 21. Do NOT flip the cards.

### question, 4 lines
The prompt card appears at question start (by ~5 s) under the small intro cards; the five choice chips (A 21 … E 33)
are on screen from L1 too, so the full card AND choice row are up by ~8 s.
- L1 ("Hi, I'm Vantee."): card + chips in.
- L2: highlight "different prime numbers" and "product equal to 11 times their sum".
- L3: highlight "largest possible sum".
- L4: each chip pulses as it's read: 21, 24, 26, 30, 33. Delia's "21" bubble sits faintly beside chip A.

### asked, 2 lines
Right panel "What we know".
- L1: row `p × q × r = 11 × (p + q + r)` with p, q, r in purple. Numbers: 3 (the three primes, as "3 primes" label), 11.
- L2: row "all different" and row "find the LARGEST sum" (bold, the one ALL-CAPS word). No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-eleven (chapter "Solution 1: try each small prime"), 5 lines
- L1: row `product = 11 × (whole number)`, then `11` divides it (arrow from 11 into the product). Numbers: 11.
- L2: a small "building blocks" picture: a product of three prime cards; a magnifier finds the factor 11 must be one of
  the cards; card 1 flips to **11** (green). The aha beat of this scene. Numbers: 11.
- L3: cards 2 and 3 show `x` and `y`, a small note `x < y`, and `x ≠ 11, y ≠ 11`. Numbers: 2 (as "the other 2"), 11.
- L4: row `11 · x · y = 11 · (x + y + 11)`. Numbers: 11.
- L5: both 11s in front strike out together (cancel, both sides, so the row stays true), giving the row
  `x · y = x + y + 11` boxed. Numbers: 11.

### sol1-list, 10 lines
Left: the boxed rule `xy = x + y + 11` (small, top). Center: a table with columns **x**, **equation**, **y**, **prime?**.
One row per line, step by step:
- L1: empty table with headers. No numbers.
- L2: row x = 2: `2y = y + 13` → `y = 13` → ✓. Numbers: 2, 13.
- L3: row x = 3: `3y = y + 14`, then `2y = 14`, then `y = 7` → ✓. Numbers: 3, 14, 2, 7.
- L4: row x = 5: `5y = y + 16`, then `4y = 16`, then `y = 4` → red ✗ "not prime". Numbers: 5, 16, 4.
- L5: row x = 7: just `y = 3` in the y column (no equation; the line says none), tag "3 and 7 again" with a curved
  arrow back to the x = 3 row. Numbers: 7, 3.
- L6: the y column glows and a down arrow runs along it: 13 → 7 → 4 → 3 (y shrinking as x grows), and a note
  "bigger x → y < x: already checked". No new numbers.
- L7: the two ✓ rows become set chips: `{3, 7, 11}` with `3 + 7 + 11 = 21` and a "Delia's set" tag (her face-down
  cards flip to 3, 7, 11 here). Numbers: 3, 7, 11, 21.
- L8: second set chip `{2, 11, 13}` slides in BELOW it with `2 + 11 + 13 = ?` (just "?"). Numbers: 2, 11, 13.
- L9: the "?" becomes **26** (strong motion beat), choice C chip turns green with ✓. Chime at line end. Numbers: 26.
- L10: two check rows: `2 × 11 × 13 = 286` and `11 × 26 = 286` with a green ✓. Numbers: 2, 11, 13, 286, 26.

### sol2 (chapter "Solution 2: factor it"), 5 lines
Equation rows on the center/left; right side a factor-pair panel.
- L1: from `xy = x + y + 11` the x and y terms travel left: `xy − x − y = 11`. Numbers: 11.
- L2: `+ 1` drops in on both sides: `xy − x − y + 1 = 12`, then a second row `(x − 1)(y − 1) = 12` (aha beat).
  Numbers: 1, 12.
- L3: panel lists factor pairs one per spoken pair: `1 × 12`, `2 × 6`, `3 × 4`. Numbers: 1, 12, 2, 6, 3, 4.
- L4: beside each pair, `+1` arrows give `2, 13` ✓, `3, 7` ✓, `4, 5` ✗ (red, "4 isn't prime", strike only that pair).
  Keep both surviving pairs lit green and the 26 chip still green at the end of the scene. Numbers: 2, 13, 3, 7, 4, 5.
- L5: "When to use it" pill: "a product and a sum in one equation → add 1, then factor". Numbers: 1 (on the pill only
  if you show "add 1"; otherwise none).

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its choice letter and value; the voiced card full opacity, others dimmed.
- L1–L2 (A 21): set chip `{3, 7, 11}` with `= 21` and a small "works ✓, not largest" tag. L2: a row of test primes
  `2  3  5  7` with the 2 faded/skipped and an arrow starting at 3, then 2 pops back in green ("only even prime").
  Numbers L1: 21, 3, 7, 11. L2: 3, 2.
- L3–L4 (B 24): row `1 + 12 + 11 = 24` (it's a true sum; label "trap" in red, no strike). L4: under 1 and 12 the labels
  `x − 1` and `y − 1`, then `+1` arrows turn them into 2 and 13. Numbers L3: 24, 1, 12, 11. L4: 1, 12.
- L5–L6 (D 30, E 33): both chips red with a "too big" bar above the 26 line (a bar chart of sums 21, 26 in green,
  30 and 33 red ghosts). L6: the factor-pair panel `1 × 12, 2 × 6, 3 × 4` returns with a "complete list" bracket.
  Numbers L5: 30, 33. L6: 12, 2.

### variant (chapter "Your turn: twenty-three"), 2 lines
Variant card: three prime cards face-down + `= 23 × (sum)`. L1: show the card text; L2: "Largest sum?". Numbers: 3, 23.
No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Twenty-three: the answer"), 8 lines
- L1: card 1 flips to **23**. Numbers: 23.
- L2: row `xy = x + y + 23`. Numbers: 23.
- L3: row `(x − 1)(y − 1) = 24`. Numbers: 1, 24.
- L4: pairs `1 × 24`, `2 × 12`, `3 × 8`, `4 × 6`. Numbers: 1, 24, 2, 12, 3, 8, 4, 6.
- L5: `+1`: `2, 25` · `3, 13` · `4, 9` · `5, 7`. Numbers: 2, 25, 3, 13, 4, 9, 5, 7.
- L6: 25, 4, 9 struck red (so `2, 25` and `4, 9` are out; note: this time the pair with 2 fails); `3, 13` and
  `5, 7` stay green. Numbers: 25, 4, 9, 3, 13, 5, 7.
- L7: two sum rows `3 + 13 + 23` and `5 + 7 + 23`, totals NOT shown, a ">" between them. Numbers: 3, 13, 23, 5, 7.
- L8: the first row completes `= 39` big, green (strong beat), chime at end. Numbers: 39. (The 35 total is never shown.)

### recap (chapter "Recap"), 3 lines
- L1: summary card: "The prime in the rule is one of the three" → "add 1, factor" → "list every factor pair". Numbers: 3, 1.
- L2: row "Don't stop at the first set: find the LARGEST". Delia's "21" bubble with a small arrow up to 26. Numbers: 21, 26
  (both already revealed).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Next time you hunt for primes, start with the little 2. Catch you at the next one!" />`

## Thumb (SKILL §7)
`ThumbFrame`: three face-down prime cards with `× × = 11 × ( + + )` under them, Delia's bubble "21?" crossed by a red
question mark (not an ✗ on 21 alone). Hook text: **"Don't Stop at 21!"**. Marker "AMC 8 Practice". No 26 anywhere.

## Title + thumb-hook candidates
1. "Product = 11 × Sum: Which 3 Primes? | AMC 8 Number Theory" + "Don't Stop at 21!"  ← picked
2. "3 Primes Add to 21. Is That the Max? | AMC 8 Number Theory" + "Biggest Sum?"
3. "Three Primes, Product 11 Times the Sum | AMC 8 Number Theory" + "Stop at 21?"
4. "Primes Whose Product Is 11× Their Sum | AMC 8 Number Theory" + "Find the Biggest!"
5. "3 Primes, Product = 11 × Sum: Biggest? | AMC 8 Number Theory" + "Delia Says 21"
Pick 1 over 2: it states the puzzle's actual rule in search words ("product", "sum", "primes") and leaves the 21 trap to
the thumbnail, so title and thumb say different things. Query test: "AMC 8 prime numbers product sum", "three primes
product 11 times sum": key words in title + description line 1.
