# Builder brief: 2026-12-15-card-pairs-differ-14

Question `amc_practice_amc10_mock_test_template:c3-025` (AMC 10, level 5). Answer **C = 6/35** (= 18/105, correct_index 2).
`narration.json` (60 lines, `caption_digits` on) and `verify.py` are the contract: don't change maths or meaning (reword only
for TTS and list every reworded line). `verify.py` brute-forces all 105 pairings and asserts every number below.
Hook pattern: **surprise** ("the differences NEVER add to an odd number": true for all 105 pairings, asserted).
Sign-off: last line "Happy solving!" → `<SignOff start={at('recap', 3, 0.1)} text="Happy solving!" />`.
Title: "Pair 8 Cards: Differences Sum to 14? | AMC 10 Probability". **Thumb hook: "Never Odd?"** (no word shared with the title).
Line numbers below are 1-based within each scene (`at()` is 0-based). Coordinates are px on 1920×1080, y down; stage above y ≈ 860.
App-first: `meta.json` has `"mp4": "pending"`. Do NOT run a full render (`render.sh`); stills only. Description has a
`CHAPTERS` placeholder line: replace it with the chapter lines `tts.py` prints.

Bank prompt (verbatim on the question card): "Eight cards numbered \(1, 2, \ldots, 8\) are randomly divided into \(4\) pairs of
\(2\) cards each, with all \(105\) pairings equally likely. What is the probability that the sum of the positive differences of
the \(4\) pairs is equal to \(14\)?" Choices A–E: 2/35, 3/35, 6/35, 8/35, 2/5 (render with `\dfrac`, ≥ 48 px).

## Visual language (no bank figure; cards only, nothing is a length)
- **Card** = rounded tile 110×150, white, 4 px border #333, number 72 px bold centred. Equal size for every value.
- **Card row** (the "deck"): 8 cards at y = 200 (top edge), x centres 300 + 190(k−1) = 300, 490, 680, 870, 1060, 1250, 1440, 1630.
- **Pair boxes**: 4 boxes side by side at y = 430–700, box width 340, x centres 330, 760, 1190, 1620. Inside each box: small
  card on the left, big card on the right, a "−" between, and below the box a **difference chip** (pill, 56 px) at y ≈ 750.
  A card flies from the deck into its box (deck slot keeps a faint ghost) — one pair at a time, never all at once.
- Colours: **small** cards tinted / bordered purple #7b61ff, **big** cards green #0cc281 (only from scene `bigs` on; before
  that all cards are neutral). Trap red #ef4343, success #21c45d. Running totals right-aligned in a "Total" pill.
- Equation rows (KaTeX ≥ 56 px) live on a right panel x ≈ 1000–1860 when the pair boxes are shrunk to the left half
  (scale 0.55, boxes stacked 2×2 at x 160–900). Check every row ends before x ≈ 1860.

## Global "never show X before line Y" rules
- 18 (good pairings), 18/105, 6/35 as the answer, a ✓ on C: not before `reveal` line 1 (6/35 green) / line 2 (C ✓ + chime at
  END of line 2). In `count` line 5 "eighteen" appears as "3 × 6 = 18" (that is fine: it is the count, said on that line).
- The smalls set {1,2,3,5} / bigs {4,6,7,8} coloured as smalls/bigs: not before `bigs` line 3 (the example's colouring), and the
  "only possible set" card not before `smalls` line 3.
- Variant answer 4/15 and smalls {1,2,4}: not before `variant-ans` lines 5 and 3. The variant pause shows only the variant card.
- No choice value highlighted during the solution except at the reveal.

## Scenes
**intro** (≤ 8 s, deck on screen from frame 0)
- L1: the 8 neutral cards in the deck row; at "Pair up" four arcs/brackets quickly group them into a random-looking pairing
  (1,5)(2,8)(3,4)(6,7) shown as 4 small pair boxes; chips 4, 6, 1, 1 appear; then a big "never odd" stamp: text "Total: never odd!"
  in red over a crossed-out "odd" (keep it to 2–3 words). Do NOT show the total 12 large; small chips are fine.
- L2: big "14 ?" pill at right ("Total = 14?"), and a probability "P = ?" chip.

**question**
- L1: "Hi, I'm Vantee." (shared clip). L2–L5: full question card (prompt above, verbatim) with the deck row under it;
  highlight "105" on L3, "positive differences" on L4 (show "bigger − smaller"), "14" on L5. L6–L7: choices row A–E.
  Full question + choices on screen by ~10 s.

**asked**
- L1: "Why 105?" — a row of factors builds as said: "7 × 5 × 3 × 1 = 105" (each factor appears on its word). Optional: card 1 glows
  then 7 faint partner arrows.
- L2: example pairing flies into the 4 pair boxes: (1,4) (2,6) (3,7) (5,8) — each pair on its words.
- L3: difference chips 3, 4, 4, 3 pop in order, Total pill "3 + 4 + 4 + 3 = 14" with a green check. Keep this example board — it
  is reused in `bigs`.

**try1** (pause, hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, the question card + choices visible.

**bigs** (chapter "Solution 1: smalls and bigs") — example board from `asked` (shrunk left half), equation rows right.
- L1: in every box the left (smaller) card turns purple, labelled "small"; the right turns green, "big".
- L2: row "Total = (bigs) − (smalls)". 
- L3: rows "bigs: 4 + 6 + 7 + 8 = 25", "smalls: 1 + 2 + 3 + 5 = 11", "25 − 11 = 14 ✓".
- L4: row "bigs + smalls = 1 + 2 + ⋯ + 8 = 36" (all 8 cards flash once).
- L5: rows "bigs = 36 − smalls", then "Total = 36 − 2 × smalls" (the second "smalls" travels in to make the 2×).
- L6: callout next to the last row: "36 − even = even → never odd" (pays off the hook).
- L7: "36 − 2 × smalls = 14 → 2 × smalls = 22 → smalls = 11" (three steps, one per beat; boxed 11 in purple).

**smalls** — clear the example; deck row of 8 neutral cards.
- L1: lift cards 1, 2, 3, 4 up (purple), sum row "1 + 2 + 3 + 4 = 10", label "least possible".
- L2: "need 11 = 10 + 1". Show raising card 3 → it would read 4 and bump into the existing 4 (red flash, "clash"); same quick
  flash for 1→2, 2→3 is optional; then card 4 is replaced by 5: "1 + 2 + 3 + 5 = 11 ✓". Step the change card to card — no tween
  through 4.5.
- L3: final split card: purple row "smalls: 1, 2, 3, 5", green row "bigs: 4, 6, 7, 8". Keep this split visible all of `count`.

**count** — purple smalls column on the left (1, 2, 3, 5 top to bottom, x ≈ 520), green bigs column on the right (4, 6, 7, 8, x ≈ 1000),
matching lines drawn between them; counting rows on the right panel x ≥ 1250.
- L1: banner "each small < its big".
- L2: card 5 highlighted; a red dashed line 5→4 with ✗ ("4 < 5"); three green lines 5→6, 5→7, 5→8 flash: chip "3 choices".
- L3: cards 1, 2, 3 highlighted; note "1, 2, 3 < every big".
- L4: counting row "3 × 2 × 1 = 6" builds on its words (one example matching drawn as lines, e.g. 5–7, then 1–8, 2–4, 3–6).
- L5: row "3 × 6 = 18" (purple 3 = choices for 5, green 6).

**reveal**
- L1: "P = 18/105 = 6/35" (÷3 shown as small arrows on numerator and denominator).
- L2: choices row, C = 6/35 turns green with check + chime at the END of the line (one strong motion beat: shotcraft answer card).

**sol2** (chapter "Solution 2: from the top score")
- L1: title "Start from the top".
- L2: row "smalls ≥ 1 + 2 + 3 + 4 = 10", then "Total ≤ 36 − 20 = 16".
- L3: 4 pair boxes (1,5)(2,6)(3,7)(4,8), chips 4, 4, 4, 4, Total 16 (gold "top score" badge).
- L4: a ladder / step graphic: "smalls 10 → total 16", "smalls 11 → total 14" (the arrow labelled "+1 → −2").
- L5: card 4 in the smalls swaps places with 5 (4 drops to bigs, 5 rises to smalls): "smalls 1, 2, 3, 5" (again).

**sol2-count**
- L1: smalls column 1, 2, 3, 5 vs bigs column 4, 6, 7, 8; row "4 × 3 × 2 × 1 = 24" (each factor on its word).
- L2: red line 5–4; card 4 turns purple-ish with label "now 4 is the small!"; note "total 16 ✗".
- L3: 5–4 fixed red; then "3 × 2 × 1 = 6" for 1, 2, 3 with 6, 7, 8 → red chip "6 bad".
- L4: row "24 − 6 = 18 ✓ → 6/35" (green).
- L5: two small cards side by side: "Count directly: simple rule" | "Subtract: bad cases easy to spot".

**traps** (chapter "Common traps") — one trap card per choice, red border, the choice on the left, the sum on the right:
- L1–L2: card **A 2/35**: "2/35 = 6/105", "only 3! = 6 (forgot 5's ×3)".
- L3–L4: card **B 3/35**: "3/35 = 9/105", "3 × 3 (3 ways instead of 3! = 6)".
- L5–L6: card **D 8/35**: "8/35 = 24/105", "all 4! = 24 matches, 5–4 included"; on L6 add "5–4 → total 16 (6 pairings)".
- L7–L8: card **E 2/5**: "2/5 = 42/105", "18 + 24 = 42 (counted total 16 too)".
  Each card appears on its first line, the explanation row on the second; the cards stack or replace each other (C is not shown here).

**variant** (chapter "Your turn: a variant")
- L1: a deck of 6 cards (x centres 450 + 200(k−1): 450..1450, same y), "3 random pairs", "5 × 3 × 1 = 15 pairings".
- L2: "P(differences add to 7) = ?"

**try2** (pause, hold 5): `<Countdown seconds={5}>` with the variant card.

**variant-ans**
- L1: "1 + 2 + ⋯ + 6 = 21", "Total = 21 − 2 × smalls".
- L2: "21 − 2 × smalls = 7 → smalls = 7"; "1 + 2 + 3 = 6" then card 3 becomes 4: "1 + 2 + 4 = 7".
- L3: purple "smalls: 1, 2, 4", green "bigs: 3, 5, 6".
- L4: 4 → 5 or 6 (red ✗ on 4–3): "2 choices"; then 1, 2 with the last two bigs: "2 ways".
- L5: "2 × 2 = 4", "P = 4/15" green + chime at END of line.

**recap** (chapter "Recap")
- L1: rule card "Σ differences = bigs − smalls".
- L2: "bigs + smalls = fixed → total tells the smalls" (36 example in small grey).
- L3: "find the smalls → match each to a bigger card".
- L4: `<SignOff text="Happy solving!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 10 Practice". Hook **"Never Odd?"** at 96 px ("Odd?" in red #ef4343, "Never" #333).
- Figure: four big pair boxes in a 2×2 or one row: (1,5) (2,8) (3,4) (6,7), smalls purple / bigs green, each with a "?" difference
  chip, and a "Total = ?" pill. No answer, no 14 result, no choices, no captions.
