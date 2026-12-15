# Build brief: 2026-12-14-socks-in-the-dark

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-876` (difficulty 5). Answer **8** (Choice B,
index 1). Variant (4 red, 6 blue, 8 green, 2 yellow; sure of 4 pairs) answer **11**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (same topic, different problem): `2026-12-01-marble-colors-tie`** (worst case + 1 with three colours, "when must
two colours tie"). Keep visuals different: that video used bars/columns of marbles; here use **sock icons in pairs/singles
"slots"** (below), not bar charts, and no marbles. Also related: `2026-11-19-pigeonhole-principle` (one sock trap line).

Bank prompt (verbatim on the question card): "A drawer has \(3\) red, \(5\) blue and \(9\) green socks. A pair is two socks of
the same color, and no sock is in two pairs. In the dark, what is the fewest socks Omar must take to be sure he has \(3\)
pairs?"
Choices (in this order): A 7, B 8, C 9, D 10, E 11.

Hook pattern: **surprise claim** ("In total darkness, you can still be sure of three matching pairs."). It names no number
and no method, so it rules out no choice. The intro does not name Omar on purpose (the name is already used in other hooks).

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s (put the card + choices up at the start of `question` L1, the
  intro is one ~4 s line).
- Never show 8, a ✓ on B, "4 + 3 = 7 … + 1", or a third pair forming before sol1-plus1 L4 ("Eight!"). "7" as the
  unlucky-hand size first appears in sol1-worst L5. The pre-pause scenes (intro, question, asked, try1) show no worst-case
  hand, no "singles" label and no 7 apart from the choice chip.
- Never show the variant's answer 11, or "6 + 4 = 10", before variant-answer. The variant and try2 cards show only the
  variant drawer and question (no choices).
- Shown == said: numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. No `\tfrac`. Never chain equations
  (`4+3=7`, then a separate row `7+1=8`).
- Answer reveals (sol1-plus1 L4, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer success `#21c45d`.
- Colours of socks: red `#ef4343`-ish is the trap colour, so draw RED SOCKS in a warmer brick `#e0533d` with a dark outline,
  BLUE `#3b82f6`, GREEN = brand `#0cc281`; yellow (variant only) `#f5b700`. Keep the trap-card red visually distinct (cards
  have a red border + ✗, socks don't).

## Shared visuals
**Sock icon:** a simple L-shaped sock (cuff + foot), ~70 px tall, flat colour + white cuff stripe. Draw it with SVG.
**Drawer:** a wooden-ish rounded box (x 160–760, y 200–700) with three rows of socks at TRUE counts: 3 red, 5 blue, 9 green
(counts, not lengths, so there's no off-scale issue; nothing in this video is a ruler). In "the dark", overlay a navy
`#1d2340` at 85 % with the socks as faint silhouettes (no colour visible).
**Hand tray** (right side, x 900–1860, y 160–760): two zones. Left zone "Pairs" holds sock pairs side by side, each pair in a
soft rounded capsule; right zone "Singles" has exactly one slot per colour (three slots: red, blue, green, dashed outlines).
Socks fly from the drawer into the tray. This tray is the main teaching visual for both solutions.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the drawer, dark overlay on (silhouettes). Three empty pair-capsules ghosted on the right with a "?" each, and a
small "3 pairs" pill. Numbers: 3. No choices yet (they arrive at question L1).

### question, 5 lines
L1 ("Hi, I'm Vantee."): dark overlay lifts; drawer shrinks to the left (scale 0.7); the full prompt card + choice row
(A 7 … E 11) appears on the right. Then:
- L2: highlight "3 red, 5 blue and 9 green" in the card; the drawer rows pulse in turn. Numbers: 3, 5, 9.
- L3: highlight "no sock is in two pairs". Numbers: none new (two = words).
- L4: highlight "fewest", "sure", "3 pairs". Numbers: 3.
- L5: the choice chips pop in turn: 7, 8, 9, 10, 11.

### asked, 3 lines
Tray on the right, drawer small on the left.
- L1: 2 green socks → one capsule (label "1 pair"); then 4 green → two capsules ("2 pairs"). Numbers: 2, 1, 4, 2.
- L2: 3 green: one capsule + one green sock left alone with a small "waiting…" tag in the green singles slot. Label "still 1
  pair". Numbers: 3, 1.
- L3: a pill "Sure = works for EVERY grab", and a little dice-free "unlucky" cloud icon. Numbers: none.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices still visible, calm.

### sol1-worst (chapter "Solution 1: the unluckiest hand"), 7 lines
Tray full width-ish on the right, drawer small top-left.
- L1: title pill "Most socks, only 2 pairs". Numbers: 2.
- L2: two empty capsules fill with 4 grey (colour-less) sock outlines; label "2 pairs = 4 socks". Singles zone highlights.
  Numbers: 2, 4.
- L3: try putting 2 green into the green singles slot: they snap together into a pair (flash, red ✗ "that's a 3rd pair!"),
  then one is removed. Slot label "max 1 per color". Numbers: 2, 1.
- L4: the three single slots glow (red, blue, green): "≤ 3 singles". Numbers: 3.
- L5: KaTeX row `4 + 3 = 7` under the tray; "7 socks, 2 pairs". Numbers: 4, 3, 7, 2.
- L6: real colours fill in: the 4 grey pair socks turn green (2 green pairs), green single = green, red slot = red, blue
  slot = blue. Count badges "5 green · 1 red · 1 blue". Numbers: 5, 1, 1.
- L7: brackets: "5 green = 2 pairs + 1 single", red and blue slots labelled "single". Numbers: 5, 2, 1.

### sol1-plus1, 4 lines
- L1: a mystery sock (grey, "?") drops into the tray; it cycles through red → blue → green, each time snapping to the
  matching single (three quick mini-panels side by side are fine: "+ red", "+ blue", "+ green"). Numbers: none.
- L2: each mini-panel shows a new capsule glowing "3rd pair ✓". Numbers: 3 (third).
- L3: row `7 + 1 = ?` — the `?` stays a `?`. Numbers: 7, 1, 3 (three pairs pill).
- L4: `?` becomes **8**; choice B chip lights green with ✓; chime at line end. Numbers: 8.

### sol2 (chapter "Solution 2: count the singles"), 7 lines
Different look from sol1: a two-column ledger "paired | singles" (big numbers), with sock icons small above.
- L1: ledger appears with a generic hand sorted into the two columns. Numbers: none.
- L2: singles column gets a cap "≤ 3" (one per colour). Numbers: 3.
- L3: row `8 − 3 = 5` → "≥ 5 paired". Numbers: 8, 3, 5.
- L4: paired column shows pairs as dominoes of 2; 5 rounds up to 6 ("odd can't pair up"); row `6 ÷ 2 = 3` → "3 pairs ✓".
  Numbers: 5, 6, 3.
- L5: second row for 7 socks: `7 − 3 = 4`, `4 ÷ 2 = 2` → "only 2 pairs". Numbers: 7, 3, 4, 2.
- L6: the drawer's counts 3, 5, 9 fade to grey with a note "just room for the unlucky hand". Numbers: 3, 5, 9.
- L7: pill "Huge drawer? Count the colors." Numbers: none.

### traps (chapter "Common traps"), 7 lines
Four trap cards in a 2×2 grid (A 7, C 9, D 10, E 11), each red-bordered; the active one is enlarged.
- L1: Card A (7): "biggest hand with 2 pairs, one sock short". Numbers: 7.
- L2: Card C (9): row `7 + 2 = 9`, label "new pair from 2 new socks?". Numbers: 9, 7, 2.
- L3: on card C, mini tray: 7-sock hand + 1 sock snapping onto a single; strike "+2" → "+1 is enough". Numbers: 1 (one sock).
- L4: Card D (10): rows `6 + 3 = 9` and `9 + 1 = 10` (two rows, not chained). Labels "pairs", "one of each", "one more".
  Numbers: 10, 6, 1, 1 (say-match: "six socks for the pairs, plus one of each color, plus one").
- L5: card D stamp "sure, not fewest"; mini note "worst hand = 7". Numbers: 7.
- L6: Card E (11): nine green socks then 2 more: `9 + 2 = 11`. Numbers: 11, 9, 2.
- L7: the 9 green socks group into 4 capsules + 1 single: "already 4 pairs — lucky!". Numbers: 9, 4.

### variant (chapter "Your turn: four colors"), 2 lines
New drawer with four rows at true counts: 4 red, 6 blue, 8 green, 2 yellow; pill "sure of 4 pairs?". No choices.
- L1: numbers 4, 6, 8, 2. L2: number 4.

### try2 (pause, hold 5)
PauseCard + countdown 5, variant drawer + question visible.

### variant-answer (chapter "Four colors: the answer"), 5 lines
Tray with FOUR single slots (red, blue, green, yellow).
- L1: pill "Most socks, only 3 pairs". Numbers: 3.
- L2: three capsules (6 socks) + four single slots glowing. Numbers: 3, 6, 4, 4.
- L3: `6 + 4 = 10`; colours fill: 7 green (3 pairs + 1 single), 1 red, 1 blue, 1 yellow. Numbers: 6, 4, 10, 7, 1, 1, 1.
- L4: mystery sock snaps onto a single; row `10 + 1 = ?`. Numbers: 10, 1.
- L5: `?` → **11**, green ✓, chime at line end. Numbers: 11.

### recap (chapter "Recap"), 3 lines
- L1: rule card: "Biggest hand one pair short → + 1 sock". Numbers: 1.
- L2: second row: "that hand = short pairs + 1 single per color" with a small "(if the drawer has enough socks)" note.
  Numbers: 1.
- L3: `<SignOff start={at('recap', 2, 0.1)} text="On laundry day, grab socks with your eyes shut and test it. Happy matching!" />`

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Lights Off. How Many?"** (shares no word with the title). Figure: the drawer half
in the dark navy overlay, half lit (red/blue/green socks visible), with three glowing empty pair capsules "? ? ?". No answer,
no 7/8 anywhere, no choice row.

## Title + thumb options (picked #1)
1. "Socks in the Dark: Sure of 3 Pairs? | AMC 8 Counting" / "Lights Off. How Many?"  ← picked
2. "Grab Socks Blind: When Are 3 Pairs Certain? | AMC 8 Counting" / "Fewest Grabs?"
3. "How Many Socks for 3 Sure Pairs? | AMC 8 Counting" / "No Peeking!"
4. "3 Pairs Guaranteed in the Dark? | AMC 8 Counting" / "Grab How Many?"
5. "Omar's Dark Sock Drawer: 3 Pairs? | AMC 8 Counting" / "Unlucky Grab?"
#1 beat #2: shorter (51 chars), "Socks" and "Pairs" lead (search words), and the dark image matches the hook; #2 runs 61.
