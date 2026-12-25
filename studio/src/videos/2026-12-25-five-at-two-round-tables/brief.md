# Builder brief: 2026-12-25-five-at-two-round-tables

Question `amc_practice_amc10_counting_template:c1-143` (AMC 10, level 4, counting).
Prompt: Five people sit at two identical round tables. Each table must have at least one person, and a table can hold any number of people. At each table, two seatings are the same if one is a rotation of the other. In how many ways can they sit?
Choices: A 20, B 30, **C 50** (correct, index 2), D 60, E 100. Variant (six people): **274**.
Core trick: split the people into two circles (1+4, 2+3), pin one person per circle, never count a table swap as new.

Contract: `narration.json` (60 lines, `caption_digits: true` + `captions` overrides: if TTS forces a reword, update the matching `captions` key)
and `verify.py` (enumerates every seating, both solutions, the mini pictures below, every wrong choice, the variant).
Line numbers are 0-based within the scene, like `at(scene, i)`. Coordinates are px on 1920×1080, y down. No bank figure.
Hook pattern: **trap-first** (assigned, fits). Sign-off: "You have got this!" (recap L2).

Title: "Seat 5 People at 2 Identical Round Tables | AMC 10 Counting" · **Thumb hook: "Think It's 100?"**
Pairs considered: (1) chosen; (2) "5 People, 2 Round Tables: It's Not 100! | AMC 10 Counting" + "Spin or Swap?" (runner-up);
(3) "When Two Round Tables Are Twins | AMC 10 Counting" + "Same or New?"; (4) "Two Tables, Five Friends, One Trap | AMC 10 Counting" + "Think It's 100?";
(5) "Nobody Saved a Table for You | AMC 10 Counting" + "How Many Ways?". (1) beat (2): it holds all the search words (seat, identical, round tables) and keeps the trap for the thumb.
meta.json's description has a `CHAPTERS` placeholder line: replace it with tts.py's chapter lines.

Related, not duplicates: earlier round-table videos seat everyone at ONE table. Here the new ideas are the split and the identical tables.

## Look (one mapping all video long)
- **People** = round tokens, diameter 96, white initial 52 px, fixed colors: Ava A `#0cc281`, Ben B `#7b61ff`, Cal C `#f59e0b`, Dee D `#0ea5e9`, Eve E `#ec4899`,
  Fay F `#64748b` (variant only; F is never named by the voice, so no name label for her).
- **Table** = plain wooden circle, radius 130, both tables EXACTLY alike: same size, same color, no number, no "left/right" label
  (labels appear in traps L4–L5 only). Tokens sit on a circle of radius 190 around the table's center.
- Main pair of tables: centers **T1 (620, 540)** and **T2 (1300, 540)**.
- Seats start at the top and go clockwise, evenly spaced for the number at that table. Offsets (dx, dy) from the center:
  1 person (0, −190) · 2 people (0, −190), (0, 190) · 3 people (0, −190), (165, 95), (−165, 95) ·
  4 people (0, −190), (190, 0), (0, 190), (−190, 0) · 5 people (0, −190), (181, −59), (112, 154), (−112, 154), (−181, −59).
- Notation in this brief: "ADC|B" = one table with A at the top, then D, then C clockwise; the other table with B alone.
- **Mini picture** = the same drawing at small scale (table radius 34, tokens 44 px on radius 50) in a rounded card 300 × 170, two tables 140 apart.
  Token letters there are too small to be read alone, so mini pictures always show the colors and are never needed to follow a sum.
- Traps red `#ef4343`, correct `#21c45d`. KaTeX rows ≥ 56 px, all numbers ≥ 48 px, stage above y ≈ 860, longest row ends before x ≈ 1880.

## Global rules
- Before sol1-case2 L3, 50 is only a plain choice chip; never highlight C before that line's END. Don't show "÷ 2" next to 100, or "each counted twice", before traps L5.
- 100 is allowed from frame 0 (it is the hook). The ✗ on it doesn't say why.
- No other choice is marked wrong before traps. The case totals 30 and 20 are plain sums there, not linked to chips B and A.
- An empty table is never drawn as a finished seating. While tokens walk in, an empty table is dashed.
- Spinning a table turns all its tokens together, keeping letters upright. Mirror images are DIFFERENT seatings: never show A, C, B as "the same" as A, B, C.
- 274, 144, 90, 40 and the variant's splits never before variant-answer.
- `=` rows are always true; never chain like `5 × 4 = 20 ÷ 2 = 10`. Use two rows.
- Chimes at line END on sol1-case2 L3, sol2-five L2 (soft), variant-answer L6. Quiet tick per countdown second.

## Scenes
**intro** (chapter "The question", 2 lines, ≤ 8 s). Frame 0: both tables with a 2 + 3 seating (T1: A, B; T2: C, D, E), and a big "100" card at (960, 200).
L0: on "It's wrong" a red ✗ stamps on the card. L1: the tables pulse on "Two round tables", then the tokens pop on "five people".

**question** (6). Card with the full prompt at the top (y ≈ 90–400) from the start of L0, choice row A–E dimmed at y = 790, small tables between them (centers (760, 590) and (1160, 590), half scale).
L0: highlight "Five people", "two identical round tables". L1: "at least one person". L2: "same if one is a rotation"; one small table turns by one seat and back to rest.
L3: "how many ways". L4 "Hi, I'm Vantee.": no change. L5: chips light in turn: 20, 30, 50, 60, 100. No red or green.

**asked** (3). Main tables. L0: tokens land at their seats with name labels as each name is said: ABC|DE (T1 has A, B, C). Then the T1 ring glows, with a clockwise arrow for "the order around it".
L1: T1 turns by one seat (120°), a "same" pill; B, C stay A's neighbors on the same sides (thin arcs A→B, B→C, C→A turn with them).
L2: the two groups glide past each other and swap tables (one arcs above, one below), "same" pill.

**try1** pause, `hold: 5`, `<Countdown seconds={5}>`, question and choices visible.

**sol1-splits** (chapter "Solution 1: split the group", 3). L0: five tokens in a row at y = 250, main tables empty and dashed below.
L1: two case cards: "1 + 4" at x = 620 and "2 + 3" at x = 1300, each with its two tables filled by grey tokens.
L2: a "4 + 1" card appears, flips over sideways and lands exactly on "1 + 4". Pill "2 cases".

**sol1-spin** (6). One table, center (560, 500). Right panel x from 960.
L0: A, B, C, D around it with B at the top (B, C, D, A clockwise). L1: it turns until A is on top; a pin drops on A.
L2: B, C, D lift off to a tray; seats after A (right, bottom, left) glow in turn, showing 3, 2, 1 inside them.
L3: right panel `3 \times 2 \times 1 = 6`; six mini one-table pictures: ABCD, ABDC, ACBD, ACDB, ADBC, ADCB. Label "4 people: 6 seatings".
L4: table of three: A pinned, then ABC and ACB side by side. Label "3 people: 2 seatings". L5: A pinned, B across. Label "2 people: 1 seating".
The three labels become a small helper strip at the top right (y ≈ 110) and STAY visible through case 1 and case 2.

**sol1-case1** (2). Main tables. L0: each of A, B, C, D, E takes the lone seat at T1 in turn (5 steps, counter 1…5), the other four at T2. `5` lands in the row.
L1: helper "4 people: 6 seatings" glows; `5 \times 6 = 30`. Left-side total card "1 + 4: 30".

**sol1-case2** (4). L0: pair slots at T1: `5` over the first, `4` over the second. L1: `5 \times 4 = 20`; "A then B" and "B then A" chips merge into one pair {A, B}; new row `20 \div 2 = 10`, "10 pairs".
L2: helpers for 2 people (1) and 3 people (2) glow; `10 \times 1 \times 2 = 20`. Total card "2 + 3: 20".
L3: `30 + 20 = 50`; chip C turns green at line END.

**sol2-idea** (chapter "Solution 2: one at a time", 4). L0: five tokens queue at the door on the left in order A, B, C, D, E; sol1's work is gone.
L1: a demo newcomer (grey "?" token): option 1, slides into a gap of the seated A–B table; option 2, sits at the dashed empty table.
L2: on a table with A, B, C, three "+" marks, one in the gap clockwise after each person; each person links to their own "+" by color.
L3: the newcomer is lifted out, the seats close up, one arrow points back to ONE earlier picture.

**sol2-three** (3). L0: picture A|B, count `1`. L1: C after A: AC|B; C after B: A|BC; count `2`. L2: AB|C joins them; `2 + 1 = 3`.
Three pictures stay as a row (large cards 420 × 230 at y = 330, centers x = 460, 960, 1460).

**sol2-four** (2). L0: under each of the three pictures drop its three children as mini pictures: under AC|B: ADC|B, ACD|B, AC|BD; under A|BC: AD|BC, A|BDC, A|BCD;
under AB|C: ADB|C, ABD|C, AB|CD. Row `3 \times 3 = 9`. L1: two more in a new group "Dee alone": ABC|D, ACB|D; `9 + 2 = 11`.

**sol2-five** (4). L0: the 11 pictures shrink into a stack tagged 11; one of them, ABD|C, shows four "+" marks; `11 \times 4 = 44`.
L1: E alone, with the six four-person pictures from sol1-spin: `6`. L2: `44 + 6 = 50`, with "Solution 1: 50" beside it; both green.
L3: two pills: "small group: list the splits" / "bigger group: one at a time".

**traps** (chapter "Common traps", 6). Choice chips on top, C green; red cards below.
- L0 (A): "2 + 3" card with 20 lit, "1 + 4" card greyed with "30 missing"; ✗ on A. L1 (B): the reverse, 30 lit and "20 missing"; ✗ on B.
- L2 (D): `10 \times 6 = 60`, with the trio's six line orders CDE, CED, DCE, DEC, ECD, EDC as token rows.
- L3: those six fold into two round tables: CDE, DEC, ECD → one; CED, EDC, DCE → the other. Then the "1 + 4" card greyed as missing; ✗ on D.
- L4 (E): the ONLY time the tables get tags "left" and "right": AB|CDE and CDE|AB side by side as if different. `100`.
- L5: the tags drop off, the two pictures slide together into one; `100 \div 2 = 50`; ✗ on E.

**variant** (chapter "Your turn: a variant", 2). L0: six tokens A–F, main tables dashed; "6 people" card. L1: "at least one person at each table", "spins: same". Goal "= ?".
**try2** pause `hold: 5`, `<Countdown seconds={5}>`, the variant card visible. Don't show any split here.

**variant-answer** (8). Three case columns, x = 420, 960, 1500, headed "1 + 5", "2 + 4", "3 + 3", each heading shown on its line; keep every row.
- L0: col 1: five at a table, one pinned: `4 \times 3 \times 2 \times 1 = 24`. L1: `6 \times 24 = 144`.
- L2: col 2: `6 \times 5 = 30`, `30 \div 2 = 15`, then `15 \times 6 = 90` (one seating for the pair, tagged "×1" in grey).
- L3: col 3: `6 \times 5 \times 4 = 120`, `120 \div 6 = 20`. L4: ABC|DEF and DEF|ABC merge into one; `20 \div 2 = 10`. L5: `10 \times 2 \times 2 = 40`.
- L6: the three totals 144, 90, 40 drop into `144 + 90 + 40 = 274`; 274 lands at line END.
- L7: `50 \times 5 + 24 = 274`, with tags "squeeze in" under 50 × 5 and "alone" under 24.

**recap** (chapter "Recap", 3). L0: one table, pin on A, the others fill clockwise. L1: "1 + 4" and "2 + 3" cards, then the tables swap with a "same" pill.
L2: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: "Think It's" / "100?" with "100?" in red.
Figure (right side, about 660 × 660): two identical tables placed diagonally, centers (200, 210) and (460, 460), table radius 95, tokens 84 px on radius 135: A, B at the first;
C, D, E at the second. One curved clockwise arrow around the second table. No answer, no ÷ 2, no "left/right".
