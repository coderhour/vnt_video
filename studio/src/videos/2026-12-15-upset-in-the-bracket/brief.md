# Builder brief: 2026-12-15-upset-in-the-bracket

Question `amc_practice_amc10_mock_test_template:c3-028` (AMC 10, level 5). Answer **E, 4/35**. Variant answer **1/3**.
`verify.py` brute-forces all 8! brackets (question and variant) and asserts every number spoken. 60 lines.
Hook pattern: **surprise** (as assigned). Sign-off: `<SignOff text="See you at the next one!" />`.
App-first: meta.json has `"mp4": "pending"`; do NOT render video.mp4.

Title: "Can #4 Win This Tournament? | AMC 10 Probability". Thumb hook: **"One Upset Enough?"** ("Upset" in red).
Why it won: a number from the problem + the word parents search ("tournament"); runner-up "Master 4 Loses to 2 and 3, Yet Wins?" was
longer and lost "tournament" from the title.

## Shared visuals

**Bracket figure** (left stage, y up to 860 is free; keep it above 800). Horizontal bracket, slots on the left, champion on the right:
- 8 slots at x = 160 (chip centre), y = 140 + 82·i for i = 0..7 (y 140, 222, 304, 386 | 468, 550, 632, 714).
- Quarterfinal joins at x = 380 (midpoints y 181, 345, 509, 673), semifinal joins at x = 580 (y 263, 591), final join at x = 780 (y 427), champion box at x = 960, y = 427.
- Column labels above (y = 80, ≥ 40 px): "Quarterfinal", "Semifinal", "Final".
- **Halves**: slots 0–3 = top half, 4–7 = bottom half. Shade them with two very light tints (top `#0cc281` at 8 %, bottom `#7b61ff` at 8 %), label "Half A" / "Half B" only when the halves matter (from sol1-when line 4).
- **Chips**: masters = filled circles r = 34 with the number (48 px, white): M1 green `#0cc281`, M2 purple `#7b61ff`, M3 blue `#3b82f6`, M4 orange `#f59e0b` (the hero). Novices = grey circles with "N".
- Winners advance by sliding their chip along the bracket line to the next join, one match at a time (never all at once). A loser fades to 30 %.

**Beat chart** (right panel, x 1100–1840, y 140–760): the four master chips at the corners of a diamond: M1 top (1470,190), M2 right (1760,450), M3 bottom (1470,710), M4 left (1180,450). Arrows point from winner to loser: 1→2, 1→3, 2→3, 2→4, 3→4 in dark grey `#333`, and 4→1 in **red `#ef4343`, thicker, labelled "upset"**. (The 1→3 and 2→4 arrows are the diagonals: offset them a little so they don't cross at one point that looks like a node.) Below it a small grey line "every master beats every novice".

## Scenes

**intro** (≤ 8 s, figure from frame 0): bracket with all 8 slots, chips M1–M4 + 4 N sitting in a row above it (not placed). Line 0: M4 pulses; red ✕ arrows from M2 and M3 into M4 ("loses to 2 and 3"). Then a trophy icon at the champion box with "?" next to M4. Line 1 "one upset": the red 4→1 arrow flashes. Never show 4/35.

**question**: question card on the right (x ≥ 1060), bracket stays left. Line 1 "Hi, I'm Vantee." (no card change). Lines 2–7 build the card line by line: "8 players, 3 rounds", "random spots", "masters 1–4, 4 novices", "master beats novice; smaller number wins", "**except: 4 beats 1**" (red), "P(master 4 wins) = ?". Full question on screen by ~8–10 s. Lines 8–10: choice row with `<Choices>`: A \dfrac{1}{35}, B \dfrac{2}{35}, C \dfrac{8}{105}, D \dfrac{3}{35}, E \dfrac{4}{35} (each highlighted as read; no answer marked).

**asked**: right panel becomes the **beat chart**. Line 0: "no luck" pill + a dice icon next to the bracket only ("random spots"). Line 1: draw the arrows as they are said: 1→2, 1→3; 2→3; 2→4, 3→4; then the red 4→1.

**try1**: pause card, `<Countdown seconds={5}>`, question card + choices visible.

**sol1-who** (chapter): beat chart stays. Line 0: M2 glows, "who beats 2?". Line 1: N, M3, M4 each get a grey ✕; M1 gets a green ✓ (arrow 1→2 thickens). Line 2: M1 glows, only the red 4→1 arrow lights. Line 3: caption card "4 must meet 1. When?" with three round chips "Round 1? Round 2? Final?".

**sol1-when** (one example bracket per case; play each match as the voice says it):
- Line 0 (round 1): slots 0 = M4, 1 = M1, 2 = N, 3 = M3, 4 = M2, 5–7 = N. Play QF 0–1: M4 beats M1 (red flash). Then M2's chip gets a green "unbeatable" glow; fast-forward: M3 beats N then M4 in half A, M2 wins half B, M2 beats M3 in the final → M2 at the champion box. Stamp "Round 1 ✕".
- Lines 1–3 (round 2): slots 0 = M4, 1 = N, 2 = M1, 3 = M3, 6 = M2, others N. Line 1: QFs play: M4 beats N, M1 beats M3. Line 2: SF M4 beats M1; label "1 removed only M3". Line 3: M2 still alive in half B, wins it and the final → "Round 2 ✕". (Say/show at most one of 2, 3 is gone; the survivor is never beatable once 1 is out.)
- Line 4: "Final ✓": M4 and M1 in opposite halves; shade the halves now, label "Half A" (M4's) / "Half B".
- Line 5: put M2 into half A next to M4 (slot 2): arrow shows M4 would have to face M2 → red ✕; then swap M2 for M3 → ✕ too.
- Line 6: big claim card: "1, 2, 3 all in the other half". Slots: 0 = M4, 1–3 = N; 4 = M1, 5 = N, 6 = M2, 7 = M3.
- Line 7: play it: half B: M1 beats N, M2 beats M3, M1 beats M2; half A: M4 beats N, M4 beats N; final: M4 beats M1 with the red upset flash, M4 to the champion box (small confetti OK, it is not the answer reveal).

**sol1-count**: clear the chips; keep the empty bracket with M4 fixed in slot 0. Line 0: the 7 empty slots get faint numbers; the 4 half-B slots outline in green, the 3 half-A slots in grey. Lines 1–3: drop M1, then M2, then M3, one at a time, into half B; the remaining good slots count down 4 → 3 → 2 and the free slots 7 → 6 → 5. Right panel rows build: \dfrac{4}{7}, \times\dfrac{3}{6}, \times\dfrac{2}{5}. Line 4: full product row \dfrac{4}{7}\times\dfrac{3}{6}\times\dfrac{2}{5}. Line 5: = \dfrac{24}{210} = \dfrac{4}{35}; `Answer` badge "E: 4/35" with chime at the END of line 5 (this is the reveal and the one strong motion beat).

**sol2** (chapter): M4 in slot 0, its 3 halfmate slots (1–3) outlined. Line 1: 7 other chips in a pool (M1, M2, M3, N×4); 3 of them fly into slots 1–3 as an example group. Line 2: row \dbinom{7}{3}=\dfrac{7\cdot6\cdot5}{3\cdot2\cdot1}=35. Line 3: example groups flash: {N, N, M2} ✕, {N, N, N} ✓. Line 4: the 4 novices N_a..N_d in a row; show the 4 groups by dimming one novice at a time (4 groups, a ×4 counter), row \dbinom{4}{3}=4. Line 5: \dfrac{4}{35} with a green ✓ "same answer". Line 6: small tip card "one small group → count the group".

**traps** (chapter): one red trap card per choice, each with its sum:
- A: \dfrac{1}{35} — "only 1 good group" vs "4 groups (leave out N_a, N_b, N_c or N_d)" → \dfrac{4}{35}.
- B (lines 1–2): \dfrac{4}{70}=\dfrac{2}{35}; "\dbinom{8}{4}=70 picks from all 8"; then "M4 is already placed: \dbinom{7}{3}=35".
- C (lines 3–5): \dfrac{4}{35}\times\dfrac{2}{3}=\dfrac{8}{105}; then half B with M1, M2, M3 + N: M1 wins it every time (no dice, a green "always").
- D (line 6): \dfrac{3}{35} — "3 groups" crossed, "4 groups".

**variant** (chapter): new beat chart, 3 chips: M1 top, M2 bottom-right, M3 bottom-left; arrows 1→2, 2→3 grey, **3→1 red "upset"** (a loop). Bracket with 3 masters + 5 N. Question card: "P(master 3 wins) = ?".

**try2**: pause card, `<Countdown seconds={5}>`, variant card visible.

**var-sol**: M3 fixed in slot 0 (its QF partner slot 1, the other quarterfinal of its half = slots 2–3, other half = slots 4–7). Line 0: highlight 1→2 and 3→1 arrows. Line 1: rule card. Line 2: M1 and M2 into half B (example slots 4, 6), row 4\times3=12. Line 3: M1 and M2 into slots 2–3, row 2\times1=2. Line 4: play it: M1 beats M2 (QF), M3 beats N (QF), M3 beats M1 (SF), M3 then beats a novice in the final. Line 5: row \dfrac{12+2}{7\times6}=\dfrac{14}{42}=\dfrac{1}{3}, green badge.

**recap** (chapter): two short rule cards: "Who can knock out each strong player?" and "Count where they must land: one at a time, or as a group". Last line: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Global rules
- Never show 4/35 marked as correct (or "E" highlighted) before sol1-count line 5. The choice row in question/try1 shows 4/35 only as one of five choices.
- Never show 1/3 before var-sol line 5.
- Every match result must follow the beat rules (smaller number wins, except 4 beats 1; master beats novice). In the variant: 1 beats 2, 2 beats 3, 3 beats 1.
- Probability rows with fractions use `\dfrac`, ≥ 48 px. Keep the right panel rows short; the longest is \dfrac{4}{7}\times\dfrac{3}{6}\times\dfrac{2}{5}.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "One Upset Enough?" at 96 px ("Upset" in red `#ef4343`). Figure: the big empty 8-slot bracket with a trophy at the champion spot; the M4 orange chip next to the trophy with a "?"; above the bracket the four master chips with the red curved arrow 4→1. No numbers other than the chip numbers, no answer, no choices.
