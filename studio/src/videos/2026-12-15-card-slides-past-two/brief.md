# Build brief: 2026-12-15-card-slides-past-two

App-first AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c1-980` (difficulty 5, counting).
Answer **2520** (choice D, index 3). Variant (5 cards, move a,b,c → c,a,b) answer **60**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860. Thumbnail chip "AMC 10 Practice".

Near-twin check: the nearest-by-wording video `2026-12-14-treehouse-lock-code` is a different problem (letter codes). Same
TOPIC (inversions / reachable orders) as `2026-12-01-eighteen-neighbor-swaps` (counting inversions, neighbor swaps) and
`2026-12-15-shuffle-loops-44` / the train-siding video: keep visuals different (no height bars, no train cars, no loop arrows).
Here the look is **playing cards** on a felt-green table strip.

Bank prompt (verbatim on the question card): "Seven cards numbered \(1\) to \(7\) lie in a row in order. A move takes three
cards that are next to each other and moves the first of them to the right of the other two, so \(a, b, c\) becomes
\(b, c, a\). How many different orders of the seven cards can be reached, counting the starting order?"
Choices (A–E in this order): 360, 720, 1260, 2520, 5040.

Hook pattern: **real-world setup** (one story line: Dashiell's card game has one move). No size claim, no method named,
no choice ruled out.

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s (by question L2 at the latest; the narration reads them later).
- Never show 2520, a ✓ on choice D, "half", "even/odd", "wrong pairs" or 7 × 6 × 5 × 4 × 3 before sol1 (after the pause).
- The 2520 first appears on sol1 L6 (its own line). In sol2-pairs L6 it's shown again as "at most 2520"; in sol2-build
  L5 show only the product `7 × 6 × 5 × 4 × 3` (no result) and the result `= 2520` + ✓ on chip D only on sol2-build L7.
- Never show the variant's answer 60, "5 × 4 × 3 = 60" or "120 ÷ 2" before variant-answer L4. Variant + try2 cards show only
  the variant question (no choices). 60 is not among the original choices.
- Shown == said: numbers on screen per line = numbers spoken on that line; each spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px. Use `\dfrac` / `1/2`, never `\tfrac`. Write 7! as "7 factorial" in words
  in the caption, and on screen as `7! = 5040` only on sol1 L5 (the KaTeX "!" is fine for factorial there).
- No chained false equations: write `5040 ÷ 2 = 2520` as one row; never `7! = 5040 ÷ 2 = 2520`.
- Answer reveals (sol1 L6, sol2-build L7, variant-answer L4): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`. Wrong pairs: red arcs; right pairs: none.

## Shared visual: the card row
Seven playing-card tiles (white, rounded 16 px, 150×210 px, 24 px gap, big navy numeral 96 px) on a green felt strip,
centered: x from 207 to 1713, card centers at x = 282 + 186·k (k = 0..6), y center 430 (scaled 0.7 and moved to y ≈ 200
in later scenes when equations need room). A **move** = the three-card window is outlined in brand purple `#7b61ff`, then the
FIRST card lifts (y −120), slides right over the other two while those two slide left one slot, and drops into the third slot
(~18 frames). Use a 200 ms "whoosh" or card-flick sfx per move if one is in the shared sfx, else none.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the row 1 2 3 4 5 6 7 on the felt. A small name tag "Dashiell's card game" top-left. On "slide a card past the
next two" do ONE move on cards 3,4,5 → row reads 1 2 4 5 3 6 7, then slide back (reverse animation) to 1–7 by the end.
Numbers on screen: the card faces only.

### question, 6 lines
Row moves to the top (scale 0.7). Prompt card (verbatim) + A–E chip row appear on L1–L2 (full question by ~8 s).
- L3: highlight "three cards that are next to each other" and "moves the first of them to the right of the other two".
- L4: a mini 3-card row `1 2 3` under the prompt animates to `2 3 1` (numbers 1, 2, 3).
- L5: highlight "How many different orders" and "counting the starting order".
- L6: chips pulse one by one as read: 360, 720, 1260, 2520, 5040.

### asked, 1 line
Right panel "What we know": row "Any number of moves, anywhere in the row" (on the first sentence); row "Goal: count every
order that can show up (start included)" (second sentence). Behind it, the big row does two quick random-looking moves
(seeded) to show "anywhere": moves on windows 2–4 and 5–7 only.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips visible.

### sol1 (chapter "Solution 1: try smaller rows"), 7 lines
- L1: a 3-card row `1 2 3`, big, center-left.
- L2: move → `2 3 1` (a copy is stacked in a column on the right), move → `3 1 2` (stacked), move → back to `1 2 3` with a
  curved "home" arrow to the first entry. Column shows exactly 3 orders.
- L3: a 2×3 grid of all 6 orders of 1,2,3 (123, 132, 213, 231, 312, 321); the 3 reached (123, 231, 312) glow green, the
  other 3 dim grey. Text "6 orders, 3 reached". Then "Half!" pill.
- L4: a 4×6 grid of the 24 four-card orders (small), the 12 reachable ones glow green (they are exactly the orders with an
  even number of wrong pairs: 1234 1342 1423 2143 2314 2431 3124 3241 3412 4132 4213 4321). Text "24 orders, 12 reached".
  Don't say or show why yet (no "even" label).
- L5: row `7! = 5040` then `5040 ÷ 2 = ?`.
- L6: `?` → `2520` (chime at line end). Mark it "our guess" in a dashed outline (not the green ✓ yet).
- L7: a "Pattern = guess, not proof" sticky note.

### sol2-pairs (chapter "Solution 2: count the wrong pairs"), 6 lines
Big 7-card row back (center, y ≈ 360). A counter box at right: "wrong pairs: 0".
- L1: a sample: show an arc between two cards e.g. a temporary row `2 1` mini example ("bigger left of smaller" = red arc).
  Then the main row 1–7 with counter "0". Numbers: 0.
- L2: the move on cards 3,4,5 → `1 2 4 5 3 6 7`. Numbers 3, 4, 5 (cards highlighted).
- L3: red arcs appear between 4–3 and 5–3 (the two pairs that flipped); counter → 2. Then all other pairs briefly flash
  neutral grey (keep order) — e.g. faint arcs from 1 and 2 to everything, no colour change.
- L4: three small panels: "both pairs flip to wrong: +2", "one each way: 0", "both flip to right: −2" (show +2, 0, −2),
  then "start 0 → always even" with the counter tinted.
- L5: any example row e.g. `4 2 7 1 5 3 6` (no count spoken, show no count); swap the first two cards → `2 4 7 1 5 3 6`, one
  arc toggles; label "even ↔ odd".
- L6: two equal bins "even" | "odd" with paired cards linking them, then `5040 ÷ 2 = 2520` and "at most 2520".

### sol2-build (chapter "Can we reach them all?"), 8 lines
Row of 7 at center, spots labeled "spot 1 … spot 7" under the cards (small).
- L1: window on spots 3–5 of some order; the MIDDLE card (spot 4) is highlighted gold and ends one spot left after the move.
- L2: window on spots 5–7; two moves; the card from spot 7 ends in spot 5 (gold). Numbers: none besides card faces.
- L3: start from 1–7 and walk card 5 (gold) to spot 1 using L1 moves (4 moves, fast, ~6 frames each); lock spot 1 with a
  padlock icon. Then start on spot 2 (just a gold arrow).
- L4: spots 1–4 locked (grey), spots 5–7 bracketed "3 free spots".
- L5: under the spots: `7 × 6 × 5 × 4 × 3` with each factor under spots 1–5; spots 6–7 get a "forced" tag.
- L6: two arrows: "at least 7 × 6 × 5 × 4 × 3" and "at most 2520", meeting in the middle.
- L7: `= 2520`; choice D chip gets the green ✓ (chime at line end).
- L8: "When to use it" card: "Moves scramble everything → count what they can't change".

### traps (chapter "Common traps"), 6 lines
A–E chip row at top; each trap card is red `#ef4343` with its sum.
- L1–L2 (5040): `7! = 5040` card. L2: row `2 1 3 4 5 6 7` with ONE red arc → "1 wrong pair: odd" stamp "unreachable".
- L3 (1260): `5040 ÷ 2 ÷ 2 = 1260` as two rows (`5040 ÷ 2 = 2520`, `2520 ÷ 2 = 1260`), the second row struck out;
  then "every even order is reachable".
- L4 (720): card 1 with a padlock, `6! = 720`.
- L5: padlock breaks: `1 2 3 → 2 3 1` mini row.
- L6 (360): `720 ÷ 2 = 360`, struck through "too small".

### variant (chapter "Your turn: five cards"), 4 lines
New 5-card row `1 2 3 4 5` (blue-tinted backs to look different).
- L2–L3: window on 1,2,3; the LAST card (3) slides to the front → `3 1 2`. Numbers 1, 2, 3.
- L4: question card "How many orders can be reached?" (no choices).

### try2 (pause, hold 5)
Variant card visible.

### variant-answer (chapter "Five cards: the answer"), 4 lines
- L1: card 3 jumps left over 1 and 2: two red arcs (3–1, 3–2) → "+2". "Still even".
- L2: `5! = 120`, then "only the even half" (no ÷ result shown).
- L3: `c,a,b` twice = `b,c,a`: mini row `1 2 3 → 3 1 2 → 2 3 1`, then `5 × 4 × 3` (no result).
- L4: `= 60` (chime).

### recap (chapter "Recap"), 3 lines
- L1: key-idea card "Find a count every move changes by an even amount (like wrong pairs)."
- L2: two halves "even | odd" with a wall between them; a card bounces off the wall.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy sliding!" />`.

## Title / thumbnail candidates (title ≤ 60 chars; thumb hook ≠ title words, no answer)
1. Slide a Card Past Two: What Can You Reach? | AMC 10 Counting — thumb "Just One Move" ← **picked**
2. 7 Cards and a Single Slide: How Many Orders? | AMC 10 Counting — thumb "Reach Them All?"
3. One Slide Move, Seven Cards: Count the Orders | AMC 10 Counting — thumb "Which Rows Appear?"
4. Can This Card Move Make Every Order? | AMC 10 Counting — thumb "Slide, Slide, Slide"
5. Cards 1 to 7, One Kind of Move | AMC 10 Counting — thumb "Where Can It Go?"

Thumb: row of 7 cards on felt with a purple window on 3 cards and a curved arrow lifting the first card over the other two;
"Just One Move" big; chip "AMC 10 Practice". No numbers other than card faces, no answer.
