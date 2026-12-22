# Builder brief: 2026-12-22-couples-never-across

Question `amc_practice_amc10_mock_test_template:c2-146` (AMC 10, level 5). Answer **48 (choice C)**. Variant answer **12**.
Contract: `narration.json` (57 lines) + `verify.py` (runs, asserts). Hook pattern: which is bigger / guess first ("more than 100, or fewer?").
Related older video: `2026-12-01-couples-ten-chairs` (same table, numbered chairs, no across rule, casework, 3120). Do NOT reuse its look
wholesale; this one is about the LOOP and pinning a chair. Use distinct colours/figure styling.

## Thumb hook (title "5 Couples at a Round Table, Never Across | AMC 10 Counting")
Thumb: chip "AMC 10 Practice", hook **"Over 100 Ways?"** (96 px; "100" may be red). Figure: the round table with 10 chairs, 5 men
(purple discs "A B C D E") and 5 women (green discs, "?" on them or empty), with a red dashed "X" chord from one man straight across
and two short red arcs to his neighbours (the three banned spots). No numbers 48/12/24/96/480, no loop drawn solved.

## Global figure
- Round table: centre (560, 450), table radius 230 (soft grey disc), chairs on radius 310, chair discs r = 46.
- Chair k (k = 1..10) at screen angle -90° + 36°·(k-1) (chair 1 at top, increasing CLOCKWISE on screen). Chair number in small grey
  (≥ 32 px OK for chair numbers outside the disc, but chair-number labels next to discs should be ≥ 40 px) just outside each disc (radius 370).
- Across = chair k+5 (mod 10): a straight chord through the centre. Neighbours = k±1.
- Men: purple #7b61ff discs with white initial (A, B, C, D, E = Adam, Ben, Carl, Dan, Eli). Women: green #0cc281 discs with initial
  (A, B, C, D, E = Ava, Bella, Cleo, Dina, Eve). Use a small "♂/♀"-free style: tell them apart only by colour + a name label when first introduced.
- Right panel x 1000–1880 for counts / rows (Tex ≥ 48 px). Stage above y ≈ 860.
- Never show 48 (or "×2 ways" for the wives) before sol1-loop line 3; never show the choice value 48 highlighted before sol1-total line 2.
- Never animate a woman sliding through forbidden chairs: wives appear by fade/pop in their final chair.

## Scenes
- **intro** (frame 0 has the table, men seated alternately, empty women's chairs with faint "?"; one couple Adam/Ava shown with a red
  dashed line between them and a red "✗" on Ava's chair-neighbour/across positions). L1: pulse the gap between partners. L2: big
  "> 100 ?  or  < 100 ?" two-pill "guess" card on the right (no answer).
- **question**: full prompt card (right side or top) with the table still visible small; choices row A 12, B 24, C 48, D 96, E 480 on L4–L5
  (highlight each choice as read). Up by ~8 s.
- **asked**: L1 name line. L2: rotate the whole seated table by one step (36°·2 = 72°, men stay on men's chairs) with a "same seating"
  green "=" between before/after mini tables. L3: for Adam (chair 1): red marks on chairs 2, 10 (sides) and 6 (across, red chord) - "3 chairs off limits".
- **try1**: pause card, Countdown seconds = 5, question visible.
- **sol1-pin**: L1 a pin icon. L2 spin animation until Adam (purple A) lands at chair 1 (top); label "1 way to spin". L3 chair numbers 1–10
  fade in clockwise from Adam.
- **sol1-men**: L1 highlight odd chairs 3,5,7,9 (purple outlines). L2 right panel Tex `4\times3\times2\times1 = 24` (orders). L3 B, C, D, E pop
  into 3, 5, 7, 9 in that order. L4 small note "other orders = same puzzle, new names".
- **sol1-wives**: L1 five green chips for the wives in a row under the right panel (Ava, Bella, Cleo, Dina, Eve), matched letters.
  L2 Ava: red ✗ on chairs 2 and 10 (touch Adam) and 6 (red chord across from chair 1); chairs 4 and 8 glow green. Right panel row
  "Ava: 4 or 8". L3 general rule card "each wife: 5 − 3 = 2 chairs". L4 rows: "Bella: 6 or 10", "Cleo: 2 or 8", "Dina: 4 or 10",
  "Eve: 2 or 6" (each row appears as it is said). Allowed sets (checked in verify.py): A{4,8} B{6,10} C{2,8} D{4,10} E{2,6}.
  (Reasons for the record: Ben@3 bans 2,4,8; Carl@5 bans 4,6,10; Dan@7 bans 6,8,2; Eli@9 bans 8,10,4.)
- **sol1-loop**: THE aha. Draw a bipartite "link" ring: lay out wives and free chairs alternating on a pentagon-ish loop on the right
  (or draw links on the table itself as curved lines from each wife chip to her two chairs). L1: links draw in. L2: trace the loop in
  this exact order, each step lighting up as said: Ava – 4 – Dina – 10 – Bella – 6 – Eve – 2 – Cleo – 8 – back to Ava (closed loop, one colour).
  L3: "1 loop" label; Ava's choice highlighted as the only free decision. L4: filling 1 placed on the table: Ava 4, Dina 10, Bella 6, Eve 2, Cleo 8
  (dominoes falling around the loop). L5: flip to filling 2: Ava 8, Cleo 2, Eve 6, Bella 10, Dina 4; label "2 ways".
- **sol1-total**: L1 Tex `24 \times 2`. L2 `= 48` answer reveal, choice C chip turns green (chime at END of line).
- **sol2-rule**: numbered chairs again (table, no pin needed). L1 arcs from a man to women's chairs at distance 1, 3, 5 (labels "1", "3", "5").
  L2 distance 1 crossed out ("next to"), 5 crossed out ("across"), 3 stays green. L3 two arrows from Adam: "3 clockwise" (to chair 4) and
  "3 counterclockwise" (to chair 8), with a "?" for "own choice?".
- **sol2-chain**: L1 Ava at chair 4 (3 clockwise from Adam at 1); show Dan at chair 7 and his counterclockwise-3 arrow landing on chair 4 (taken).
  L2 Dina's arrow turns clockwise (to chair 10); then the clockwise arrows repeat around the table (all five arrows "+3", same colour).
  L3 two mini tables: "all clockwise" / "all counterclockwise" = 2 ways (same as the 2 loop fillings).
- **sol2-count**: right panel rows, one per line: L1 "men: odd or even chairs → 2"; L2 `5! = 5\times4\times3\times2\times1 = 120`;
  L3 `2 \times 120 \times 2 = 480`; L4 ten small rotated copies of one seating in a ring (all different) "each round seating = 10 numbered";
  L5 `480 \div 10 = 48` with "✓ matches". L6 "when: a distance rule makes everyone move the same way".
- **traps** (red trap cards, the sum on each card):
  L1–L2 E: `2\times120\times2 = 480` "forgot: spins are the same → ÷10".
  L3 B: `1\times120\times2 \div 10 = 24` "forgot the even chairs".
  L4–L5 D: `2\times120\times4 \div 10 = 96` "two loops × 2 ways each" then show the ONE loop visiting all 5 wives (reuse the loop graphic, "1 loop").
  L6 A: `1\times120\times1 \div 10 = 12` "dropped both ×2".
- **variant**: 8-chair table (chairs at -90° + 45°·(k-1), same radii), men purple, women's chairs empty. Prompt card. No answer.
- **try2**: pause card, Countdown seconds = 5.
- **variant-answer**: L1 Adam pinned at 1, Ben 3, Carl 5, Dan 7; Tex `3\times2\times1 = 6`. L2 red chord from chair 1 to chair 5 landing on
  Carl (a man!): "across = a man". L3 Ava: ✗ on 2 and 8, green on 4 and 6. Allowed sets (verify.py): A{4,6} B{6,8} C{2,8} D{2,4}.
  L4 loop trace Ava – 4 – Dina – 2 – Cleo – 8 – Bella – 6 – back to Ava; "1 loop: 2 ways". L5 `6\times2 = 12` (chime at end of line).
- **recap**: L1–L2 key idea card: "2 spots each, 2 people each → loops; each loop: 2 ways" and "spinning doesn't count → pin one person".
  L3 `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

## Notes
- Chair numbering is clockwise on screen; "clockwise" in sol2 means increasing chair numbers. Keep arrows consistent with that.
- Captions use digits (`caption_digits: true`).
