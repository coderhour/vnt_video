# Builder brief: 2026-12-24-no-escape-up-or-down

Answer: 7 (choice B). Variant answer: 10. Hook pattern: surprise (as assigned).

**Title + thumb pairs considered**
1. "3 Up or 4 Down: You Can't Escape! | AMC 10 Pigeonhole" + "Think it's 12?" (CHOSEN)
2. "Think It's 12 Numbers? Nope! | AMC 10 Counting" + "3 up or 4 down?"
3. "Scramble the List: 3 Up or 4 Down? | AMC 10 Counting" + "No escape!"
4. "The List That Can't Hide Its Order | AMC 10 Pigeonhole" + "How many?"
5. "Maya's Sneaky List: How Long? | AMC 10 Counting" + "3 up, 4 down"
Pair 1 beats pair 3: it carries "pigeonhole", the word people search, and the thumb adds a number trap instead of repeating the idea.

## Global rules
- Never show 7 as the answer (no "7" badge, no tick on B, no 7-bar or 7-slot figure) before sol1-answer L3 ("The fewest is seven"). The "7" on choice B is always as plain as the other choices. Bar labels that happen to be 7 are fine in the 10-bar intro and the variant list.
- "6 can dodge" may appear from sol1-dodge L5, "6 at most" only from sol1-answer L1. Never show 10 as the variant answer before variant-sol L3; the 10-bar intro figure must not reappear in the variant scenes.
- Colours, fixed all video: rising chain / up score = green #0cc281; falling chain / down score = purple #7b61ff. Red #ef4343 only for wrong choices and "blocked" marks. The chain colour is never the only cue: add an "up" or "down" arrow label.
- Bars figure = one bar per number, height proportional to value, number label (>= 48 px) under the bar. A chain = polyline through the TOPS of its bars, chain bars full colour, others light grey. Left to right is always list order. Chain lines must pass visibly over the skipped bars: gaps are allowed.
- Say "chain" on screen, not "run" ("run" suggests neighbours).
- Stage above y = 860. Text and maths >= 48 px.

## Shared coordinates (1920x1080, y down)
- 10 bars (intro): bar i (0..9) x centre = 285 + 150*i, width 96, baseline y = 720, height = 48*value.
- 6 bars (3 2 1 6 5 4 and 4 2 6 1 5 3): x centre = 260 + 150*i on the left half (max x 1010), width 96, baseline y = 720, height = 70*value. Right panel x 1130..1850 for text.
- Seating chart 2 x 3 (sol2): columns up score 1, 2; rows down score 1, 2, 3 from top to bottom. Seat 190 x 150, top-left at x = 1290 and 1490, y = 300, 460, 620 (gaps of 10). Column headers "up 1", "up 2" at y = 260 (green); row headers "down 1/2/3" at x = 1190 (purple).
- Seating chart 3 x 3 (variant): same seat size, x = 1190, 1390, 1590; row headers at x = 1130.

## Scenes
**intro** (<= 8 s): 10 bars from frame 0 in order 4 9 2 7 1 10 5 3 8 6.
L0: bars reorder (each bar glides to its new place) to 8 3 10 6 1 9 4 2 7 5, then to 5 1 8 10 3 7 2 9 6 4. No chain drawn while bars are moving.
L1: bars at rest in the third order; rising chain 5, 8, 10 draws in green (bars at positions 1, 3, 4), label "still in order!". Do not write "3" or "4" patterns yet.

**question**: full question card, up by about 8 s: "Maya lists some different numbers in a row. What is the fewest numbers she must list to be sure that the list has 3 numbers increasing from left to right or 4 numbers decreasing from left to right? (These numbers need not be next to each other.)" + choice row A 6, B 7, C 8, D 12, E 13.
L0 highlight "fewest" and "to be sure". L1 highlight "3 numbers increasing" green, then "4 numbers decreasing" purple. L2 highlight the bracket. L3 pulse the five choices in turn as spoken, all the same colour. L4 name line, nothing new.

**asked**: 5 bars 5 2 8 1 9 (x centre = 260 + 170*i, height = 48*value).
L0 numbers light up as spoken; then the chain 2, 8, 9 in green, skipping the bar 1; label "rising three". L1 separate small icon at right: four dots stepping down with gaps, purple, label "falling four" (no numbers; this list has no falling four, so never draw one on it). L2 text "Some lists: not enough" crossed, "EVERY list" boxed.

**try1**: pause card, `<Countdown seconds={5}>`, question still visible.

**sol1-dodge** (chapter Solution 1: Two Teams): 6-bar figure built up. Right panel title "Goal: dodge both".
L0 two targets on the panel: "rising three" and "falling four", each with a "dodge" shield. L1 bars 3, 2, 1 drop in one by one as spoken; box "low block". L2 bars 6, 5, 4 likewise; box "high block". L3 green chain 3 -> 6 draws (one from each block); panel "longest rising: 2". L4 purple chain 6, 5, 4; panel "longest falling: 3". A faint try from the 1 across to the 6 gets a small "goes up!" mark, so falling cannot cross. L5 panel "6 numbers can dodge", and "6 is not enough".

**sol1-teams**: 6 bars 4 2 6 1 5 3, all grey. Two team trays on the right: "Low: nothing smaller before" and "Climb: something smaller before".
L0 the header "no rising three" + two empty trays. L1 write the Low rule, L2 the Climb rule. L3 bar labels light as spoken. L4 a pointer walks left to right and each number flies to its tray: 4 Low, 2 Low, 6 Climb (a thin link to the 4), 1 Low, 5 Climb (link to the 4), 3 Climb (link to the 2). Trays read "4, 2, 1" and "6, 5, 3"; purple falling lines through both.
Low = teal/dark outline, Climb = orange outline (not the green/purple of the chains).

**sol1-why**: general picture, no numbers, only dots.
L0 Low dots stepping down, each with a dashed level line to the left showing everything before is above it. L1 two Climb dots: "earlier" at (900, 480) and "later" at (1250, 330), higher on screen = bigger, with a "?" between them. L2 a dot "something smaller" at (600, 630), left of and below "earlier"; green chain through the three dots, label "rising three!" L3 the picture gets a red cross; the "later" dot drops to (1250, 620), below "earlier"; "Climb falls".

**sol1-answer**: two trays with three slots each, filled "4, 2, 1" and "6, 5, 3".
L0 tag each tray "falling: at most 3". L1 row "2 x 3 = 6 at most". L2 a new card "?" arrives, tries both trays, finds no slot. L3 row "6 + 1 = 7" and the answer badge on choice B (chime at the END of the line).

**sol2-scores** (chapter Solution 2: The Seating Chart): 6 bars 4 2 6 1 5 3 on the left.
L0 two empty score chips above each bar. L1 "up = longest rising chain ending here (count the number itself)". L2 "down = longest falling chain ending here". L3 chain 2 -> 5 green, chip "up 2" on the 5. L4 chain 6 -> 5 purple, chip "down 2" on the 5.
After L4 the other chips fill: 4 (up 1, down 1), 2 (1, 2), 6 (2, 1), 1 (1, 3), 5 (2, 2), 3 (2, 3).

**sol2-grid**: the bars stay left, the 2 x 3 chart is at right.
L0 column headers 1, 2, then row headers 1, 2, 3; note "no rising three: up below 3" and "no falling four: down below 4". L1 "2 x 3 = 6 seats". L2 bars grey out; two dots "earlier", "later" on a small inset left. L3 later dot higher, green chain ... -> earlier -> later, "up + 1 or more". L4 later dot lower, purple chain, "down + 1 or more". L5 the six numbers fly to their own seats: column up 1 holds 4, 2, 1 from top to bottom; column up 2 holds 6, 5, 3. "6 seats, 6 numbers at most". L6 a card "7th" stops outside the chart; "off the chart = rising three or falling four"; row "6 + 1 = 7", tick (chime at END). L7 two small "pick this when" cards: "Teams: see why" / "Chart: new sizes".

**traps** (chapter Common traps): five-choice row on top; one card per choice.
L0 A: bars 3 2 1 6 5 4, "6 dodges", then "6 + 1". L1 D: "3 x 4 = 12" red; note "up stops at 2, down stops at 3". L2 the 3 turns into 2 and the 4 into 3: "2 x 3 = 6". L3 E: "3 x 4 + 1 = 13", the "+ 1" ticked, the "3 x 4" red. L4 C: "(3 - 1) x 4 = 8", the 4 circled red with "still 4". B stays green with a tick throughout.

**variant** (chapter Your turn: a variant): card "Different numbers in a row. Fewest to be sure of 4 increasing OR 4 decreasing (gaps allowed)?" The two 4s pop on L0, "fewest" on L1.
**try2**: pause card, `<Countdown seconds={5}>`, variant still visible.
**variant-sol**: L0 empty 3 x 3 chart, headers 1, 2, 3 both ways. L1 "3 x 3 = 9 seats". L2 list 3 2 1 | 6 5 4 | 9 8 7 along the left (x 120..1080, in bars, height = 45*value, x centre = 180 + 105*i, width 72), each number taking its seat: column 1 = 3, 2, 1; column 2 = 6, 5, 4; column 3 = 9, 8, 7 from top to bottom. L3 "9 + 1 = 10" (chime at END).

**recap** (chapter Recap): L0 three steps: "1. longest dodge  2. prove it's the limit  3. add 1". L1 the filled 2 x 3 chart, "own seat for each number". L2 `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Thumb
Chip "AMC 10 Practice". Hook "Think it's 12?" with "12" in red. Figure: the 10 intro bars in the order 5 1 8 10 3 7 2 9 6 4, no number labels, with the rising chain 5, 8, 10 as a thick green line and the falling chain 10, 7, 6, 4 as a thick purple line (both cross skipped bars). Never 7, never a choice row.
