# Build brief: 2026-12-01-doubles-refuse-partner

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-344` (difficulty 5). Answer **90** (choice C,
index 2). Variant (10 players into 5 pairs, Cora and Milo refuse to be partners) answer **840**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (3 caption overrides turn "times one" into "times 1"). Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Nothing has a length, so there is no to-scale concern. The visual language is
**player tokens**: 8 round avatar tokens (~110 px), each a solid color with a simple sport-headband/face glyph, no numbers on
them (an unlabelled jersey number would be an unsaid number on screen). Ann = purple `#7b61ff` token labelled "Ann",
Bo = amber `#f59e0b` token labelled "Bo"; the other 6 are teal/grey shades, unlabelled. A **pair** = two tokens inside one
rounded "team box" (light green outline). A **pairing** = 4 team boxes side by side (a mini card, ~420×120 at small scale).

Bank prompt (verbatim on the question card): "Eight players are split into \(4\) pairs for a doubles game. Ann and Bo
refuse to be partners. In how many ways can the \(8\) players be split into pairs?"
Choices (in this order, lettered A–E): 15, 75, 90, 96, 105.

Hook pattern: **real-world setup, person first** ("Coach Ito's doubles draw hits a snag: two players refuse to team up."). No size claim, no method, no choice ruled out. Coach Ito appears only in the intro (a whistle/clipboard icon is enough).

## Global rules
- The full question card AND the A–E choice row must be on screen by ~8 s (question L2 at the latest).
- Never show 90, a ✓ on choice C, "6 × 15", "105 − 15" or the word "ninety" before sol1-bad L6. Never show 105 or 15 as a
  count before sol1-total L3 / sol1-bad L3 (the choice row itself is fine, it's the question).
- Never show 945, 840 or "8 × 105" before variant-answer; the variant and try2 cards show only the variant question (no choices).
- Pre-pause scenes (intro, question, asked, try1): no counts, no products, no hint of "take away" or "start with Ann".
- Shown == said: the numbers listed per line are all the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Write `×`, `−`, `=`; never chain equations
  (`105 − 15 = 90`, not `7×5×3×1 = 105 − 15 = 90`).
- Answer reveals (sol1-bad L6, sol2 L5, variant-answer L4): chime at the END of the line.
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`. The "bad" Ann+Bo team box is red-outlined.
- Never animate a pairing that breaks the scene's rule as if it were allowed (in sol2, Ann's token never sits in a box with Bo).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 8 tokens in a loose row across center stage (y ≈ 420), a clipboard icon "Coach Ito" top-left. On "two players
refuse to team up", Ann and Bo light up and a red "✗" spark appears between them (they lean apart). A "snag!" tag pops
on the clipboard. Numbers: 2 (just the two highlighted tokens; no digit needed). No choices yet.

### question, 4 lines
Tokens shrink to a strip at the top (y ≈ 150, scale 0.6). Prompt card appears under it on L1 ("Hi, I'm Vantee.") so the full
question is up by ~5 s; the A–E choice row (Choice A: 15 … Choice E: 105) is at the bottom of the card by L2.
- L2: highlight "Eight players" and "4 pairs" in the prompt; 4 empty team boxes appear under the token strip. Numbers: 8, 4.
- L3: highlight "Ann and Bo refuse to be partners" and "How many ways"; the red ✗ between Ann and Bo returns. Numbers: 2, 8.
- L4: the choice chips pulse in turn as each value is said: 15, 75, 90, 96, 105.

### asked, 2 lines
Right panel "What we know".
- L1: row "Only who is with whom matters". Show two identical pairings with their team boxes in a different order, an "=" between them
  (same 4 teams, shuffled order). No numbers.
- L2: row "Rule: Ann and Bo never in the same box" with a red-struck Ann+Bo team box. No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-warmup (chapter "Solution 1: count all, take away"), 3 lines
Four tokens only: four plain shapes (circle, square, triangle, star in four colors), no labels.
- L1: the four tokens appear. Numbers: 4.
- L2: the first token (circle) glows; three dashed arrows fan to the other three ("3 choices"); then the remaining two drop
  into the second box together. Numbers: 3, 2 (shown as "3 choices" and the two leftover tokens).
- L3: the three pairings appear as three mini cards, one after another: {circle+square, triangle+star},
  {circle+triangle, square+star}, {circle+star, square+triangle}; a "3 pairings" tag. Numbers: 4, 3.

### sol1-total, 4 lines
Back to the 8 tokens in a row (Ann first, Bo second, then the six others), 4 empty team boxes below.
"First player still waiting" = the leftmost token not yet in a box, marked with a small yellow arrow.
- L1: arrow on the first token; 7 dashed arrows fan out to the other seven; chip "7". One partner drops into box 1 with it.
  (Use a partner that is NOT Bo here, e.g. the 4th token, so no rule-breaking pairing is shown as fine.) Numbers: 8, 7.
- L2: arrow moves to the next waiting token; 5 dashed arrows; chip "5"; a partner drops into box 2. Numbers: 5.
- L3: chip "3", then chip "1" (last two drop into box 4 together). Then the row `7 × 5 × 3 × 1 = 105` builds from the chips.
  Numbers: 3, 1, 7, 5, 105.
- L4: note "always the first player still waiting → each pairing counted once" (the arrow replays quickly). No new numbers.

### sol1-bad, 6 lines
- L1: a big "105 pairings" pile (stack of mini cards); a few of them get a red edge. Numbers: 105.
- L2: Ann and Bo slide into box 1 together, which turns red and locks (padlock icon). Numbers: one team (no digit).
- L3: the other 6 tokens fill boxes 2–4 with chips 5, 3, 1 as in sol1-total; row `5 × 3 × 1 = 15`. Numbers: 6, 5, 3, 1, 15.
- L4: red tag "15 bad"; the pile shows 15 red cards being lifted off. Numbers: 15, 105.
- L5: row `105 − 15 =` with an empty answer slot. Numbers: 105, 15. (The lead-in: the slot stays empty.)
- L6: slot fills with `90` (green); choice C chip turns green with ✓ (strong motion beat; chime at line end). Numbers: 90.

### sol2 (chapter "Solution 2: start with Ann"), 8 lines
Ann's token big at left, the other 7 tokens in an arc to her right.
- L1: a "Start with the rule's player" pill; Ann glows. No numbers.
- L2: arrows from Ann to all 7; the arrow to Bo turns red and is cut (✗); Ann herself greyed ("not herself"). Chip "6 choices"
  over the 6 green arrows. Numbers: 6.
- L3: Ann + one partner lock into a box; the 6 leftover tokens fill 3 boxes; tag "15 ways" (same `5 × 3 × 1` as before,
  shown small). Numbers: 6, 15.
- L4: row `6 × 15 =` with empty slot. Numbers: 6, 15.
- L5: slot fills with `90` (green); chime at line end. Numbers: 90.
- L6: Bo's arrow comes back grey: 7 columns (one per possible partner of Ann), each a stack labelled "15". Numbers: 7, 15.
- L7: row `7 × 15 = 105`; Bo's column turns red and slides out, leaving 6 green columns. Numbers: 7, 15, 105.
- L8: "When to use it" pill: "The rule is about one person → start with that person". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its letter and value; voiced card full opacity, others dimmed.
- L1–L2 (A, 15): card shows the red locked Ann+Bo box and "15 = only the bad pairings". L2: a "throw away" bin icon with the
  15 red cards going in, the green "keep" side labelled with no number. Numbers L1: 15. L2: none.
- L3 (E, 105): card "105 = every pairing, rule ignored", the full pile incl. red cards. Numbers: 105.
- L4–L5 (B, 75): row `105 − 30 = 75` (and above it a small `2 × 15 = 30`). L5: two arrows labelled "Ann with Bo" and
  "Bo with Ann" point to ONE identical team box, an "=" sign between the labels, then strike the `105 − 30 = 75` row in red.
  Numbers L4: 75, 15, 105, 30. L5: 2 (two labels; no digit needed).
- L6–L8 (D, 96): L6: chip 96 next to 90. L7: the 6 green "15" columns from sol2 return, row "answer = (Ann's partners) × 15".
  L8: a number line with ticks 90 and 105 (green dots, labels `15 × 6 = 90`, `15 × 7 = 105`) and 96 as a red dot between them,
  tag "not a multiple of 15". Numbers L6: 96, 90. L7: 15. L8: 15, 6, 90, 7, 105, 96.
(All checked in verify.py: 15 bad, 105 − 2 × 15 = 75, 96 mod 15 ≠ 0, each of Ann's 7 partners gives exactly 15.)

### variant (chapter "Your turn: ten players"), 2 lines
10 tokens in a row (Cora = purple, labelled; Milo = amber, labelled), 5 empty team boxes, red ✗ between Cora and Milo.
L1: tokens + boxes appear. Numbers: 10, 5. L2: variant question card "Cora and Milo refuse to be partners. How many ways can
the 10 be split into pairs?". Numbers: 10. No choices.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Ten players: the answer"), 5 lines
- L1: chips 9, 7, 5, 3, 1 → row `9 × 7 × 5 × 3 × 1 = 945`. Numbers: 9, 7, 5, 3, 1, 945.
- L2: Cora + Milo locked in a red box; other 8 tokens → tag "105 ways" (`7 × 5 × 3 × 1`, small, the same row as sol1).
  Numbers: 8, 105.
- L3: row `945 − 105 =` with empty slot. Numbers: 945, 105.
- L4: slot fills `840` + green badge "840 ways"; chime at line end. Numbers: 840.
- L5: Cora's 8 green arrows (Milo's arrow cut red), row `8 × 105 = 840`. Numbers: 8, 105, 840.

### recap (chapter "Recap"), 3 lines
- L1: card "Count every pairing, then take away the ones that break the rule." (no numbers)
- L2: card "Shortcut: start with the player the rule is about." (no numbers)
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Have fun teaming up!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Not Partners!"**. Figure: the 8 player tokens big in two rows, Ann (purple) and
Bo (amber) leaning apart with a red ✗ between them, 4 empty team boxes. Never 90, no choice row, no products.

## Title + thumb pairs (picked #1)
1. `8 Players Into Pairs, 2 Won't Team Up | AMC 8 Counting` (54) + "Not Partners!"  **← picked**
2. `8 Players, 4 Pairs, 2 Won't Team Up | AMC 8 Counting` (52) + "Who Teams Up?"
3. `Ann Won't Pair With Bo: How Many Ways? | AMC 8 Counting` (55) + "8 Players. 4 Teams?"
4. `Doubles Teams, One Banned Pair: How Many? | AMC 8 Counting` (58) + "Ann + Bo? Never!"
5. `Split 8 Players Into Pairs, With a Feud | AMC 8 Counting` (56) + "Who Teams Up?"
#1 beats #2: it carries the search phrase "8 players into pairs" a parent would type, and doesn't echo the overused
"N things, N things" rhythm. Query test: "AMC 8 counting pairs", "split 8 people into pairs", "two people can't be partners".

## meta.json
Written to `videos/2026-12-01-doubles-refuse-partner/meta.json`; add the chapter lines from tts.py at the end of the description.
