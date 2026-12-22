# Builder brief: 2026-12-21-phi-of-n-is-twelve

Question `amc_practice_amc10_number_theory_template:c2-017` (AMC 10, level 5). Answer **6 (choice C)**: n = 13, 21, 26, 28, 36, 42.
Variant φ(n) = 8 → **5** (15, 16, 20, 24, 30).
Contract: `narration.json` (59 lines) + `verify.py` (runs, asserts). App-first: `"mp4": "pending"`, do NOT render video.mp4.
Hook pattern: real-world setup (clock hops). Sign-off "See you at the next one!" (`SignOff text="See you at the next one!"`).
Title "φ(n) = 12: How Many n Work? | AMC 10 Number Theory" (50 chars). Thumb hook: **"Only 13?"**.
Runner-up "Euler's Phi Equals 12: Find Every n" lost: longer, and the bare φ(n) = 12 is what a kid types.

Line numbers are 0-based within each scene (`at(scene, i)`).

## Global rules
- Never show the count **6** as an answer, or highlight choice C, before `sol1-combos` line 7. Solutions appear one at a time
  as they are found (13 at `sol1-prime` L1, 21 at `sol1-glue` L5, then 26, 21/28/36, 42 in `sol1-combos`); keep a growing
  "found" tray (top-right) with chips, NO running count number until `sol1-combos` L7 (then "6" appears).
- Never show **5** (variant answer) or the variant list before `variant-sol` L1; the count "5" only on L2.
- Write φ in KaTeX (`\varphi(n)`). Spoken "phi". Builder: if TTS/transcriber mishears "phi" (fee/fie/five!), that is a
  real risk because "five" is also a choice; reword only per SKILL rules, e.g. "phi" → keep but check carefully.
- Colours: green `#21c45d` safe numbers / found answers, red `#ef4343` crossed-out (shared factor) numbers and traps,
  purple `#7b61ff` second family / brick two. Math ≥ 48 px. Stage above y ≈ 860.
- "Brick" = a prime power. Draw bricks as rounded tiles: big number on top (the brick), small "φ = k" underneath.
  Same-prime bricks share a colour family (2, 4, 8, 16 one hue; 3, 9 another; 5; 7; 13) so "one brick per prime" is visible.

## Scenes
**intro** (figure from frame 0): a clock face (radius ~300 px, centre ~(960, 430)), 12 hour dots labelled 1–12, start at 12.
L0: hop 5: draw arrows 12→5→10→3→8→1→6→11→4→9→2→7→12 (the {12/5} star), each visited dot turns green; counter "12 of 12 hours".
L1: second clock (or reset) hop 4: 12→4→8→12, only those 3 dots light (red/amber); "3 of 12 hours". Do not show the answer.

**question**: L0: chips "gcd(5, 12) = 1" ✓ vs "4 and 12 share 4" ✗ (beside the two clocks, shrinking left).
L1–L4: full question card: definition of φ(n) and "For how many positive integers n is φ(n) = 12?"; choices row
A 4 · B 5 · C 6 · D 7 · E 8 (neutral), L4 lights them in turn. Question card fully up by ~8–10 s.

**name**: shared "Hi, I'm Vantee." beat, card stays.

**asked**: L0: number strip 1…12; 1, 5, 7, 11 green, others red-struck (2,3,4,6,8,9,10,12 share 2 or 3 with 12).
L1: `\varphi(12) = 4`, small clock with hops 1, 5, 7, 11 tagged "good hops". L2: goal chip "find EVERY n with φ(n) = 12".

**try1** (pause, `<Countdown seconds={5}>`): question card visible.

**sol1-prime** (chapter "Solution 1: prime bricks"): L0: strip 1…13, 1–12 all green, 13 grey (itself). L1: `\varphi(13) = 12`,
13 flies into the "found" tray. L2: `\varphi(p) = p - 1`.

**sol1-power**: L0: strip 1…9, red strike on 3, 6, 9. L1: `\varphi(9) = 9 - 3 = 6`. L2: strip 1…8, strike 2, 4, 6, 8; `\varphi(8) = 8 - 4 = 4`.
(Optional small rule under it, silent: `\varphi(p^k) = p^k - p^{k-1}`.)

**sol1-glue**: L0: `21 = 3 \times 7`, "no common factor". L1: 3-row × 7-column grid, row header "÷3 remainder 0, 1, 2" (top→bottom),
column header "÷7 remainder 0…6" (left→right). Numbers 1–21 drop in, in order, into cell (x mod 3, x mod 7):
row 0: 21 15 9 3 18 12 6 · row 1: 7 1 16 10 4 19 13 · row 2: 14 8 2 17 11 5 20.
L2–L3: two numbers trying to share a cell bounce out; note "same cell ⇒ differ by a multiple of 21; but 1–21 are < 21 apart".
L4: row 0 and column 0 shade red (remainder zero); the remaining 2 × 6 block glows green; `2 \times 6`.
L5: `\varphi(21) = \varphi(3)\times\varphi(7) = 2 \times 6 = 12`; 21 joins the tray. Rule chip "φ multiplies across parts with no common factor".

**sol1-bricks**: L0: `n = ` row of brick tiles, `\varphi(n) = ` product of the φ's under them. L1: the qualifying brick shelf, all 8:
2 (φ1), 4 (φ2), 8 (φ4) | 3 (φ2), 9 (φ6) | 5 (φ4) | 7 (φ6) | 13 (φ12). L2: rejected tiles 11 (φ10) and 16 (φ8), red ✗, "doesn't divide 12".
L3: `\varphi(\text{brick}) \ge \tfrac12 \cdot \text{brick}` → "past 24: φ > 12" (use `\dfrac`).

**sol1-combos**: build products as brick rows with φ products under them; each found n goes to the tray.
L0: target "φ's multiply to 12". L1: [13] → 12. L2: brick 2 (φ 1, purple "free") snaps on: `13 \times 2 = 26`, φ `12 \times 1`.
L3: two columns "φ 6: 7 or 9" × "φ 2: 3 or 4" (a 2×2 pairing table). L4: cells 7·3 = 21 (already in tray, tick), 7·4 = 28, 9·4 = 36 green.
L5: cell 9·3 red ✗ "one prime twice" (both 3-family colour). L6: 21 + free brick 2 → `21 \times 2 = 42`; show 28, 36 can't take it (already have a 2: 4).
L7: "4 × 3? no brick has φ = 3" ✗; tray lines up 13, 21, 26, 28, 36, 42 → count **6**, answer chip **C · 6**, choice C green, chime at END of line.

**sol2** (chapter "Solution 2: count the twos"): a 5-row table: "2's in n" | odd part needs | n's.
L0: rows: none / one 2 / one 4 / 8 / 16. L1: odd brick tiles 3, 5, 7, 9, 13 with φ 2, 4, 6, 6, 12. L2: row "none": 13 and 7 × 3 = 21.
L3: row "one 2": `\varphi(2m) = \varphi(m)` for odd m → 26, 42 (arrows from 13, 21). L4: row "one 4": `\varphi(4) = 2`, odd part φ = 6: 7 or 9.
L5: → 28, 36. L6: row "8": `\varphi(8) = 4`, odd part needs φ = 3; odd bricks' φ's 2, 4, 6, 6, 12 all even → ✗. L7: row "16": `\varphi(16) = 8`, 8 ∤ 12 ✗;
sum `2 + 2 + 2 = 6` (green). L8: badge "pick it when doubling odd answers saves work".

**traps** (chapter "Common traps"), one red card per choice, each with its list:
L0: A **4**: "each prime once" → 13, 21, 26, 42 (4 chips); 28 = 4 × 7 and 36 = 4 × 9 shown greyed "missed".
L1: B **5**: wrong tile "4 (φ 3)" crossed; L2: wrong list 13, 20, 21, 26, 42 (20 in red, "3 × 4 = 12"), 28 and 36 struck; correction
`\varphi(4) = 2` (1 and 3 only). L3: D **7**: "needs a 7th"; `\varphi(24) = 8` (1, 5, 7, 11, 13, 17, 19, 23). L4: E **8**: `\varphi(52) = 24 = 2 \times \varphi(26)`, "doubling an even number doubles φ".

**variant** (chapter "Your turn: a variant"): card "For how many positive integers n is φ(n) = 8?". **try2**: pause card, `<Countdown seconds={5}>`.

**variant-sol**: L0: brick shelf 2 (φ1), 4 (φ2), 8 (φ4), 16 (φ8) | 3 (φ2) | 5 (φ4). L1: rows [16] → 16; [5][3] → 15; [5][4] → 20; [8][3] → 24.
L2: [5][3][2] → 30; answer chip "5 numbers" (chime at end).

**recap** (chapter "Recap"): L0: clock motif, "13, 21, 26, 28, 36, 42 → 6 clocks". L1: key-idea card: "prime-power bricks → φ's multiply → list every combination".
L2: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook **"Only 13?"** at 96 px ("13?" in red). Figure: a ring of 13 dots (hops drawn as a star, green, with a
check) on the left, and 2–3 faded dashed rings with big "?" labels on the right (no numbers on them: never reveal 21, 26, … or the count 6).
No φ(n) = 12 text on the thumb (it's in the title).
