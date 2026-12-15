# Build brief: 2026-12-15-pay-to-redraw

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c2-113` (difficulty 5). Answer **7**
(choice D, index 3). Variant (six-sided die, pay $1 to reroll) answer **4**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS and
list every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure, nothing to scale.** The bank has no SVG. Visuals: a row of ten playing cards, a "$1" coin token, a cutoff
line, a cutoff table and equation rows. Thumbnail chip "AMC 10 Practice"; on screen say "AMC 10-style".

**Near-twin (same topic, different problem): `2026-12-01-stop-while-ahead`** (coin flips, optimal stopping, backward
table of boxes). Keep visuals different: NO grid of state boxes, NO working-backwards tree. Ours is cards + a cutoff
line + a one-column cutoff table + a self-referential equation. Space them apart when publishing.

Bank prompt (verbatim on the question card): "A box holds \(10\) cards numbered \(1\) to \(10\). You draw a card at
random. You may keep it and win that many dollars, or pay \(1\) dollar, put the card back and draw again. You may
redraw as many times as you like. If you play to make your expected net gain as large as possible, what is that
expected net gain, in dollars?"
Choices (in order): A \(\dfrac{11}{2}\), B \(\dfrac{20}{3}\), C \(\dfrac{41}{6}\), D \(7\), E \(8\).

Hook pattern: **real-world setup** (one story line with Gunner, the booth owner; the viewer is the player). No size
claim, no cutoff, no method named.

## Global rules
- Before sol1-six L1 (i.e. intro, question, asked, try1): no cutoff line, no card highlighted or dimmed (cards 6 and 7
  especially), no "V", no "$1 × …", no table. All ten cards look the same.
- The ✓ / success-green on the D chip and the big "7" answer badge appear ONLY on sol1-table L7 (chime at the END of
  that line). "7" first appears as the cutoff-six result on sol1-six L6 (a plain row, not on the choice chip).
- Never write the choice letter D next to 7 before sol1-table L7.
- Variant: no "4" as a result, no cutoff marker on the die faces, no highlighted face before variant-sol L2; the result
  "V = 4" / "$4" and its badge appear only on variant-sol L5 (chime at the END). Die faces 1–6 may be shown plainly.
- Shown == said: numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s.
- Math ≥ 48 px, KaTeX rows ≥ 56 px, use `\dfrac` (never `\tfrac`), longest row ends before x ≈ 1880. One equation per
  row: never chain (`10V = 40 + 5(V-1) = 35 + 5V` must be TWO rows).
- Speak/show "8½" as `8\dfrac{1}{2}` (not 8.5). No decimals anywhere.
- Trap cards red `#ef4343`; correct values success `#21c45d`; V in secondary `#7b61ff` everywhere.
- Rule wording on screen must match the voice: "Keep cards at or above the cutoff". A tie (card = V − 1) "can go
  either way": never write "keep exactly when" or "the only best plan".

## Shared visuals
- **Card row**: ten upright cards 1..10, each ~130×180 px, gap 24 px, centered (x from ~145 to ~1775), white with
  dark numbers 64 px, rounded corners. Reused scaled 0.6 at top (y ≈ 140) in solution scenes.
- **Cutoff line**: a vertical dashed purple line between two cards; cards left of it dim to 35% with a small "redraw"
  label; cards right of it get a green outline ("keep").
- **$1 coin**: a gold circle with "$1", used for every paid redraw.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: card row big, center; a small booth banner "Gunner's booth" (the intro is ONE 13-word line) above; the "$1" coin with a looping arrow
labelled "draw again" to the right. Numbers: 1–10 (card faces).

### question, 6 lines
Card row slides up/shrinks; the full prompt card + the choice row (5 chips, A–E, fractions with `\dfrac`) appear on
L1 ("Hi, I'm Vantee.") so the full question AND the choice row are on screen by ~6–8 s.
- L2: highlight "10 cards numbered 1 to 10". L3: highlight "keep it and win that many dollars" and "pay 1 dollar".
- L4: highlight "put the card back" and "as many times as you like". L5: highlight "expected net gain".
- L6: chips pulse one by one as read: 11/2, 20/3, 41/6, 7, 8.

### asked, 1 line
Two definition rows on the right: "net gain = card kept − dollars paid", "expected = average over many games".
No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt + choices visible, calm.

### sol1-rule (chapter "Solution 1: test the cutoffs"), 2 lines
- L1: card row; a "fresh start" loop arrow from the coin back to the row; text "same 10 cards every draw → same plan".
  Numbers: 10.
- L2: the purple cutoff line appears as a generic marker (labelled "cutoff", between NO particular cards: show it
  sliding gently without stopping, or as an abstract diagram with "small cards | big cards"). Rows: "keep: at or above
  the cutoff", "redraw: below it". No specific card number highlighted.

### sol1-six, 6 lines
- L1: cutoff line lands left of card 6. Cards 6–10 green outline, 1–5 dimmed. Numbers: 6, 7, 8, 9, 10.
- L2: bracket over cards 6–10 "5 keepers, each equally likely"; rows `6 + 7 + 8 + 9 + 10 = 40`, then `40 ÷ 5 = 8`
  (two rows). Numbers: 5, 40, 8.
- L3: "picture 10 draws": a strip of ten mini cards 1..10, one of each. Numbers: 10.
- L4: the 5 keeper minis turn green ("ends a game"), the 5 others get a $1 coin each ("paid redraw"). Numbers: 5, 5.
- L5: row `$5 ÷ 5 games = $1 per game`. Numbers: 5, 5, 1.
- L6: row `8 − 1 = 7` (plain, labelled "cutoff 6"), green. Numbers: 8, 1, 7.

### sol1-table, 7 lines
A cutoff table at right (one row per cutoff), columns: cutoff | keepers | avg kept | paid | net. Row "6 | 5 | 8 | 1 | 7"
from sol1-six fills in on L1.
- L1: table appears with row 6. No new numbers.
- L2: row 7 starts: cutoff line moves left of card 7; "4 keepers", "avg 8½". Numbers: 7, 4, 8½.
- L3: ten-draw strip again: 4 keepers green, 6 with a $1 coin. Numbers: 10, 4, 6.
- L4: row `$6 ÷ 4 games = 1\dfrac{1}{2}` (shown `1\dfrac{1}{2}`), then row `8\dfrac{1}{2} − 1\dfrac{1}{2} = 7` and a "tie!" tag
  between rows 6 and 7. Numbers: 6, 4, 1½, 7. (Table columns for draws can show `\dfrac{10}{4}` only if said: it is NOT
  said now, so drop the "draws" column; columns = cutoff | keepers | avg kept | paid | net.)
- L5: rows 8 → net `20/3` and 5 → net `41/6`; their other cells stay blank (only said values are shown). Numbers: 8, 20/3, 5, 41/6.
- L6: remaining rows 1, 2, 3, 4, 9, 10 appear with their net cell as a grey "lower" bar (NO values: they aren't said).
  The lead-in line must not show 7 anywhere new.
- L7: the 7 cells glow green; the D chip ✓, big answer badge "7 dollars". Chime at END of line. Numbers: 7.

### sol2 (chapter "Solution 2: what a fresh start is worth"), 8 lines
Card row at top (scale 0.6), equation rows below/right.
- L1: title tag "too many cutoffs? → one equation". No numbers.
- L2: `V = best expected net gain`; arrow from a redraw back to "START" with a "−$1" coin. Numbers: 1.
- L3: row `redraw is worth V − 1`; rule row "keep a card if it beats V − 1 (a tie: either way)". Numbers: 1.
- L4: cutoff line left of card 6; under cards 6–10 their own values, under cards 1–5 a purple "V − 1" tag each.
  Text "average of all 10 worths = V". Numbers: 6, 10.
- L5: row `10V = 40 + 5(V − 1)`. Numbers: 10, 40, 5, 1.
- L6: row `10V = 35 + 5V` (new row), then row `5V = 35`. Numbers: 35, 5.
- L7: row `V = 7`, then `V − 1 = 6` with a ✓ "= cutoff". Numbers: 7, 1, 6.
- L8: card 6 shown with two arrows "keep: 6" and "redraw: V − 1 = 6", an "=" sign; link back to the "tie!" tag.
  Numbers: 6, 7 (cutoff seven).

### traps (chapter "Common traps"), 4 lines
One red trap card per line, each with its chip:
- L1 A: "average of 1 to 10 = 11/2", "never redraw" (no 55: not said). Numbers: 11/2, 1, 10.
- L2 B: cutoff line left of 8: "keep 8+ → 20/3", "too many $1 redraws" (a pile of coins).
- L3 C: cutoff line left of 5: "keep 5+ → 41/6"; card 5 vs "redraw worth 6": `5 < 6`. Numbers: 5, 6, 41/6.
- L4 E: "average of 6 to 10 = 8" with the $1 coins crossed out "forgot the payments". Numbers: 6, 8.

### variant (chapter "Your turn: a variant"), 2 lines
- L1: a big six-sided die (faces 1–6 shown as a net or six small dice), "Gunner's booth". Numbers: 6.
- L2: "$1 coin → roll again", question text "best expected net gain?". Numbers: 1. No choices.

### try2 (pause, hold 5)
Countdown 5, variant question visible.

### variant-sol, 6 lines
- L1: `reroll is worth V − 1`; faces 3–6 green, 1–2 dimmed ("cutoff 3"). Numbers: 1, 3.
- L2: rows `3 + 4 + 5 + 6 = 18`, then `6V = 18 + 2(V − 1)`. Numbers: 3, 4, 5, 6, 18, 2, 1.
- L3: row `6V = 16 + 2V`, then row `4V = 16`. Numbers: 16, 4.
- L4: lead-in, nothing new.
- L5: `V = 4`, badge "4 dollars", chime at END. Numbers: 4.
- L6: `V − 1 = 3` ✓ "= cutoff"; face 3 gets a "tie" tag; "cutoff 4 works too". Numbers: 3, 4.

### recap (chapter "Recap"), 2 lines
- L1: one sentence card: "A fresh start is always worth the same. Keep what beats it, then solve for it."
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Have fun at the fair!" />`. Exact spoken sign-off:
  "Whenever a game sells you a fresh start, price it before you pay. Have fun at the fair!"

## Thumb (`Thumb` export on `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 10 Practice". Hook (96 px): **"What's Your Best Move?"**. Figure: a fan of card BACKS (no faces: faces 6/7 would hint the answer and tie) and a big gold "$1" coin with a curved "again?" arrow. No answer, no choices, no
cutoff line.

## Title + thumb pairs (picked #1)
1. "Keep the Card or Pay $1 to Redraw? | AMC 10 Expected Value" (58) + "What's Your Best Move?" ← picked
2. "Gunner's Card Game: Keep or Pay $1? | AMC 10 Expected Value" (58) + "Redraw or Stop?"
3. "What Is a Fresh Start Worth? | AMC 10 Expected Value" (52) + "Pay to Try Again?"
4. "Draw, Keep, or Pay to Try Again? | AMC 10 Expected Value" (56) + "Your Best Plan?"
5. "Pay $1 to Redraw: What's It Worth? | AMC 10 Expected Value" + "Keep This Card?"
#1 beats #3: it states the game (searchable "redraw", "$1") in the first 35 chars; #3 is vaguer and its hook is the
method. Query test: "AMC 10 expected value problem", "keep or redraw expected value", "pay to redraw card game"
→ "Expected Value", "AMC 10", "Redraw", "Card" in the title.
