# Build brief: 2026-12-24-halving-lines-meet-outside

Question `amc_practice_amc8_mixed_template:c1-625` (AMC 8-style, Level 4).
Answer **34** (choice B, index 1). Variant (angle E = 27, find angle A) answer **54**.
Prompt (verbatim): "In triangle \(ABC\), \(\angle A = 68^\circ\). Side \(BC\) is extended to \(F\). The line that cuts \(\angle ABC\) in half and the line that cuts \(\angle ACF\) in half meet at \(E\). What is the value of \(x\)?"
Choices: 22, 34, 56, 68, 112. The bank figure marks x at angle BEC.
TWIN of **2026-12-24-bisectors-meet-at-e** (same problem with 64° and letter D; NOT the "nearest" 2026-11-19-angle-chase-44).
Reuse its scenes try1, sol1-tool, sol1-small, sol1-big with D -> F, 64 -> 68, and this figure. sol2, variant and recap are new.

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based within a scene. `caption_digits` is on.
- Colours: primary #0cc281, secondary #7b61ff, traps #ef4343, correct #21c45d, text #333. Numbers >= 48 px, KaTeX rows >= 56 px, stage above y = 860.
- The prompt card and the choice row appear together at the start of `question`, so the full question is up by about 8 s.
- Point letters A-E are not choice letters A-E: on "Choice A" light the CHIP, never the point.
- Answer reveals are their own line: the number appears (chime, one strong beat) at the END of that line.

## Figure (OFF scale, coordinates from verify.py section 5)
A (449,322), B (140,780), C (580,780), F (840,780), E (874,390); crossing point G (522,577), sol2 only. Drawn A = 50°, B = 56°, x = 25° (nearest choice 22, not 34).
- Always: base line B-C extended (thinner) to F; sides AB, AC; the two halving lines B-E and C-E in purple.
- Equal halves: one small arc on each half at B, a double arc on each half at C (ACE and ECF). Each arc stops 14 px short of the halving line, so the halves don't join. The sol1-tool triangle uses the same points as this figure. Mark x at E between EB and EC.
Label "68°" at A. Note "Not to scale" from the question card on.
Variant figure: A (431,499), B (140,780), C (580,780), F (840,780), E (721,545); label "27°" at E, "?" at A.

## Scenes
- intro: triangle still, then the two purple lines shoot out from B and C and meet at E; "?" there.
- question: L2 light 68°. L3 grow C-F, light angle ACF. L4 the two halving lines in turn, dot at E. L5 light angle BEC, "x" at E. L6 chips as read.
- asked: L1 68° stays, "?" at B and at C. L2 the arcs at B, then at C; pulse the note.
- sol1-*: as in the sibling, but "neighbor" is boxed in both rows (not struck), and the row "∠ECF = p + x" stays up into sol1-big L1-L2. Half of 68° is written 68°/2 (unworked). sol1-big L5 reveals x = 34°, chip B green.
- sol2: L1 dot and letter G where BE crosses AC. L2 tint triangle ABG green and ECG purple. L3 the two opposite arcs at G. L4 card "180° each, same angle at G, so the other two have the same sum".
  L5 labels 68° and p in ABG; x at E and an arc on ACE in ECG. L6 ACE and ECF flash together, both get "p + x". L7 row "68 + p = x + p + x", p fades on both sides, "2x = 68", "x = 34". L8 bow tie icon.
- traps: the four chips stack up, each struck when its line says why; E's row reads "180° − 68° = ∠B + ∠C". L1 chip D. L2 chip E, 180 − 68 = 112. L3 chip C, 112 ÷ 2 = 56. L4 INSIDE halves at B and C in red, then the real line C-E in green. L5 chip A, 90 − 68 = 22.
- variant, try2: variant figure, "∠E = 27°, ∠A = ?", no choices.
- variant-answer: L1 row "∠ECF = p + 27°". L2 row "∠ACF = 2p + 2 × 27°". L3 row "∠ACF = 2p + ∠A" lined up under it, 2p fades. L4 reveal 54°. L5 check 54 ÷ 2 = 27.
- recap: L1 small and big triangle pulse in turn. L2 p fades, A stays lit. L3 `<SignOff text="Catch you next time!" />`.

## Not on screen before
- 34, "68 ÷ 2" worked out, a tick on B: before sol1-big L5. G and the bow tie: before sol2. p: before sol1-tool L4.
- 54 or "2 × 27 = 54": before variant-answer L4 (the unworked "2 × 27°" is fine).

## Traps
A 22 = 90 − 68 (no right angle given). C 56 = 112 ÷ 2 (halves the inside angle at C). D 68 = angle A itself. E 112 = angles B + C.

## Thumb
Chip "AMC 8 Practice"; hook "How Wide at E?"; the off-scale figure, 68° at A, bold "?" at E. No G, no p, no 34.
