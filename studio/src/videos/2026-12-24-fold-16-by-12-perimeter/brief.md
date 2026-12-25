# 2026-12-24-fold-16-by-12-perimeter (amc_practice_amc8_geometry_template:c1-966)
**Answer:** 46, choice C (index 2). **Variant** (18 by 12, how long is AE): 13.

**Prompt (verbatim):** Rectangle \(ABCD\) has \(AB = 16\) and \(BC = 12\). It is folded so that corner \(A\) lands exactly on corner \(C\). What is the perimeter of the folded shape?
**Choices:** A 31, B 41, C 46, D 51, E 56

**Parent:** 2026-11-17-fold-rectangle-a-to-c (TWIN): 32 by 24, asks the crease length (30). Here every length is half the parent's, and the
question is the OUTLINE, so scene `outline` and most of `sol2` are new. Lines are numbered scene:line from 0.

## Figure (no bank figure), maths coordinates, y up
- **True figure (from sol1 on):** A (0,0), B (16,0), C (16,12), D (0,12). Crease E (12.5, 0) on AB to F (3.5, 12) on CD, green dashed.
  M (8, 6) = middle of AC, G (3.5, 0) = foot of the drop from F. Folded flap: A goes to C, D goes to D' (4.48, 15.36), above the top edge.
  Leave room above the paper for D'. Folded outline, in order: E, B, C, D', F, back to E: 3½, 12, 12, 3½, 15.
- **Off-scale figure (intro, question, asked, try1, Thumb):** draw 20 by 12 units but label the sides 16 and 12, tag "not to scale". Crease E (13.6, 0),
  F (6.4, 12), D' (9.41, 17.65). With either label as a ruler the outline measures about 41 or 51, not the answer (asserted in verify.py).
- Write halves on screen as 12½, 3½, 7½. Never show decimals.

## Scenes
- intro:0 the paper folds (parent intro animation, off-scale figure), the folded outline glows with a "?". No numbers, no diagonals.
- question:0 prompt card + choices all up at once, sides 16 and 12 pulse; :1 fold A onto C; :2 outline glows, "perimeter = ?"; :3 chips pulse; :4 name line.
- asked:0 a dot travels once around the folded outline. No edge lengths, no "5 sides" tag.
- try1:0 pause card, `<Countdown seconds={5}>`, figure + choices.
- sol1 (parent sol1, new numbers) :0 fold, equal ticks from a crease point to A and C; :1 E, AE = x; :2 EC = x, EB = 16 − x;
  :3 triangle EBC, right angle at B, (16 − x)² + 12² = x².
- sol1b (parent sol1b) :0 256 − 32x + x²; :1 12² = 144, strike x² on both sides (never leave a side empty, write 0); :2 32x = 256 + 144 = 400;
  :3 AE = 400/32 = 12½, EB = 3½.
- sol1c (parent sol1c) :0 F on CD, the flat paper makes a half turn; :1 crease lands on itself, E lands on F (AE lands on CF), CF = 12½, DF = 3½; :2 G, AG = 3½;
  :3 GE = 12½ − 3½ = 9, FG = 12; :4 81 + 144 = 225 = 15², EF = 15.
- outline (NEW) the paper folds and stays folded; a pen walks the edge, each piece lights up with its length when said:
  :0 E to B 3½, B to C 12; :1 C to D' 12 (show it as side AD, turned over; label the far end D); :2 D' to F 3½, crease F to E 15;
  :3 running sum 3½ + 12 + 12 + 3½ = 31, then + 15; :4 reveal 46, C.
- sol2 "what the fold changes" (:3 and :5 as in the parent's sol2, the rest new)
  :0 flat paper outlined, 2 × (16 + 12) = 56; :1 fold: AE (now lying along EC) and CF turn red (they end up inside), the crease turns green (new edge);
  :2 flat again, diagonal AC, 256 + 144 = 400, AC = 20; :3 mirror pair, right angle at M; :4 AM = 10; :5 triangles AME and ABC;
  :6 AM / AB = 10/16 = 5/8; :7 ME = 5/8 × 12 = 7½, AE = 5/8 × 20 = 12½; :8 MF = ME, crease 15, AE + CF = 25; :9 56 − 25 + 15 = 46.
- traps, one red card each: :0 E; :1 A (crease flashes); :2 D (diagonal drawn, 31 + 20 = 51); :3 B (half diagonal, 31 + 10 = 41).
- variant:0 rectangle 18 by 12; :1 fold, E on AB, "AE = ?". try2:0 pause. Same as the parent's variant. True crease: E (13, 0), F (5, 12), D' (6.92, 16.62):
  before the reveal draw it 20 by 12 too (E at 13.6) or mark it "not to scale".
- variant-sol:0 AE = EC = x, EB = 18 − x; :1 (18 − x)² + 12² = x²; :2 324 − 36x + 144 = 0, 36x = 468; :3 468 ÷ 36 = ?; :4 reveal AE = 13.
- recap:0 crease and AC cross at M, right angle; :1 folded outline with the crease lit; :2 `<SignOff text="Happy folding!" />`.

## Traps
- A 31: the four paper edges only, crease left out.
- B 41: 31 + 10, half the diagonal used as the crease.
- D 51: 31 + 20, the whole diagonal used as the crease.
- E 56: the flat rectangle's own perimeter.

## Not on screen before
12½ or 3½: sol1b:3. 15: sol1c:4. 31 as a sum: outline:3. 46 as the answer: outline:4. 13: variant-sol:4.

## Thumb
Chip "AMC 8 Practice", hook **"One fold. New perimeter?"**, off-scale paper mid-fold with 16 and 12 and a "?" on the outline. No choices, no 46.
