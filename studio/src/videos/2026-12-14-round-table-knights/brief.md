# Build brief: 2026-12-14-round-table-knights

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-791` (difficulty 5). Answer **6** (choice D,
index 3). Variant (eleven seats, same sentence) answer **7**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (same topic, different problem):** `2026-11-16-knights-liars-line` (eleven in a LINE, "at most k knights") and
`2026-11-29-knights-liars-clues` (four named people). Keep visuals different: no numbered line of people, no
truth-table grid. This video is a ROUND TABLE seen from above with seat tokens.

Bank prompt (verbatim on the question card): "Nine people sit around a round table. Each is either a knight, who always
tells the truth, or a liar, who always lies. Each person says, "At least one of my two neighbors is a liar." What is the
largest possible number of knights?"
Choices (in this order): A 3, B 4, C 5, D 6, E 7.

Hook pattern: **guess-first** (assigned "guess-first / which is bigger"; used the guess-first half). Intro: "Fintan's nine
guests all say a liar sits beside them. Guess the most knights!" (14 words). Fintan is the host and is NOT drawn at the
table (nine seats only). No size claim, no choice ruled out, no method named.

## Global rules
- **Full question card AND the choice row on screen by ~8 s** (by question L1 at the latest; intro is one short line).
- Before sol1-check L4 nothing on screen marks any seat as knight or liar: all nine tokens are neutral grey "?" (an
  arrangement would leak the answer). The pause card shows the grey table + question + choices.
- Never show 6, a ✓ on the D chip, or "KKL" colouring of all nine seats before sol1-check L4 (the seating may build up on
  L4, the ✓ only on L7). "K ≤ 6" first appears on sol2 L7.
- Never show the variant answer 7, "3K ≤ 22", 21/24 or the 11-seat filled seating before variant-answer. The variant and
  try2 cards show only the variant question and a grey 11-seat table (no choices).
- Shown == said: the numbers listed per line are the full set of new numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Never chain equations (`K ≤ 2(9 − K) = 18 − 2K`
  is fine as ONE equality inside an inequality; don't append "→ 3K ≤ 18" on the same row, use a new row).
  No `\tfrac`.
- Trap cards use error red `#ef4343`; correct things success `#21c45d`.
- Answer reveals (sol1-check L7, variant-answer L6): chime at the END of the line.
- Choice letters A–E are only used on the choice chips and in "Choice X" lines. The variable is **K** (knights), styled
  italic `#7b61ff` in equations. Seat tokens use icons, not the letters K/L, to avoid mixing with the variable K:
  knight = green `#0cc281` disc with a white shield glyph; liar = red `#ef4343` disc with a white "✗"-mouth / crossed
  speech-bubble glyph (any simple, readable icon; keep both ≥ 90 px). Legend chips "knight" / "liar" top-right when used.

## Shared figure: the round table (no lengths, nothing to scale)
Table = pale wood-tone disc, centre (620, 470), radius 230 (left half of the stage; right half x 1080–1880 is the
equation / rule panel). Nine seat tokens, radius 58, on a circle of radius 330 around the centre, seat i at angle
−90° + 40°·i (seat 0 at top, clockwise). Neutral token = grey `#cfd4da` with "?" (64 px).
There are no lengths, areas or rulers, so there is no off-scale concern; just keep the nine seats evenly spaced (an
uneven gap reads as "these two sit apart").
Variant table: same centre/radii, eleven seats at −90° + (360/11)°·i.
Neighbor highlight: a soft arc connecting seat i to seats i−1 and i+1 (two short curved arrows along the seat circle).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 9-seat table, centred (centre (960, 450), scale 1.1), all seats grey "?". On "say a liar sits beside them"
small speech bubbles "A liar's beside me!" pop from 3 seats (staggered, not all nine: clutter). A "Guess first!" pill on
"Guess the most knights". Numbers: 9.

### question, 6 lines
Table slides left to its shared spot (centre (620, 470), scale 0.85). Full prompt card on the right (x 1080–1880) appears
on L1, with the five choice chips A 3 · B 4 · C 5 · D 6 · E 7 under it (all visible by ~8 s; chips can pulse as L5 reads
them). Highlights in the card:
- L1: "Nine people … round table". Numbers: 9.
- L2: "knight … always tells the truth" (green), "liar … always lies" (red).
- L3: the quoted sentence. Every seat shows a tiny speech bubble icon (no text) for a beat.
- L4: "largest possible number of knights" (the goal) underlined.
- L5: chips pulse 3, 4, 5, 6, 7 in turn. Numbers: 3, 4, 5, 6, 7.
- L6 "Hi, I'm Vantee.": nothing new.

### asked, 1 line
Right panel "What we know": row 1 "Each seat: knight or liar"; row 2 "Goal: as many knights as possible". Each seat gets a
little split token (half green / half red, "?") for a moment, then back to grey. No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the grey table + prompt card + choices still visible, calm.

### sol1-rules (chapter "Solution 1: decode, then check"), 4 lines
Zoom on a 3-seat arc of the table (or draw three tokens in a row bent along an arc), right panel builds two rule cards.
- L1: one token turns knight (green); its sentence bubble "At least one neighbor is a liar" turns green "TRUE".
- L2: its two neighbors get "?"; one of them turns red (liar). Rule card 1 (green border): "Every knight sits next to a
  liar". Numbers: none ("one liar" may show as the red token, no digit needed).
- L3: a different token turns liar (red); its bubble turns red "FALSE". Under it: "opposite: no liar next to me".
- L4: both its neighbors turn green. Rule card 2 (red border): "A liar's neighbors are both knights → liars never sit
  together". Show two adjacent red tokens crossed out in a small inset. These two rule cards stay on the right panel
  (small) through sol1-check.

### sol1-check, 7 lines
Back to the full 9-seat table, all grey.
- L1: big tag "Try 7 knights?" Two seats turn red (place them at seats 0 and 4 — far apart), the other 7 green. Each red
  token shows its two neighbor arcs. Numbers: 7, 2 (and "2 neighbors each": 2).
- L2: the ≤ 4 knights touching a liar get a liar-touch halo; the 3 others get a red "no liar next to me" ring.
  Row: "2 × 2 = 4 knights next to a liar" then "7 − 4 = 3 with none" (two rows). Numbers: 4, 3 (and 2, 7 already shown).
- L3: those 3 tokens flash red outline "lying!"; tag "7 ✗". Small note "8, 9 knights: even fewer liars ✗". Numbers: 3, 7
  (8 and 9 may appear in the small note as "more knights").
- L4: reset to grey; tag "Try 6 knights, 3 liars". Seats fill one by one in the order seat 0,1,2,…,8 as knight, knight,
  liar ×3 (liars at seats 2, 5, 8). Numbers: 6, 3.
- L5: each liar's neighbor arcs (both green), each knight's liar arc; all nine tokens get a small ✓. Numbers: none new.
- L6: lead-in "So the largest number of knights is…" — show nothing new (no 6 yet beyond the tag).
- L7: big answer badge "6 knights" + the D chip turns green with ✓ (strong motion beat; chime at line END). Numbers: 6.

### sol2 (chapter "Solution 2: groups between liars"), 8 lines
Table with the 6-knight seating faded to 40% on the left; equation panel on the right.
- L1: title "Prove nothing beats 6" small. Numbers: 6 (already known, it's past the reveal).
- L2: clear the seating to grey; place 3 liars (seats 2, 5, 8 again) and draw a bracket arc over each knight group between
  liars ("group"). Numbers: none.
- L3: inset: a group of three knights K K K between two liars; the middle one glows with a red ring "no liar beside me".
  Numbers: 3.
- L4: rows "each group ≤ 2 knights" then "knights ≤ 2 × liars". Numbers: 2.
- L5: row "knights = K, liars = 9 − K". Numbers: 9.
- L6: row `K ≤ 2(9 − K) = 18 − 2K`. Numbers: 2, 9, 18.
- L7: new row `3K ≤ 18`, then new row `K ≤ 6` (green box). Numbers: 3, 18, 6.
- L8: side card "99 seats → at most 66 knights" with a tiny "knight, knight, liar × 33" strip of icons (no "33" label:
  it isn't said). Numbers: 99, 66.

### traps (chapter "Common traps"), 7 lines
Five trap cards in a 2+3 grid or one at a time beside the table; each card in red with the choice letter + value.
- L1: card "E · 7: liars apart only". Table shows the 7-knight seating from sol1 (liars seats 0, 4). Numbers: 7.
- L2: same picture as sol1-check L2: 4 halos, 3 red rings. Numbers: 2, 4, 3.
- L3: card "C · 5: alternate". Seats fill knight, liar, knight, liar… from seat 0 to seat 8 (seat 8 knight sits next to
  seat 0 knight). Numbers: 5.
- L4: all ✓ (it IS valid), then a counter "liars: 4" vs "3 are enough". Numbers: 4, 3.
- L5: card "B · 4: most liars". Same alternating picture, liars glow. Numbers: 4.
- L6: card "A · 3: liars in the best seating". Show the 6-knight seating; liars glow. Numbers: 3.
- L7: card "3 or 4 knights → 5 or 6 liars → impossible". Try placing 5 red tokens one by one around 9 seats keeping
  gaps; the 5th has nowhere to go (it lands next to a red, both flash ✗). Numbers: 3, 4, 9, 5.

### variant (chapter "Your turn: eleven seats"), 3 lines
Grey 11-seat table left, question card right (no choices).
- L1: "Eleven people sit around a round table." Numbers: 11.
- L2: the quoted sentence; tiny bubble icons on seats.
- L3: "What is the largest possible number of knights?" (goal underlined).

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, variant card + grey 11-seat table visible.

### variant-answer (chapter "Eleven seats: the answer"), 6 lines
- L1: rows "knights ≤ 2 × liars", "liars = 11 − K". Numbers: 2, 11.
- L2: row `K ≤ 22 − 2K`, new row `3K ≤ 22`. Numbers: 22, 2, 3.
- L3: rows `3 × 7 = 21 ≤ 22` (green), `3 × 8 = 24 > 22` (red), then `K ≤ 7`. Numbers: 3, 7, 21, 8, 24.
  (7 appears here as the bound; the big badge waits for L6.)
- L4: fill the 11 seats: liars at seats 2, 5, 8, 10; group brackets labelled 2, 2, 2, 1; all ✓. Numbers: 4, 2, 1.
- L5: lead-in, nothing new.
- L6: badge "7 knights" (green), chime at line END. Numbers: 7.

### recap (chapter "Recap"), 2 lines
- L1: two rule cards side by side (from sol1-rules: "every knight next to a liar", "liars never together") → arrow →
  the KKL pattern ring. Text "sentence → seating rule → biggest pattern".
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Try it at your next family dinner, and see you at the next round table!" />`

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Liar Beside Me?"** with "Liar" in red `#ef4343`. Figure: the 9-seat round table,
big, all seats grey "?" with 3–4 speech bubbles (no text or "!" only). NO knights/liars colouring (would show the answer),
no choice row, no captions.

## Title + thumb hook (5 pairs, picked #1)
1. "Round Table of 9: How Many Knights Fit? | AMC 8 Logic Puzzle" (60) + "Liar Beside Me?"  ← picked
2. "\"A Liar Sits Next to Me\": Most Knights? | AMC 8 Logic Puzzle" (60) + "9 Seats. Who's Who?"
3. "9 at a Round Table: Most Knights Possible? | AMC 8 Logic" (56) + "Everyone Blames!"
4. "Knights and Liars Around 9 Seats: Max Knights? | AMC 8 Logic" (60) + "Who's Lying?" (used by older videos)
5. "Everyone Blames a Neighbor: Most Knights? | AMC 8 Logic" (55) + "Round Table Puzzle"
#1 beat #2: the number 9 and "Round Table" lead (search words "round table" + "knights"), and its thumb hook shares no word
with it; #2 spends its first 25 chars on a quote and repeats "liar" with any natural thumb.
Query test: "AMC 8 knights and liars" (title Knights + description line 1 "knights … liars"), "knights and liars round
table" (title), "AMC 8 logic puzzle" (title).
