# Builder brief: 2026-12-25-camp-morning-clash

Question id: `amc_practice_amc10_counting_template:c3-010` (AMC 10, level 4, no figure in the bank)
Prompt: How many ordered triples \((A, B, C)\) of non-empty subsets of \(\{1, 2, 3, 4, 5\}\) satisfy \(A \cup B \cup C = \{1, 2, 3, 4, 5\}\) and \(A \cap B = \emptyset\)?
Choices A 2610, B 2639, C 2640, D 2851, E 3125. Answer **A, 2610**. Variant (set {1, 2, 3, 4}, same rules) → **450**.
Core trick: count the allowed set-memberships of each element (5 each, 5^5), then inclusion-exclusion to throw out empty sets.
`verify.py` (brute force of both solutions, traps, variant, the circle-map coordinates, line limits; `-v` prints every caption) passes. 59 lines (limit 60: don't add more than one).
Hook pattern: **real-world setup** (assigned): camp sign-up lists. Sign-off `<SignOff text="See you at the next one!" />`. Line numbers (L0…) start at 0 within each scene, as in `at(scene, i)`.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. In meta.json replace the line `CHAPTERS` with the chapter lines from tts.py.
Near relatives, not duplicates: `2026-12-24-no-empty-row-or-column` (club grid, no clash rule), `2026-12-15-disjoint-max-min` (two disjoint sets, max/min rule), `2026-12-25-candies-and-lollipops` (same count-remove-repair plan with identical items). Don't publish next to each other.

## Packaging
Title + thumb-hook pairs considered:
1. **"5 Campers, 3 Activities, 1 Clash | AMC 10 Counting" + "Who Goes Where?"** (chosen, 50 chars)
2. "5 Numbers, 3 Sets, 2 Rules: How Many Ways? | AMC 10 Counting" + "Nobody Left Out!" (runner-up)
3. "Can You Count Every Sign-Up Sheet? | AMC 10 Counting" + "No Empty Lists!"
4. "Sets A, B, C: How Many Triples Work? | AMC 10 Counting" + "Two Can't Mix!"
5. "Archery or Boating? Not Both! | AMC 10 Counting" + "Fill Every List!"
Pair 1 beats pair 2 because a camp clash is a picture a kid gets at once; the set words that people search for are in line 1 of the description.
Searches: "AMC 10 ordered triples of subsets", "AMC 10 counting problem", "inclusion exclusion subsets".
**Thumb** (`ThumbFrame`): chip "AMC 10 Practice", hook lines "Who Goes" / "Where?" (last word error red). Figure: three EMPTY sign-up sheets side by side (bow, boat, mountain icons; big letters A, B, C), five numbered camper discs loose below them, a small red lightning bolt between A and B. No circle map, no list of five choices, no number except 1–5.

## Shared pieces
- **Campers** = white discs with a simple smile and a shirt number 1–5 (dark, ≥ 40 px), all the same colour. Never named.
- **Activities:** A archery green `#0cc281` (bow icon), B boating violet `#7b61ff` (boat icon), C climbing amber `#f59e0b` (mountain icon). The same everywhere. Set letter always beside the icon. Set letters clash with choice letters: choices are always round grey chips, activities are always coloured with an icon.
- **Sign-up sheets** (intro, question, asked): three paper cards 340 × 330, centres (480, 400) A, (960, 400) B, (1440, 400) C; header icon + letter; "morning" tag over A and B, "afternoon" over C; the camper row sits at y = 720. A camper on two lists appears as two copies of the disc.
- **Example sheet** (checked): A = {1, 4}, B = {2}, C = {3, 4, 5}. Camper 4 does archery and climbing.
- **Choice cards** (sol1, variant): five cards in a row, icons only, fixed order: A | B | C | A+C | B+C. Crossed out = grey with a red stroke through the whole card.
- **Circle map** (from sol1-twice on): A centre (520, 340) r 190; B centre (1000, 340) r 190; C centre (760, 520) r 230. A and B do NOT touch; C overlaps both. Letters + icons outside: A at (330, 130), B at (1190, 130), C at (1040, 730). Camper discs radius 26 (number 30 px, decoration here), spots checked in verify.py:
  A only (420, 250) (500, 220) (580, 230) (400, 330) (480, 310); B only = the same with x → 1520 − x; C only (660, 640) (725, 600) (795, 600) (860, 640) (760, 680); A and C (620, 430); B and C (900, 430). Equations at x = 1250–1860.

## Global rules
- 2610 (as a result), or any highlight on choice A, not before sol1-answer L0, after its pause; badge and chime at the END of the line. The plain choices row is fine.
- The five choices, the count 5 and the circle map's regions are the insight: never show the circle map or the five cards before sol1-camper L1.
- Before sol1-twice never hint that 2607 needs +3. 2640, 2639 and 2851 appear only on the choices row and in traps.
- Voice says "sheet" = one full triple (A, B, C). Tag it once in asked L5: "1 sheet = 1 triple (A, B, C)".
- A sheet that breaks a rule always gets a red ✗ when shown. Campers move whole, never half-way between lists at the end of a line.
- Powers on screen with their factors first: `5 · 5 · 5 · 5 · 5 = 5^5 = 3125`, `3^5 = 243`, `2^5 = 32`.
- "yes or no" always means climbing yes/no (✓ / – on small mountain icons).
- Variant numbers 625, 81, 16, 178, 447, 450 not before their lines.
- Stage above y ≈ 860. Maths ≥ 48 px.

## Scenes
1. **intro** (≤ 8 s). Frame 0: three empty sheets, five campers below. L0: campers pulse, sheets pulse, then "morning" tags and a red bolt between A and B on "same time". L1: campers hop onto the example sheet, "how many?" pill.
2. **question** (3 lines). Full question card in LaTeX (exact prompt) + choices row complete from L0; no camp art. L0: Mark "ordered triples (A, B, C)", "non-empty subsets", {1, 2, 3, 4, 5}. L1: Mark `A ∪ B ∪ C = {1, 2, 3, 4, 5}`, small gloss "∪ = put together". L2: Mark `A ∩ B = ∅`, gloss "∩ = in both, ∅ = nothing".
3. **asked** (6 lines). L0: name line, no wordmark. L1: {1, 2, 3, 4, 5} turns into the five campers; `A, B, C` turn into the three sheets. L2: headers A and B fill in, "morning" tags; one camper tries to be on both, red ✗. L3: C fills in, "afternoon", green tick for A + C.
   L4: example sheet fills; every camper ticks, then every list ticks (≥ 1). L5: lists A and B swap: {1, 4} | {2} becomes {2} | {1, 4}; both small versions side by side with "≠".
4. **try1** pause, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-camper** (4 lines). L0: one big camper disc on the left. L1: the five choice cards appear one by one on their words. L2: two greyed cards "A+B" and "A+B+C" drop in below and get a red ✗ and bolt, then leave; count "5 choices" under the row. L3: five campers in a row, "5" under each, `5 · 5 · 5 · 5 · 5 = 5^5 = 3125`, tag "all sheets, empty lists allowed".
6. **sol1-remove** (6 lines). Choice cards on top, a three-row tally below. L0: archery sheet goes empty with a red dashed outline; tag "A empty". L1: strike cards A and A+C; three left; row `A empty: 3^5 = 243`. L2: cards reset, strike B and B+C; row `B empty: 3^5 = 243`.
   L3: cards reset, strike C, A+C and B+C, one at a time; cards A and B stay (this is the scene's key moment). L4: row `C empty: 2^5 = 32`, then `243 + 243 + 32 = 518`. L5: `3125 − 518 = 2607`, then an amber "wait…" pill.
7. **sol1-twice** (4 lines). Circle map draws (A, B, C on their colours). L0: all five campers slide into the C-only spots; circles A and B go red dashed "empty". L1: chips "A empty −1", "B empty −1", then "+1" = "removed once". L2: campers move to the A-only spots (B and C dashed, "−1 −1 +1"), then to the B-only spots (A and C dashed).
   L3: three mini maps, "+3"; then all three circles dashed with five campers outside and a red ✗, "everyone must join".
8. **sol1-answer** (1 line, hold 1.5). `3125 − 518 + 3`, in-between row `2607 + 3`, then `= 2610`; badge "A  2610", chime at line end.
9. **sol2-none** (6 lines). Left: campers in three rows "archery", "boating", "skips the morning"; right: a table with columns "skip", "who skips", "A or B", "climb yes/no", "total" (cells blank until said). L1: a camper in the skip row gets an automatic mountain ✓; the others show "+ climbing?". L2: row 0 (column "who skips" = 1); `2 · 2 · 2 · 2 · 2 = 32`. L3: "all A" and "all B" struck, `32 − 2 = 30`.
   L4: five mountain toggles ✓ / –; "all no" struck because C would be empty, `32 − 1 = 31`. L5: `30 · 31 = 930`.
10. **sol2-one** (4 lines). L0: one camper slides to the skip row, mountain ✓; the slot cycles through 1–5, `5`. L1: `2^4 − 2 = 14`, "all A" and "all B" struck. L2: `2^4 = 16`, "all no" allowed, green tick, because the skipper climbs. L3: `5 · 14 · 16 = 1120`.
11. **sol2-more** (6 lines). L0: `5 · 4 = 20`, pair "2 then 5" = "5 then 2", `20 ÷ 2 = 10`. L1: `2^3 − 2 = 6`, `2^3 = 8`. L2: `10 · 6 · 8 = 480`. L3: three skip, two stay lit; "choose 3 to skip = choose 2 to stay = 10". L4: `2^2 − 2 = 2`, `2^2 = 4`, `10 · 2 · 4 = 80`. L5: four skip = one camper left, five skip = none left; archery and boating both need someone, red ✗ on both.
12. **sol2-answer** (2 lines, hold 1). L0: total column adds `930 + 1120 + 480 + 80 = 2610`, tick, soft chime at line end. L1: two small cards: "Solution 1: faster", "Solution 2: nothing to add back".
13. **traps** (4 lines), one red card at a time, order E, D, C, B. L0 E: `5^5 = 3125`, an empty list shown. L1 D: `3125 − 243 − 32 + 1 = 2851`, with "− 243 (B empty)" missing in a dashed box (its +1 is the all-boating sheet).
    L2 C: `3125 − 243 − 243 + 1 = 2640`, "− 32 (C empty)" missing (its +1 is the all-climbing sheet). L3 B: `3125 − 243 − 243 = 2639`, "− 32" missing and "+ 3" missing.
14. **variant** (2 lines). Card in the bank's wording: "How many ordered triples (A, B, C) of non-empty subsets of {1, 2, 3, 4} satisfy A ∪ B ∪ C = {1, 2, 3, 4} and A ∩ B = ∅?" Plus four campers. No choices row.
15. **try2** pause, `<Countdown seconds={5}>`, variant card visible.
16. **variant-answer** (4 lines, hold 1.5). L0: the five choice cards, `5^4 = 625`. L1: `A empty: 3^4 = 81`, `B empty: 3^4 = 81`. L2: `C empty: 2^4 = 16`, `81 + 81 + 16 = 178`. L3: `625 − 178 = 447`, `447 + 3 = 450`, badge, chime at line end.
17. **recap** (3 lines, hold 1.5). L0: the five choice cards and "× every number". L1: chips "− empty sets", "+ removed twice", small circle map. L2: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
