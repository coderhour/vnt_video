# Build brief: 2026-12-01-nine-cards-two-piles

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-207` (difficulty 5). Answer **4** (third choice,
choice C, index 2). Variant (cards 1 to 11, take 3, same mean, median of the 8 left is 6) answer **5**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (with `captions` overrides). Line numbers below are 1-based within each scene
(`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals are nine number cards, piles, sorted rows of cards and equation rows. Nothing
is a length or area, so there is no to-scale / ruler concern. Cards are equal-size tiles; never size a card by its value.

Bank prompt (verbatim on the question card): "Cards numbered \(1\) to \(9\) are on a table. Pat takes three cards. The mean
of the three cards taken equals the mean of the six cards left, and the median of the six cards left is \(5\). How many
different sets of three cards could Pat have taken?"
Choices (A–E, this order): 2, 3, 4, 6, 8. Lettered chips are fine here ("Choice B" is never spoken).

Hook pattern: **real-world setup** (a person + the puzzle in one line: "Pat takes three cards, and both piles share
the same mean. Which sets work?"). No size claim, no method named, rules out no choice.

## Global rules
- The full question card AND the choice row must be on screen by ~8 s (by question L2 at the latest; the intro is one
  ~5 s line).
- **Leak hazard: the answer = the number of pairs that add to 10.** Never show "4 pairs", "× 4", a count badge on the pair
  list, a ✓ on the 4 chip, or the number 4 as a total before sol1-pairs L7 ("Four!"). The pairs themselves appear on L2.
- Pre-pause scenes (intro, question, asked, try1) must not show 45, 15, 30, "mean = 5", "5 must be taken", or any pair
  adding to 10. Don't highlight the 3 or 6 chips when "three cards" / "six cards" are said.
- Never show the variant's answer 5 (as a count), "5 pairs", 66, 18, 12 or the pair list before variant-answer. The
  variant and try2 cards show the variant question only (no choices). Its reveal line L5 "Five!" is the first "5 sets".
- Shown == said: numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions with `\dfrac` (never `\tfrac`).
  One equation per row, never chained (`(4 + 6)/2 = 5` is one row; don't append "= 5 ✓ = …").
- Answer reveals (sol1-pairs L7, variant-answer L5): their own big beat, chime at the END of the line.
- Trap cards use error red `#ef4343`; correct things success `#21c45d`. Pat's pile (taken) uses secondary `#7b61ff`
  tint; the table pile (left) neutral grey; the 5 card, once forced, gets a primary `#0cc281` ring.

## Shared visual: the card row
Nine cards 1–9, each ~120×170 px, rounded, Nunito bold digits ~80 px, in one row centred (x ≈ 300–1620) at y ≈ 420.
"Taking" a card = it lifts and slides up-left into Pat's pile (a tray labelled "Pat" at top-left); the rest stay on the
table row and close ranks (sorted, small to big). Reuse at scale ~0.6 in later scenes.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the nine-card row, big. On "Pat takes three cards" three cards flip FACE-DOWN and lift out into Pat's tray
(face-down so no specific set is suggested); two pile trays appear with a "mean = ?" tag on each and an "=" between them. Numbers: 3.

### question, 5 lines
Row shrinks to top (y ≈ 150, scale 0.6); the full prompt card appears on L1 ("Hi, I'm Vantee.") and the five choice chips
A–E (2, 3, 4, 6, 8) under it, all on screen by L1's end (~8 s).
- L2: highlight "Cards numbered 1 to 9" and "Pat takes three cards". Numbers: 1, 9, 3.
- L3: highlight "mean of the three cards taken equals the mean of the six cards left". Numbers: 3, 6.
- L4: highlight "median of the six cards left is 5". Numbers: 6, 5.
- L5: highlight "How many different sets"; chips pulse in order 2, 3, 4, 6, 8 as said.

### asked, 2 lines
"What we know" panel, two rows.
- L1: row 1 "Taken pile mean = table pile mean"; row 2 "6 cards left: median 5". Numbers: 2 (as "2 clues" text), 6, 5.
- L2: a generic six-card row of blank cards `□ □ [□ □] □ □` with the middle two bracketed, label "median = average of
  the 2 middle cards". No digits on the blanks. Numbers: 6, 2.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips visible, calm.

### sol1-mean (chapter "Solution 1: totals first"), 3 lines
- L1: the card row; a running-sum sweep across cards 1→9, then row `1 + 2 + … + 9 = 45`. Numbers: 1, 2, 9, 45.
- L2: the two trays merge into one "all 9 cards" tray, then row `45 ÷ 9 = 5` (or `\dfrac{45}{9} = 5`), and both
  trays' "mean = ?" tags become "mean = 5". Numbers: 9, 45, 5.
- L3: rows `3 × 5 = 15` (Pat's tray: "adds to 15") and `6 × 5 = 30` (table: "adds to 30"). Numbers: 3, 5, 15, 6, 30.

### sol1-median, 4 lines
Six blank table cards in a sorted row, slots labelled 1st…6th underneath.
- L1: header "6 cards left, small → big". Numbers: 6.
- L2: bracket the 3rd and 4th slots, tag "average 5"; a "< 5" tag under slot 3 and "> 5" under slot 4. Numbers: 5.
- L3: a 5 card hovers, trying to stay on the table; it can only go between slot 3 and slot 4. Numbers: 5.
- L4: there's no gap between slots 3 and 4: the 5 card bounces off (red flash), then flies to Pat's tray and gets the
  green ring: "Pat takes the 5!". Numbers: 5.

### sol1-pairs, 7 lines
Pat's tray: `5 + □ + □ = 15`.
- L1: row `15 − 5 = 10`; tray shows `□ + □ = 10`. Numbers: 15, 5, 10.
- L2: four pair chips appear ONE BY ONE as said: {1,9}, {2,8}, {3,7}, {4,6} (colour each pair the same on the
  original card row: matching arcs 1↔9, 2↔8, 3↔7, 4↔6, nested around the 5). NO count label. Numbers: 10, 1, 9, 2, 8, 3, 7, 4, 6.
- L3: test {2, 5, 8}: those cards go to Pat's tray; the table row shows 1, 3, 4, 6, 7, 9 sorted. Numbers: 2, 5, 8, 1, 3, 4, 6, 7, 9.
- L4: bracket 4 and 6; row `\dfrac{4 + 6}{2} = 5` and a green check on this one set. Numbers: 4, 6, 2, 5.
- L5: the table row 1, 3, 4, 6, 7, 9 with mirror arcs around an empty "5" gap (3↔7, 1↔9 arcs, 4↔6 inner arc):
  "balanced around 5". Numbers: 5.
- L6: all four pair chips get green checks one after another. No number yet.
- L7: big "4" sets badge, the C chip (4) turns green with ✓. Chime at line end. Numbers: 4.

### sol2 (chapter "Solution 2: list and test"), 7 lines
A 2-column table: "Adds to 15" sets on the left; "6 left → median" on the right.
- L1: header "Every set of 3 that adds to 15", plus "test the median". Numbers: 3, 15.
- L2: group "with the 5": rows {1,5,9}, {2,5,8}, {3,5,7}, {4,5,6} as said.
- L3: group "without the 5": rows {1,6,8}, {2,6,7}, {2,4,9}, {3,4,8} as said.
- L4: for {1,6,8}: the sorted leftover 2, 3, 4, 5, 7, 9 with 4 and 5 bracketed. Numbers: 1, 6, 8, 2, 3, 4, 5, 7, 9.
- L5: a large label "median = 4½" (no fraction row: not spoken); red ✗ on
  {1,6,8}, then red ✗ on {2,6,7}. Numbers: 4½, 5, 2, 6, 7.
- L6: {2,4,9}: leftover middle 5 and 6, label "5½" (or `\dfrac{11}{2}`), red ✗; then red ✗ on {3,4,8}. Numbers: 2, 4, 9, 5, 6, 5½, 3, 8.
- L7: "When to use it" pill: "a short list → test every set". The four "with the 5" rows glow green. No new numbers.
(All leftover medians are checked in verify.py: 4½ for {1,6,8},{2,6,7}; 5½ for {2,4,9},{3,4,8}.)

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by the choice letter + value.
- L1 (E, 8): the 8 sets from sol2 in miniature, with "skip the median clue" tag; `8 sets add to 15`. Numbers: 8, 15.
- L2 (E, 8): pair chips {1,9} and {9,1} side by side (same set). No `× 2` row (not spoken): show just
  the eight ordered chips 1,9 / 9,1 / 2,8 / 8,2 / … stepping in, then the reverse ones fade: "a set has no order".
  Numbers: 1, 9, 8.
- L3 (B, 3): the pair list with {1,9} greyed out (missed), three remaining. Numbers: 3, 1, 9.
- L4 (A, 2): a six-card row with only the 3rd slot circled, "median = 3rd card?". Numbers: 2.
- L5: the two sets {2,4,9} and {3,4,8} with their leftovers (1,3,5,6,7,8 / 1,2,5,6,7,9: 3rd card 5), then the circle
  widens to both middle cards and they get red ✗. Numbers: 2, 4, 9, 3, 8.
- L6 (D, 6): `□ + □ = 10` with the pair list; "6?" struck in red, "too many". Numbers: 6, 5, 10, 4.

### variant (chapter "Your turn: cards one to eleven"), 3 lines
Card row 1–11 (smaller cards). L1: highlight "1 to 11", "take 3". L2: "same mean" and "median of the 8 left = 6".
L3: "How many sets?". Numbers: 1, 11, 3, 8, 6. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Cards one to eleven: the answer"), 5 lines
- L1: `1 + 2 + … + 11 = 66`, `66 ÷ 11 = 6`. Numbers: 1, 11, 66, 6.
- L2: `3 × 6 = 18`; the 6 card flies to the tray with the green ring. Numbers: 3, 6, 18.
- L3: no `18 − 6` row (not spoken); show `□ + □ = 12`, then pairs {1,11}, {2,10}, {3,9}, {4,8}, {5,7} one by one as said,
  arcs nested around 6. No count. Numbers: 12, 1, 11, 2, 10, 3, 9, 4, 8, 5, 7.
- L4: arcs glow, "balanced around 6", green checks on each pair. Numbers: 6.
- L5: big "5 sets" badge. Chime at line end. Numbers: 5.

### recap (chapter "Recap"), 3 lines
- L1: card "Two piles, one mean → it's the mean of ALL the cards". No numbers.
- L2: card "That fixes the taken total → let the median pin down the rest". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy dealing!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Two Fair Piles?"**. Figure: the nine cards 1–9 fanned, three FACE-DOWN cards lifted
into a small pile, a "mean = mean" badge between the two piles. Never 4, no choice row, no pairs, no "15".

Title + thumb candidates (picked first):
1. `Cards 1 to 9: Take 3, Keep the Mean | AMC 8 Mean and Median` (59) + "Two Fair Piles?" ← picked
2. `Same Mean, Median 5: Which 3 Cards? | AMC 8 Statistics` (54) + "Split Them Fair?"
3. `Pat Takes 3 Cards, Both Means Match | AMC 8 Mean and Median` (59) + "Which Three?"
4. `3 Cards Out, Mean Unchanged: How Many? | AMC 8 Statistics` (57) + "Balance the Piles?"
5. `Take 3 of 9 Cards, Same Mean? | AMC 8 Mean and Median` (53) + "Even Split?"
Why 1: it carries the problem's own numbers and both search phrases parents type ("cards 1 to 9", "AMC 8 mean and
median"); 2 leads with "median 5", which reads as method/clue-dump and drops "cards 1 to 9".

## meta.json
Written at `videos/2026-12-01-nine-cards-two-piles/meta.json` (builder appends chapter lines to the description).
