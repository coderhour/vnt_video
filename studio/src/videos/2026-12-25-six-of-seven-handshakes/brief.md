# Builder brief: 2026-12-25-six-of-seven-handshakes

Question `amc_practice_amc10_mock_test_template:c1-984` (AMC 10, level 4, no bank figure).
Prompt: Seven people meet, and some pairs shake hands once. Six of them shook \(1\), \(2\), \(2\), \(3\), \(4\) and \(5\) hands. How many different values are possible for the number of hands the seventh person shook?
Choices A 1 | B 2 | C 3 | D 4 | E 6. **Answer 3 (C)**: the seventh count can be 1, 3 or 5.
Core trick: handshake counts add to an even total, so the seventh is odd (1, 3, 5); then draw a party for each to show it happens.
Variant: six people, five shook 1, 2, 3, 4, 5 → **1** value (only 3). Parity still allows 1, 3, 5, so the kid must draw.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` brute-forces every graph for both questions and asserts the drawings, the "still needs" numbers and the swaps below.
Hook pattern: **trap-first** (as assigned): "the seventh count could be anything".
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />` (pass the scene object to `at`).
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.
Closest existing video (not a duplicate): `2026-12-25-ten-teams-odd-wins` (parity of tournament wins).

Title (58 chars): "Seven People, One Missing Count | AMC 10 Handshake Problem". **Thumb hook: "How Many for Zoe?"**
Pairs considered: (1) the chosen one; (2) "How Many Hands Did the 7th Shake? | AMC 10 Handshake Problem" + "Zoe's Secret?"; (3) "3 or 6? The Missing Handshake Count | AMC 10 Logic" + "Who Shook Whom?"; (4) "The Handshake Puzzle: How Many Counts Fit? | AMC 10 Logic" + "Zoe Lost Count!"; (5) "Can You Find the 7th Handshake Count? | AMC 10 Logic" + "What Did Zoe Do?".
(1) beat (2) because (2) promises one number while the question asks how many are possible.

55 narration lines. Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: known people grey-white nodes with dark text; Zoe purple `#7b61ff` everywhere; finished people green `#0cc281`; new edges of the current line green, older edges dark grey `#5b6470`, 6 px. Red `#ef4343` only for traps and erased edges.
- **Never** show the candidates 1, 3, 5 as a set before `sol1-sum[3]`, never mark any of them ✓ before the last line of its own party scene, and never show the answer 3 or highlight C before `sol1-five[3]`. Reading the choices lights all five chips the same.
- Do not mix up "Zoe's count is 3" with "the answer is 3": Zoe's counts are round purple badges, the answer is a choice chip labelled "3 values · C".
- Variant: no edges, "15" or candidates before `variant-a[0]`; "Zoe 3" not before `variant-a[3]`; "1 value" not before `variant-a[4]`.
- An edge = one handshake. Edges only ever appear or disappear whole, on the words; never leave a half-drawn state on screen at the end of a line.
- Maths and counts ≥ 48 px, stage above y ≈ 860, panel rows end before x ≈ 1860.

## Shared piece: the party ring (left stage)
Node circles radius 54, drawn above the edges. Centres (1920×1080 px, y down), going clockwise from the top. This order has the fewest crossings (2, 2 and 1 in the three parties):

| Person | Letter | Count | x | y |
|---|---|---|---|---|
| Zoe | Z | ? | 560 | 210 |
| Abby | A | 1 | 779 | 315 |
| Bella | L | 2 | 833 | 552 |
| Emma | E | 5 | 681 | 742 |
| Ben | N | 2 | 439 | 742 |
| Dana | D | 4 | 287 | 552 |
| Cody | C | 3 | 341 | 315 |

Inside each node: the person's count, 56 px bold (Zoe "?"). Name outside the ring, 36 px, pushed away from the centre. (The letters in the table are only for the edge lists; do not show L or N. Names go up with the counts: A 1, B 2 and 2, C 3, D 4, E 5.)
In the party scenes each node also has a small dot row just outside it, one empty dot per handshake it needs; a dot fills when an edge lands. All full = node turns green with a ✓. Say on the panel once: "● = one handshake".

Edge sets:
- Party 1 (9 edges, total 18): E–D, E–C, E–L, E–N, E–A | D–C, D–L, D–N | C–Z
- Party 3 (10 edges, total 20): E–D, E–C, E–L, E–N, E–Z | D–C, D–L, D–N | Z–C, Z–A
- Party 5 (11 edges, total 22): E–D, E–C, E–L, E–N, E–Z | Z–D, Z–C, Z–A, Z–L | D–C, D–N

Right panel: x 1040–1860, y 150–820.

## Scenes
**intro** (≤ 8 s). Frame 0: the ring with all seven nodes, counts 5, 4, 3, 2, 2, 1 in place and a purple "?" on Zoe, no names, no edges.
- 0: the six known counts pulse in turn. 1: 0…6 flicker lightly inside the "?" node (all in the same style), then back to "?"; on "trap" a red ring pulses round it.

**question**: the FULL question card and the choice row are up from the first frame (card on the right, the ring small on the left).
- 0 sweeps "Seven people meet, and some pairs shake hands once"; 1 sweeps the six numbers while the matching nodes glow; 2 sweeps "How many different values", then "the seventh person"; 3 lights chips A–E in turn, same neutral style; 4 (name line) nothing new.

**asked**: the full ring.
- 0: names pop on in spoken order (Abby 1, Bella 2, Ben 2, Cody 3, Dana 4, Emma 5).
- 1: Zoe's name and "?"; panel: "How many different counts can Zoe have?" with "different counts" marked.

**try1** (pause): `<Countdown seconds={5}>`, question and choices visible.

**sol1-even** (chapter). Fresh stage: two plain people nodes, no names from the ring.
- 0: an edge joins them; each node's counter goes 0 → 1.
- 1: "+1" and "+1" fly from the two nodes into a total box: "total: 2".
- 2: two more people appear and two more edges land one after another: total 2 → 4 → 6; row "total = 2 × (number of handshakes) → always even".

**sol1-sum**: ring left, panel right.
- 0: "1 + 2 + 2 + 3 + 4 + 5 = 17", tag "odd".
- 1: "17 + Zoe = even"; below "odd + odd = even"; "Zoe is odd".
- 2: a row of seven purple badges 0 1 2 3 4 5 6; the six other nodes glow, "6 other people".
- 3: 0, 2, 4, 6 fade and get a grey strike; 1, 3, 5 stay.
- 4: under each of 1, 3, 5 an empty dashed box "drawing?". These three slots travel along the top of the panel through the next scenes.

**sol1-one**: ring with Zoe = 1, panel shows the slots and the rows "Emma 5", "Dana 4", "Cody 3" as they are used.
- 0: Zoe's "?" becomes a 1 (one dot); Emma glows.
- 1: Emma's five edges, one by one; Abby turns green.
- 2: D–C, D–L, D–N; Dana, Bella and Ben turn green. Dana's first dot was already filled by Emma ("needs three more").
- 3: C–Z; everyone green; slot 1 gets a mini copy of the drawing and ✓.

**sol1-three**: a clean ring, Zoe = 3.
- 0: Emma's edges to Dana, Cody, Bella, Ben, Zoe. 1: D–C, D–L, D–N. 2: Zoe's two empty dots and the one empty dot on Cody and on Abby glow, then Z–C and Z–A; all green; slot 3 ✓.

**sol1-five**: a clean ring, Zoe = 5.
- 0: Emma's edges (as above). 1: Z–D, Z–C, Z–A, Z–L. 2: D–C and D–N; all green; slot 5 ✓.
- 3 (aha beat): the three finished mini drawings enlarge side by side, labelled "Zoe 1", "Zoe 3", "Zoe 5"; then chip **3 values · C**, light confetti, chime at the END of the line.

**sol2-swap** (chapter):
- 0: the three mini drawings; 1 and 3 fade, 5 stays with a question arrow to each.
- 1: the ring with party 5, large; Z–D and Z–L glow; the missing edge D–L is a dashed grey line.
- 2: Z–D and Z–L turn red and vanish together, and D–L is drawn at the same moment (the counts are only true once all three changes are done, so do it in under 0.5 s).
- 3: panel: "Dana 4 − 1 + 1 = 4", "Bella 2 − 1 + 1 = 2", "Zoe 5 − 2 = 3". Zoe's badge 5 → 3. This is exactly party 3.
- 4: Z–E and Z–A glow, dashed E–A (they haven't shaken hands), then the same swap. Zoe 3 → 1. This is exactly party 1.

**sol2-why**:
- 0: chain 5 → 3 → 1 with "−2" on each arrow; "everyone else: same count".
- 1: 0, 2, 4, 6 struck out with "17 + even = odd ✗".
- 2: tip card "One drawing already? Swap to find more."

**traps** (chapter): choice row on top, C green. One card per wrong choice, struck red at the end of its line.
- 0, E: badges 1–6; under 2, 4, 6: "17 + 2 = 19", "17 + 4 = 21", "17 + 6 = 23", all "odd ✗".
- 1, D: "0, 2, 4, 6 → 4 numbers" red; "odd: 1, 3, 5" green.
- 2, B: badges 1, 3 and a crossed-out 5, with "Emma 5, Zoe 5?" beside it.
- 3: the finished mini drawing of party 5, Emma and Zoe both at 5 ✓; the cross over the 5 lifts; B is struck here, not on line 2.
- 4, A: badges 1, 3, 5; only the 1 is boxed, then 3 and 5 light up.

**variant-q** (chapter): a new card: "Six people meet, and some pairs shake hands once. Five of them shook 1, 2, 3, 4 and 5 hands. How many different values are possible for the sixth person's count?" Ring of six, no edges.
Six-ring centres, clockwise from the top: Zoe (560, 210) "?", Abby (802, 350) 1, Emma (802, 630) 5, Ben (560, 770) 2, Dana (318, 630) 4, Cody (318, 350) 3. Bella has gone home. One crossing in the finished drawing.
- 0: the six nodes pop. 1: the five counts light in turn. 2: Zoe's "?" glows.

**try2** (pause): `<Countdown seconds={5}>`, variant card and ring visible.

**variant-a**: final edges E–D, E–C, E–N, E–A, E–Z | D–Z, D–C, D–N | C–Z (9 edges, total 18 = 15 + 3).
- 0: "1 + 2 + 3 + 4 + 5 = 15, odd" → badges 1, 3, 5.
- 1: Emma's five edges; Abby green.
- 2: a small red bar on Abby ("finished"), then D–Z, D–C, D–N; Dana and Ben green.
- 3: C–Z; Cody green; Zoe's three edges glow (to Emma, Dana, Cody) as they are named; Zoe's "?" → 3.
- 4: badges 1 and 5 fade, 3 stays; chip **1 value**, chime at the END of the line.
- 5: small table: "odd or even: 1, 3, 5" then "drawing: only 3".

**recap** (chapter): 0: one handshake with "+1" and "+1", "total = even". 1: two cards "1. Odd or even: cut the list" and "2. Draw: check what's left". 2: `SignOff`. The chapter must last ≥ 10 s after TTS (raise the hold if not).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook in two lines, "How Many" / "for Zoe?", 96 px, "Zoe?" in red. Figure: the seven-node ring, big, counts 5, 4, 3, 2, 2, 1 and a purple "?" node labelled Zoe. No edges, no odd/even hint, no 1-3-5 list, no choices. Check at scale 0.25.
