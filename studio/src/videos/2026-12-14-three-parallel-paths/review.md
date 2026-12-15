# Review: 2026-12-14-three-parallel-paths

Math: re-solved blind: AD/AB = 2/3 → CE = 1/3 CA → CF = 1/3 CB → BF = 2/3 BC → BG = 2/3·27 = 18 → AG = 9 → DG = 9. Sol 2
(parallelogram AGFE, EF = 1/3·27 = 9) and every trap story (18 = BG, 12 = 2/3·18, 6 = 1/3·18, 3 = 1/3·DB) true as spoken.
Variant 15/24 = 5/8 → BG = 15, AG = 9, DG = 6 correct. `verify.py`: ALL OK (pre-pause ruler DG ≈ 4.3 / 5.0, variant 3.8).
Packaging: intro 7.2 s, card + chips at 7.2 s, title 59 chars, chapters all ≥ 10 s and match timeline, pinned comment ok,
duration 5:24, "Maeve" unique. Builder worry ("9" for AG/DB before the reveal): AG = 9 is a spoken step after the pause, not a
leak; the real early-9 problem is the to-scale figure (item 1).

1. **MUST** sol1-de L1 → sol1-fg L4 (Composition `SolDE` / `SolEF` / `SolFG`): from "redrawn to scale" on, the red "?" bracket
   D–G sits right beside the purple "18" bracket A–D on the to-scale figure and is visibly exactly half of it, so DG reads as 9
   for ~60 s before the reveal (sol1-fg L6). Fix: don't draw the "?" D–G bracket in sol1-de and sol1-ef; in `SolFG` change
   `<Br P={p.G} Q={p.D} … color={RED} start={0} end={L5} label="?" />` to `start={l(4, 'subtract')}` (it then shows only on L5
   "Subtract, and the gap DG is…" and turns green on L6 as now).
2. **MUST** Thumb: the grey bar runs straight through its own "27" label, and 27 / 18 / "?" / red bracket / G are stacked in a
   ~150 px strip: a smear at phone size (builder's note confirmed). Fix: drop the 27 bar and the 18 bracket from the thumb; keep
   only the red D–G bracket with its "?" at ≥ 120 px, placed outside AB left of the D–G gap, and the hook. (Numbers aren't
   needed on the thumb; if you keep "27", put its label left of its bar, not on it.)
3. **MUST** traps L4: the D–B bracket label "9" is ~24 px. Fix: same size as the L1 "18" bracket label (≥ 56 px), offset
   left of the bracket.
4. **MUST** recap L1: the diagram puts single ticks on both upper pieces and double ticks on both lower pieces. Tick marks mean
   "equal lengths", so it claims AD-piece = AE-piece, which is false (the rule is same *fraction*). Fix: no ticks; color the two
   upper pieces green and the two lower pieces amber (thick 8 px strokes over the sides) and add the 52 px note
   "same split on both sides" under the triangle (no numbers).
5. **NICE** try1 pause card: the figure is a ~400 px thumbnail whose 27/18/letters render at ~20 px. Fix: figure at x 60–820,
   y 300–860 (labels ≥ 48 px), prompt card + chips above/right of it, countdown stays right.
6. **NICE** traps L2/L3: the red strike runs through the middle of `2/3 × 18 = 12` / `1/3 × 18 = 6`, so the digits can't be
   read. Fix: draw the row in red, unstruck, and put a red ✗ after it. L4 card shows `1/3 × 9` with no result: make it
   `1/3 × 9 = 3` in the same style as the others.
7. **NICE** recap L2: text says `BG = AD` but only the BG bracket is drawn. Fix: add the A–D bracket in the same purple at the
   outer offset (`O3`), labelled "AD", so both lengths are visibly equal.
8. **NICE** near-twin wording: sol1-de L2–L3 "triangle A D E is a shrunk copy of triangle A B C." / "How much smaller?" copies
   centroid-parallel's `ef` scene ("triangle A E F is a shrunk copy of A B C. | How much smaller?"). Fix L3 text: "What
   fraction? A D is eighteen out of twenty-seven. That's two thirds." (re-voice one line).
9. **NICE** hook: "zigzags" is already in 2 hooks (Pip the frog, Kenji's code) and "garden path" in Mateo's. Optional
   replacement (12 words): "Maeve walks three legs, each parallel to a side. Where does she stop?"
10. **NICE** variant-answer L5: the confetti renders as a tight clump at x ≈ 1810, y ≈ 750 beside `DG = 6`. Fix: use the
    sol1-fg placement (`x={1700} y={650}`) shifted below the row, or drop it.

## Fixed
1. done: no "?" D-G bracket in sol1-de / sol1-ef (`skipQ`); in SolFG it starts at "subtract".
2. done: Thumb now only the red D-G bracket, "?" at 230 (viewBox units), G; no 27 / 18.
3. done: traps L4 "9" label offset left (lo=50; label is 56 px).
4. done: recap L1 ticks removed; upper pieces green, lower amber, note "same split on both sides" (right column, not under the triangle: the caption bar covers that spot).
5. done: try1 figure scaled 0.8 (labels >= 48 px at 1080p), card top right, choices above figure, countdown right.
6. done: trap rows in red, no strike, red check mark at the card's lower right; L4 row already shows "= 3" after "nine".
7. done: recap L2 A-D bracket added at O3, labelled AD.
8. done: sol1-de L2 "What fraction? A D is eighteen out of twenty-seven. That's two thirds." (caption key updated).
9. done: hook "Maeve walks three legs, each parallel to a side. Where does she stop?" (cues, on-screen text updated).
10. done: variant-answer confetti moved to y=760.
Voice: tts --check all match, name_check ok, words.json rebuilt, meta chapters updated (duration 5:22).
