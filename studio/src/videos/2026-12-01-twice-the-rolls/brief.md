# Build brief: 2026-12-01-twice-the-rolls

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c4-087` (difficulty 5). Answer **30/91** (choice B,
index 1). Variant (fair coins, flip until heads, Ana's count >= 2 x Bea's) answer **2/7**. App-first: `meta.json` has
`"mp4": "pending"`; replace its `CHAPTERS` placeholder line with the tts.py chapter list.
`narration.json` (59 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates: px on the 1920x1080 frame (y down). Stage above y ~ 860. All fractions on screen as KaTeX `\dfrac`, >= 52 px.

Bank prompt (verbatim on the question card): "Ana and Bea each roll their own fair six-sided die again and again until they
roll a \(6\), and each counts her rolls, including the roll of \(6\). What is the probability that Ana's count is at least
twice Bea's count?" Choices A-E: 25/91, 30/91, 1/3, 36/91, 5/11.

Hook pattern: **surprise** (assigned; fits: "two six-sided dice, yet 91 shows up" is true and sounds odd; 91 = 36+30+25 is
paid off in sol2-weights L6). It does not reveal the answer (A, B and D all have 91).
Sign-off: `<SignOff start={at(recap, 2, 0.1)} text="See you at the next one!" />`.
Title: "Roll Until a Six: Twice the Rolls? | AMC 10 Probability" (55 chars).
Thumb hook: **"Think It's 1/3?"** (red, the trap; no shared words with the title).
Pairs considered: (1) "Twice as Many Rolls? | AMC 10 Probability" / "Where's 91 From?"; (2) "Roll Until a Six: Twice
the Rolls? | AMC 10 Probability" / "Think It's 1/3?" (chosen); (3) "Two Dice, and the Answer Has 91? | AMC 10 Probability" /
"Ana vs Bea"; (4) "Ana Needs Twice Bea's Rolls? | AMC 10 Probability" / "Not One Third?"; (5) "Dice Race: Twice as
Long? | AMC 10 Probability" / "Roll Till Six". Chosen beat (1) because "roll until a six" is the phrase people search and the
1/3 trap is a sharper, more clickable thumb than the 91 riddle.

## Visual vocabulary
- **Die tile**: rounded square 90 x 90, white fill, 3 px border, pips or digit (use the face digit at 52 px for clarity).
  Ana colour = secondary `#7b61ff` (border + name tag), Bea colour = primary `#0cc281`. A 6 gets a gold `#f59e0b` fill
  (`#333` digit); a miss (1-5) stays white. Miss label below tile in grey: "miss".
- **Roll rows** (intro, question, asked): Ana row at y = 300 (tiles from x = 120, step 105), name tag "Ana" left at x 40;
  Bea row at y = 450. Max 8 tiles per row (ends x ~ 960). Right panel x 1100..1880 for KaTeX rows.
- **Stream** (sol2, traps, variant-ans): rounds drawn as boxes of three slots (slot 120 x 120, gap 10, round box padding
  12, rounds 30 px apart). Round k box left x = 120 + k*430 (k = 0,1,2) at y = 260. Slot order A, B, A: slot labels
  "Ana", "Bea", "Ana" above in their colours. Bea's slot gets a soft green tint.
- **Weights bar** (sol2-weights, traps, variant-ans): one horizontal bar x 160..1760 at y = 600, height 90, split in
  proportion 36 : 30 : 25 (widths 633, 528, 440 px of 1600; note the first is visibly longest; do NOT draw equal thirds
  except as the ghost in traps L1). Segment colours Ana / Bea / Ana, numbers 56 px inside each.
- Colours: text `#333`; traps `#ef4343`; correct `#21c45d`.

## Global rules
- 30/91 appears only in the choice row until sol1-sum L8 (boxed, check on choice B, chime at END of L8). It returns at
  sol2-weights L7 (chime at END). Never let a readout tween through 30/91 earlier.
- 91 may appear in the intro (as the riddle "91?") and in sol1-sum L6 (91/216). The split 36/30/25 first appears in
  sol2-weights L5.
- Variant: never show 2/7 or 4:2:1 before variant-ans (L2 shows 4, 2, 1; L3 shows 2/7, chime at end).
- Every spoken fraction is on screen as `\dfrac` while it is said.

## Scenes
**intro** (figure from frame 0): Ana and Bea rows with a few example rolls already drawn (Ana: 3, 5, 1, 6 gold; Bea: 2, 6
gold). L1: a big "91" with "?" pops in on the right panel (x ~ 1500, y 380, 160 px), red-ish wobble once. L2: the 91 stays;
small question chip "Where from?". Keep it on to the end.

**question**: L1-L3 question card (prompt verbatim) at top; below it the two rows reset and roll one tile at a time: L2 shows
Bea rolling 4, 2, 6 (count 3 badge "3") and Ana rolling 1, 5, 3, 2, 4, 6 (count "6"). L3: highlight "at least twice". L4-L5:
choice chips A-E (KaTeX fractions) light as read. L6: name line (no visual change).

**asked**: L1: badges "Bea: 3" and "Ana: 6 or more" with a rule `\text{Ana} \ge 2 \times \text{Bea}`. L2: the "=" part of
the >= pulses; small note "6 counts" (Ana exactly 6 = OK, green check). L3: goal pill "P(Ana's count >= 2 x Bea's)".

**try1**: pause card, question + choices visible, `<Countdown seconds={5}>`.

**sol1-bea** (chapter "Solution 1: fix Bea's count"): left: Bea row. L1 strategy pill "Fix Bea's count first". L2: Bea
row [6] -> right panel `P(\text{Bea}=1)=\dfrac16`. L3: Bea row [miss][6] -> `P(\text{Bea}=2)=\dfrac56\cdot\dfrac16`. L4:
row [miss][miss][6] -> `P(\text{Bea}=3)=\left(\dfrac56\right)^2\dfrac16`, a "x 5/6" arrow between rows.

**sol1-ana**: Ana row. L1 title "Ana >= 2". L2: Ana tile 1 = miss (any 2nd tile faded with "?"): `P(\text{Ana}\ge 2)=\dfrac56`.
L3: three misses then "?": `P(\text{Ana}\ge 4)=\left(\dfrac56\right)^3`. L4: general row
`P(\text{Ana}\ge 2b)=\left(\dfrac56\right)^{2b-1}` (b in Bea colour), with a brace over "first 2b - 1 rolls: all miss".

**sol1-sum**: right-panel stack, one idea per row. L1: `b=1:\ \dfrac16\cdot\dfrac56=\dfrac{5}{36}`. L2: `b=2:` with a
coloured +1 miss tag (Bea) and +2 miss tag (Ana). L3: `\left(\dfrac56\right)^3=\dfrac{125}{216}` (label "ratio"). L4: series
row `\dfrac{5}{36}+\dfrac{5}{36}\cdot\dfrac{125}{216}+\dfrac{5}{36}\left(\dfrac{125}{216}\right)^2+\cdots` (split onto two
rows if needed, must end before x 1880). L5: `S=\dfrac{5}{36}+\dfrac{125}{216}\,S`: show a brace under everything after the
first term of the series, labelled "= ratio x S" (this is the why). L6: `S\left(1-\dfrac{125}{216}\right)=\dfrac{5}{36}`,
then `1-\dfrac{125}{216}=\dfrac{91}{216}` (flash the 91 in the intro's riddle colour). L7:
`S=\dfrac{5}{36}\cdot\dfrac{216}{91}`. L8: `S=\dfrac{30}{91}` boxed green, check on choice B, chime at END.

**sol2-stream** (chapter "Solution 2: one long stream"): L1: three round boxes slide in (slots A B A, empty). L2: label
"Ana rolls twice per Bea roll". L3: tiles fill slot by slot (step, not tween) with misses: round 1 all miss, round 2 all
miss, round 3 slot 1 (Ana) miss. L4: round 3 Bea slot = gold 6; green outline; tag "Bea done". L5: counters: "Bea: 3",
"Ana missed: 5" (tick the 5 Ana miss tiles in order), "Ana needs >= 6" green check. L6: two small red mini-examples below
(y 560): first 6 on round-2 Ana slot 1 -> red X "Ana 3 < 4"; first 6 on round-2 Ana slot 2 -> red X "Ana 4 < 6" (Bea not
done yet so needs >= 3 -> Ana needs >= 6). Keep them small (slot 70 px) so they don't compete.

**sol2-weights**: L1: rounds 1-2 fade with a "do-over" loop arrow; zoom to one round box centred (x 660..1260, y 220).
L2: under slot 1: `\dfrac16`. L3: under slot 2: `\dfrac56\cdot\dfrac16`. L4: under slot 3: `\dfrac{25}{36}\cdot\dfrac16`.
L5: "x 216" arrow; they become 36, 30, 25 and the weights bar builds (36 : 30 : 25). L6: sum `36+30+25=91`; the intro's
"91?" chip flies in and snaps onto this 91 (the payoff). L7: Bea segment glows, `\dfrac{30}{91}` boxed green, chime at END.
L8: strategy pill "Two counts race? One stream."

**traps** (chapter "Common traps"): trap cards (red border) on the right panel, the weights bar kept on the left/top.
L1: card C `\dfrac13`: ghost bar with three EQUAL thirds (dashed) above the real 36 : 30 : 25 bar. L2: arrow "first spot
rolls first" on the 36 segment; red X on C. L3: card A `\dfrac{25}{91}` "more than twice". L4: re-ordered round box
Ana, Ana, Bea with bar 36 : 30 : 25 where Bea's segment is now the 25 (last). L5: card D `\dfrac{36}{91}`: row
`\left(\dfrac56\right)^{2b-2}` with "one miss too few" tag (vs the right `\left(\dfrac56\right)^{2b-1}` greyed beside it).
L6: round box Bea, Ana, Ana; Bea's segment is the 36 (first). L7: card E `\dfrac{5}{11}`: "Ana > Bea" (not >= 2x). L8: round
box Ana, Bea (two slots); bar 6 : 5 (Ana 6, Bea 5); Bea's 5 of 11. Each trap card ends with a red X.

**variant** (chapter "Your turn: a variant"): coin tiles (circle 90 px; H gold, T white) replace dice. L1: Ana and Bea
rows with coins. L2: question card "P(Ana's count >= 2 x Bea's count) = ?" Mini sums: none.

**try2**: pause card with the variant question, `<Countdown seconds={5}>`.

**variant-ans**: L1: round box Ana, Bea, Ana with `\dfrac12`, `\dfrac12\cdot\dfrac12`, `\dfrac14\cdot\dfrac12` under slots.
L2: weights bar 4 : 2 : 1 (widths 914, 457, 229 of 1600). L3: Bea segment glows, `\dfrac27` boxed green, chime at END.

**recap** (chapter "Recap"): L1: card 1 "Fix one count -> power of the miss chance -> add the series" with
`\left(\dfrac56\right)^{2b-1}` mini. L2: card 2 "One stream: which spot gets the first six?" with the A-B-A box icon.
L3: SignOff card ("See you at the next one!").

## Thumb (`Thumb` export, 1280x720, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's 1/3?" at 96 px, red `#ef4343` (write 1/3 as a stacked fraction or "1/3" text,
whichever reads larger). Figure: two big dice rows: "Ana" (purple) 5 tiles: 2, 4, 1, 5, 6(gold), and "Bea" (green) 2 tiles:
3, 6(gold), with a ">= 2x?" badge between the rows. No answer, no 30/91, no 91, no choice row.
