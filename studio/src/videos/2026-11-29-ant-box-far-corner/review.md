# Review: 2026-11-29-ant-box-far-corner (independent, SKILL §8)

**Verdict: 3 MUST + 7 NICE. The maths is correct.**

Math: I solved it blind and got 15 (B). The 9×12 unfolding wins over 16×5 (√281) and 17×4 (√305). The variant 3×5×6 gives 8×6, so 10.
`verify.py` passes, and its brute-force geodesics are 15.0003 and 10.0. Every trap story is true as spoken (21 = three edges;
17 = 5 + 12, and also 13 + 4; 16 = 4 + 12 < √281; 13 = floor diagonal; √185 < 15 for the tunnel). The "185 + 2 × product" rule is exact.
Packaging is fine. Title: 52 chars, hook first, ends "| AMC 8 Geometry", no answer. The thumb hook shares no word with the title. The description has
both link lines and "(Level 5 of 5)". All chapters are ≥ 10 s (shortest: "Your turn" 22 s). pinned_comment is present. Duration is 5:50. The question card and the
choice row are up at 7.4 s, and the intro is 7.4 s. The hook is a real-world setup with no leak, and its wording is distinct in hooks.txt. Main-box rulers: every reading is
between 13.5 and 21.3, none within 1.5 of 15 (checked).

## Fixes

1. **MUST: variant box is off-scale the wrong way (answer leak before try2).** `OBV` in Composition.tsx
   (`L [380,0], H [0,-300], D [230,-150]`) is drawn in the `variant` and `try2` scenes. Measure start → far corner
   with the labelled rulers: 3 + 5 edge sum reads **10.55**, front-face diagonal (6,3) reads **10.50**, top diagonal reads 9.42.
   Both the 3 + 5 ruler (exactly the pair the solution uses) and the front diagonal land within half a unit of the answer.
   verify.py holds the main box to a > 1 margin, and these fail it.
   Fix: `const OBV: BV = { L: [360, 0], H: [0, -200], D: [260, -210] };`. With every ruler (6, 3, 5, 3+5, 6+3, 6+5,
   6+3+5, the three face diagonals), the readings then fall between 8.9 and 12.4, all ≥ 1.07 from 10. Re-check that the `variant` scene
   (`o=[150,760] s=1.2`) still fits left of the VCard (x ≥ 960) and above y 860: the box becomes 744 px wide and 492 px tall at s=1.2, so use
   `o=[110,800] s=1.1` if it crowds. The depth edge now rises a bit more than the height edge (210 vs 200 px), which changes the box's look,
   so re-render the `variant` and `try2` stills and eyeball them. Add the same ruler loop for the variant to `verify.py`, with `nearest != 10 and abs(est-10) > 1`.

2. **MUST: "far corner" chip hides the flag (asked L1–L2).** The chip sits at `x=1240 y=270` (center), and the flag is at
   (1240, 390) with its pole and pennant at y 314–390. On the stills the chip covers the pennant, so the corner being named isn't
   visible. Fix: `<Chip x={1240} y={196} …>far corner</Chip>`, so the chip's bottom (≈ 270) sits clear of the pennant top (314).

3. **MUST: Solution 2 states the "+ 2 × product" rule with no reason (kid jump, sol2 L3).** "Then each one adds an extra:
   two times the product…" comes from (a + b)² = a² + b² + 2ab, which is never shown. L4's 185 + 40 = 225 is a check, not a reason.
   Fix: insert a new line between sol2 L3 and L4:
   `"Why? Cut a nine by nine square into a four square, a five square, and two four by five strips."`
   (caption: "Why? Cut a 9 by 9 square into a 4 square, a 5 square, and two 4 by 5 strips."). On screen, at the right
   (x ≈ 1330–1780, y ≈ 230–680, 50 px/unit), draw a 9×9 square split at 4|5 both ways. Put a 4×4 blue block in the
   bottom-left, a 5×5 amber block in the top-right, and two violet 4×5 strips. Fade each in as its word is spoken, then label the strips
   "4 × 5" each. Fade it out at L4, where the bars take x 1330+. Numbers: 9, 4, 5 (no new totals, so no leak).
   Cost: this needs TTS, a timeline rebuild, and every chapter time after 2:44 in the meta.json description shifts by about 5 s
   (3:38, 4:29, 4:51, 5:27). Lighter option: show the same 9×9 split picture with no new words during the existing L3
   (5.3 s) and hold it into L4. With that option, L4's "185 + 40 = 225" closes the loop (the 12² is already in 185).

4. NICE: **Answer chimes cover the spoken answer.** `<Chime start={L7} />` (sol1-others) and `<Chime start={ans} />`
   (variant-answer) fire on "Fifteen!" / "Ten!" themselves. SKILL §6 says to time the chime to the END of the line. `lineEnd` is already
   defined and unused. brief.md deliberately asked for chimes at line START, so this overrides the brief in favour of SKILL §6.
   It is a judgement call, not a slip. Fix: `<Chime start={lineEnd(scene, 6)} />` and `<Chime start={lineEnd(scene, 3)} />`.

5. NICE: **Traps L1: the green "shorter" ghost is barely seen.** It starts on the word "shorter" (frame 242 of a
   270-frame line) and is cut at `redEnd = L(1)` (280). It's on screen for under 1 s, still half-drawn. Fix: start the green `Path` and the
   "shorter" `Label` at `l(0, 'cutting across')` (frame 196), and set their `end` to `L(1) + 40`. Keep the red edges ending at `L(1)`.

6. NICE: **sol1-unfold L4: the net doesn't show which part is 4 and which is 5.** The voice says "four plus five". The bracket
   holds only "4 + 5 = 9" and the faces are unlabelled. Fix: add `Label`s "4" at (NX + 300, NY + 340) in the teal part
   and "5" at (NX + 300, NY + 95) in the purple part, size 56. Fade them in on "four" / "five" of L4 and keep them through sol1-pyth until `fb - 4`.

7. NICE: **Losing unfoldings are drawn in the winner's green** (sol1-others bands 2 and 3, `Net … diag`, default
   `dcol = GRN`). Fix: `dcol={MET}` on the 16×5 and 17×4 nets, so green stays the 15-path's colour.

8. NICE: **Band 1 clips off the right edge in sol1-others L6–L7.** `Fade … scale={1.06} origin="10% 25%"` pushes
   the 1840-px card's right border past x = 1920. Fix: `origin="50% 25%"` (or scale 1.03).

9. NICE: **Thumb: the "4" label collides with the ant** (ant at `ik={1.7}` sits on the label). Fix: in `Thumb`, pass
   `ik={1.3}`, or move the label further left for the thumb: add a `labelDx` prop, or translate the figure +30 px and shift the "4" label
   −30 px. Also `narration.json`/`script.md` title ("One Ant, One Box: The Shortest Crawl | AMC 8-Style Level 5") differs from
   meta.json's. Align it to the meta title if anything reads it.

10. NICE: **sol1-unfold L2: "The quickest routes cross just two faces" has no reason** (same kid-test standard as item 3).
    Fix (on-screen only, no new words): under the "2 faces" chip, add a small grey note "a 3rd face = a detour", size 48, at
    (480, 400), shown from "just two faces" until L3. Or append to the line ", since a third face only adds a detour" if L2 is re-voiced anyway.
    The caption is at 100 chars already, so then split the line in two.

## Fixed

1. done: `OBV` = L [360,0] H [0,-200] D [260,-210]; verify.py now has the variant ruler loop (passes); variant/try2 stills fit.
2. done: "far corner" chip moved to y=196, the flag is visible.
3. done (full option): new sol2 line "Why? Cut a nine by nine square into a four square, a five square, and two four by five strips." plus 9x9 split picture keyed to its words, faded out at the next line; sol2 indices shifted; re-voiced (check + name_check pass), words.json regenerated, meta.json chapters re-copied (3:47, 4:37, 5:00, 5:35). Duration 5:58.
4. done: chimes at lineEnd of the answer lines.
5. done: green "shorter" ghost starts on "cutting across", ends L(1)+40.
6. done: "4"/"5" face labels in sol1-unfold (on the words) and sol1-pyth (to fb-4).
7. done: losing nets use dcol MET.
8. done: band 1 origin 50% 25%.
9. done: Thumb ik=1.3 (no collision); narration.json title aligned to meta.json.
10. done: grey note "a 3rd face = a detour" under the 2 faces chip (y=436, shown until L3).
