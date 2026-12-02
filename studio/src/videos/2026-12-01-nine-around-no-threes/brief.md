# Builder brief: 2026-12-01-nine-around-no-threes

Question `amc_practice_amc10_counting_template:c5-076`. Answer **C = 864**. Variant (1 to 8 around a circle) answer **72**.
Hook pattern: **surprise** ("Color nine numbers by remainder, and just four circle patterns survive": true, verify.py
asserts exactly 4 colour patterns up to turns). 60 lines (at the cap: do not add lines). `caption_digits: true` plus a
`captions` map. `verify.py` asserts every number below. App-first: `"mp4": "pending"` in meta.json (no full render).
Sign-off: `<SignOff text="Keep that pencil moving!" />` on the last recap line.

## Visual language
- Remainder colours (keep for the WHOLE video): remainder 0 = **gray** `#9ca3af` (fill) / `#6b7280` (stroke),
  remainder 1 = **green** primary `#0cc281`, remainder 2 = **purple** secondary `#7b61ff`. Number tokens = filled
  circles r ≈ 44 px, white Nunito bold 52 px digits. A "colour-only" token = same circle, no digit.
- Banned pair = red `#ef4343` link between two tokens + small red ✕; allowed pair = green `#21c45d` ✓.
- No bank figure. The figure is a ring of 9 spots, equally spaced, spot 0 at the top, going **clockwise** on screen
  (angle = −90° + 40°·k, screen y down). Main ring (left half, leaves the right half for rows):
  centre (560, 470), R = 290: spot0 (560,180), 1 (746,248), 2 (846,420), 3 (811,615), 4 (659,743), 5 (461,743),
  6 (309,615), 7 (274,420), 8 (374,248). Draw a thin light ring line through the spots. Stage stays above y ≈ 860.
- Running example placement (VALID, all 9 neighbour sums 10,4,7,11,13,8,7,13,17 avoid multiples of 3):
  spots 0..8 = **9, 1, 3, 4, 7, 6, 2, 5, 8** → colours G(ray), green, G, green, green, G, purple, purple, purple
  (runs clockwise after 9: green length 1, green length 2, purple length 3). Never show an INVALID placement as if it
  counted; invalid examples only appear with a red ✕.
- Right panel rows at x ≈ 1000–1880, KaTeX ≥ 48 px (`\dfrac` if any fraction).

## Scenes
**intro (L1)** Frame 0: the ring with the example placement 9,1,3,4,7,6,2,5,8 (digits). On "colour … by remainder"
tokens tint to their colours and the digits fade (colour-only tokens). On "just four … patterns survive": the ring
shrinks left and FOUR small colour-only rings (r ≈ 110) appear in a 2×2 grid on the right, each with the long run
of 3 drawn at the same place (spots 1–3), labelled nothing else:
P1 = 0,g,g,g,0,p,0,p,p · P2 = 0,g,g,g,0,p,p,0,p · P3 = 0,p,p,p,0,g,0,g,g · P4 = 0,p,p,p,0,g,g,0,g
(0 = gray, g = green, p = purple, spots 0..8 clockwise). No count shown.

**question (L2–7)** Full question card (prompt verbatim, KaTeX numbers) up by ~8 s, the empty 9-spot ring beside it.
L4: small icon pair "turn ↻ = same" (green) / "mirror ⇋ = different" (purple). L6–7: choice chips A 288, B 432, C 864,
D 1728, E 7776, each lights as read.

**asked (L8–10)** L8 name line. L9: two neighbouring spots on the ring with a "+" bubble between them and the tag
"not a multiple of 3". L10: the example ring rotates 40° one step (same tag "same"), then flips left-right (tag "new").
Use the example placement here, digits shown.

**try1 (L11)** PauseCard, `<Countdown seconds={5}>`, question still visible.

**colors (L12–16)** Nine tokens 1..9 in a row (y ≈ 300), then sorted into three labelled columns as each line is read:
L13 3, 6, 9 → gray, label "remainder 0"; L14 1, 4, 7 → green, "remainder 1"; L15 2, 5, 8 → purple, "remainder 2".
L16: example row "4 + 8 = 12 → 1 + 2 = 3" with the remainders under the numbers (both multiples of 3: the check works).

**rules (L17–19)** A 2×2-ish board of colour pairs:
L17 gray+gray "0 + 0 = 0" red ✕; L18 green+purple "1 + 2 = 3" red ✕; L19 green+green "1 + 1 = 2" ✓,
purple+purple "2 + 2 = 4" ✓, gray+green "0 + 1 = 1" ✓, gray+purple "0 + 2 = 2" ✓. Keep the two ✕ pairs on screen
through the next scene as a small legend (top-right).

**runs (L20–25)** Main ring, colour-only tokens.
- L20: three gray tokens placed at spots 0, 2, 5 (no two touching), the three gaps outlined as arcs = "runs".
- L21: inside the length-2 run, a green next to a purple flashes red ✕, then the run turns all one colour.
- L22: label each run with its length "1", "2", "3" and "1 + 2 + 3 = 6"; note "≥ 1 each" (grays never touch).
- L23: tag "greens: 3 spots", "purples: 3 spots".
- L24: right panel: candidate length sets with ✕: "2, 2, 2" (sums of runs: 2, 4, 6: no 3) ✕;
  "1, 1, 4" (1, 2, 4, 5, 6: no 3) ✕.
- L25: "1, 2, 3" ✓ with "3 = 3" and "1 + 2 = 3" (long run one colour, the two short runs the other).

**pin (L26–33)** — Solution 1.
- L26: the 9 token drops into spot 0 with a pin icon; the ring stops wobbling.
- L27: clockwise arrow from the 9. Right panel: the six orders of run lengths as small strips:
  1-2-3, 1-3-2, 2-1-3, 2-3-1, 3-1-2, 3-2-1, and "3 × 2 × 1 = 6". The ring shows the 1-2-3 order
  (grays at spots 0, 2, 5).
- L28: tokens 3 and 6 swap places on spots 2 and 5 (step between spots, no tween through other spots): "× 2".
- L29: the long run (spots 6–8) toggles green ↔ purple, short runs take the other colour: "× 2".
- L30: 1, 4, 7 fill the green spots (spots 1, 3, 4): "3 × 2 × 1 = 6".
- L31: 2, 5, 8 fill the purple spots (6, 7, 8): "6". The ring now shows exactly the example 9,1,3,4,7,6,2,5,8.
- L32: product row `6 × 2 × 2 × 6 × 6 = 864`, each factor coloured by where it came from (orders / swap / colour /
  greens / purples).
- L33: `<Answer>` C 864, chime at the END of the line. Do not show 864 anywhere before L32.

**patterns (L34–38)** — Solution 2. Colour-only ring.
- L35: the length-3 run glows (landmark), a small flag on it; the ring stops spinning.
- L36: landmark run toggles green / purple: "× 2".
- L37: walk clockwise past the next gray: the next run is length 1 (P1/P3) or length 2 (P2/P4): "× 2".
- L38: the four small rings from the intro return (same 2×2 grid, same patterns): "2 × 2 = 4 patterns".

**fill (L39–42)** One pattern (P1) big; L39 count chips "3 gray, 3 green, 3 purple".
L40: `3! × 3! × 3! = 6 × 6 × 6 = 216` (grays 3, 6, 9; greens 1, 4, 7; purples 2, 5, 8).
L41: `4 × 216 = 864`, green check. L42: small "landmark = free pin" tag.

**traps (L43–50)** Trap cards (red border), one per wrong choice, with its sum on the card:
- E 7776: "9 turns each" ring rotating one step at a time with a ×9 counter (step from spot to spot):
  card `864 × 9 = 7776` (also `36 patterns × 216 = 7776` as the small second row is OK but optional).
- B 432: the example ring and its mirror side by side: example runs clockwise 1-2-3, mirror 3-2-1; tag "never the
  same"; card `864 ÷ 2 = 432`.
- D 1728: card `6 × 2 × 2 × 6 × 6 × 2 = 1728`, the extra "× 2 (direction)" in red, then (L48) the six order strips
  with both 1-2-3 and 3-2-1 highlighted: "already both directions".
- A 288: card `2 × 2 × 2 × 6 × 6 = 288` with the "2 orders" factor red; (L50) "9 pinned + turning the runs =
  dividing twice", "6 → 2 orders".

**variant (L51)** Ring of 8 spots, right half: centre (1400, 470), R = 250: spot0 (1400,220), 1 (1577,293),
2 (1650,470), 3 (1577,647), 4 (1400,720), 5 (1223,647), 6 (1150,470), 7 (1223,293). Prompt card "1 to 8 around a
circle, turns same, mirrors different, no neighbour sum a multiple of 3. How many?" Empty ring.
**try2 (L52)** PauseCard `<Countdown seconds={5}>`, variant still visible.

**variant-sol (L53–57)** L53: grays 3 and 6, two runs. L54: "3 + 3" (1 + 5 and 2 + 4 can't split 3 and 3).
L55: 3 pinned at spot 0, 6 at spot 4 (straight across, 4 steps). L56: the run on spots 1–3 toggles green/purple "× 2",
fill 1, 4, 7 and 2, 5, 8: example ring 3, 1, 4, 7, 6, 2, 5, 8 (sums 4,5,11,13,8,7,13,11: valid).
L57: `2 × 6 × 6 = 72`, chime at line end.

**recap (L58–60)** Three-step strip: "numbers → remainders → pattern → fill", the 4 small rings and "4 × 216".
L60 `<SignOff text="Keep that pencil moving!" />`.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook **"Only 4 Patterns?"** (96 px; "4" in purple), figure: the big 9-spot ring
in remainder colours with digits (the example 9,1,3,4,7,6,2,5,8). No answer, no choices. Title "Nine Numbers in a Circle, No Sum of 3 | AMC 10 Counting" shares no word with the hook.

## Title pairs considered (meta.json)
1. **Nine Numbers in a Circle, No Sum of 3 | AMC 10 Counting** / "Only 4 Patterns?" (chosen)
2. 1 to 9 Around a Circle: Not 7776! | AMC 10 Counting / "Turns Count Once"
3. Neighbors Can't Add to a 3s Multiple | AMC 10 Counting / "Circle Seating?"
4. Color 1 to 9 by Remainder | AMC 10 Counting / "How Many Rings?"
5. Spin It, Don't Flip It: 1 to 9 | AMC 10 Counting / "No Multiple of 3"
Pick 1 beats 2: it states the puzzle with the problem's own numbers and matches the "surprise" hook (four patterns)
instead of a trap-first title; 2's "Not 7776" names a trap the hook doesn't lead with.
Description has a "CHAPTERS" placeholder line for the builder to replace with tts.py's chapter lines.
