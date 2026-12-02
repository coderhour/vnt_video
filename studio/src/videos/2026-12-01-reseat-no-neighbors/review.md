# Review: 2026-12-01-reseat-no-neighbors (c2-321, answer 14, variant 20)

Math: re-solved blind (brute force 14 / 20); verify.py passes. Every narrated step, both solutions, all four trap
stories and the variant are true as spoken. Every row card in intro→traps was checked token by token and is valid.
Packaging OK: question card + choices at 7.8 s, intro 7.8 s, duration 5:52, chapters match timeline (all ≥ 10 s),
title 60 chars, thumb "Split Them Up?" (no shared word, no answer, reads at phone size), description has
"(Level 5 of 5)", pinned_comment present. No answer leak found (14 only at sol1-rest L6, 20 only at variant-answer L7).
Near-twin 2026-11-15-no-neighbor-digits: different routes (middle chair / glue Bella+Dina vs pickiest digit + pentagon
map), different traps, different visuals (friend tokens, chairs, row cards). No copied scenes.

## Fixes

1. **MUST: variant-answer L5, Cleo's mirror row cards show INVALID rows** (`Composition.tsx` VarAnswer, the two RowCards at
   y=650). `ids={[2, 0, 1, 5, 3]}` = Cleo, Amir, Bella, Faye, Dina: Amir sits by Bella (old neighbors) and Cleo is not in the
   middle; its flip has the same fault. The mirror (Amir↔Dina, Bella↔Cleo) of `c5 = [0,3,1,5,2]` is `[3, 0, 2, 5, 1]`
   = Dina, Amir, Cleo, Faye, Bella (the row the big chairs already show). Fix: card 3 `ids={[3, 0, 2, 5, 1]}`, card 4
   `ids={flip([3, 0, 2, 5, 1])}` (= Bella, Faye, Cleo, Amir, Dina).
2. **MUST: variant-answer row cards ring the wrong seat.** All four RowCards there use `hi={[3, …]}`, so the gold ring sits on
   seat 4 (Faye / Amir), not the middle chair. Everywhere else (sol1) the gold ring = the middle chair, so a kid reads "Faye
   is in the middle" for Bella's case. Fix: `hi={[2, …]}` on all four cards (same start frames).
3. **MUST: variant-answer legend lists Ezra.** `<Legend faye />` renders ids 0–5, so "Ezra" shows in a scene where only Amir,
   Bella, Cleo, Dina and Faye exist. Fix in `Legend`: `const ids = faye ? [0, 1, 2, 3, 5] : [0, 1, 2, 3, 4];`.
4. NICE: traps L5 (B 10): `= 10` arrives at `sum4[3] + 16`, after the line has ended (only in the hold). Start it at
   `sum4[3] + 4` so it lands with the last spoken "two".
5. NICE: sol1-rest label colors: "Dina in the middle: 2" is amber (Cleo's color) → `color={'#e8508c'}` (Dina pink); sol1-amir
   "Ezra in the middle: 4" is violet (Bella's color) → `color={'#3b82f6'}` (Ezra blue).
6. NICE: sol1-amir / sol1-rest case labels ("Amir in the middle", "Cleo in the middle", "Bella in the middle") overlap the green
   ✓ of the first row card under them. Move each label up 14 px (y=516 → 502, y=678 → 664), or shift those cards' ticks.
7. NICE: sol1-amir L2: Bella's hovering token puts her name label on top of the left chair seat. Hold the name until she
   lands, or draw the name below the chair (as for seated tokens).
8. NICE: variant-answer L2: the grey "Amir + Dina" pill has no reason on screen. Add a small muted tag beside it,
   "→ leaves Bella + Cleo", so the ✗ on Bella + Cleo reads as its consequence (no numbers, no answer).

## Fixed
1. done: Cleo mirror cards now `[3,0,2,5,1]` and its flip.
2. done: all four variant row cards ring seat 3 (`hi=[2,…]`).
3. done: Legend with `faye` lists Amir, Bella, Cleo, Dina, Faye only.
4. done: `=10` starts at `sum4[3] + 4`.
5. done: Dina label pink, Ezra label blue.
6. done: case labels moved up 14 px.
7. done: Bella/Dina/Ezra name labels in sol1-amir appear after landing (`nm`).
8. skipped: no room beside the Amir + Dina pill without overlapping the next pill.
No voice change; words.json re-run; no font sizes under 48; stills sheets all read, no FAILED.
