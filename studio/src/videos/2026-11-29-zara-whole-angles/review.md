# Review: 2026-11-29-zara-whole-angles (independent, SKILL §8)

**Verdict: FIXES, 3 MUST + 6 NICE.** The math is correct. Nothing leaks before a pause.

## What I checked
- **Math, solved blind:** one part p = 180/(5+k). 3p − 2p = p, so p must be whole, which means 5+k divides 180. 180 has
  18 divisors and 1–5 all divide it, so 5+k ≥ 6 leaves **13** (B). Variant: 9+k divides 180 with 9+k ≥ 10. Drop 1, 2, 3, 4, 5, 6, 9,
  which leaves **11**. `verify.py` passes (k lists match). Every trap story is true as spoken. A (12) is worded "what you'd get if…",
  and D/E/C match the bank's choice_notes. The k = 175 sliver triangle is drawn to scale (2.0°, 3.05°).
- **Packaging:** the intro is 5.5 s. The question card and choices are up at 6.6 s (frame 197). Total length is 6:02. Chapters: 0:59, 2:57, 3:41,
  4:41, 5:05 and 5:39, each at least 22 s. The title has 56 chars and no answer. The thumb hook "Whole Degrees Only?" shares no key word with the title,
  reads at 320 px wide and shows no answer. The description has the hook line, the skill-check line, "(Level 5 of 5)" and the chapters. The
  pinned_comment is present. The hook wording is unique in hooks.txt and doesn't leak.
- **Leaks:** the pre-pause scenes show no 180, no divisor and no "one part whole". Nothing about 13 appears before sol1-list L8 (the
  `18 − 5 = ▢` box stays empty). Nothing about 11 appears before variant-answer L5. The figure has no lengths, so the off-scale check doesn't apply.
- **Builder's open items:**
  - sol1-list L5: rendered frame 4746. The last strike (5) lands and stays.
  - sol1-list L6: rendered frame 5005. The 30° chip shows for about 1.2 s before L7. OK.
  - try1 shows the full question and the choice row, but no figure (see NICE 5).
  - "Zara": the name is spoken only once (intro) and words.json transcribes it as "zara". "Zara" and "Zahra" are both
    pronounced ZAH-ra, and nothing else says the name, so there's nothing to keep consistent. No action.

## Fix list

1. **MUST: sol1-part L4–L5, the ½ in `7\tfrac{1}{2}` and `22\tfrac{1}{2}` renders at about 24 px** (needs ≥ 48 px). In
   `SolPart`:
   - Replace `\tfrac{1}{2}` with `\dfrac{1}{2}` in both rows: `T\`= 7\dfrac{1}{2}\`` and `T\`22\dfrac{1}{2}\``.
   - Re-space the "what if?" card rows so the taller fractions fit inside the card (y 180–830):
     - `k = 19` row at y=240
     - `5 + 19 =` row at y=320
     - `p = 180/24 = 7½` row at y=400
     - `2p = 15 ✓` row at y=570
     - `3p = 22½ ✗` row at y=660
     - "not whole" label at y=690
   - Re-check that the 3p row ends above y≈820.

2. **MUST: traps L5, the "72°, 108°, 0°" picture is false geometry.** A flat segment with "72°" and "108°" at its ends
   has 0°, 0° and 180° corners. The true picture for 72 + 108 = 180 is two sides that never meet. In `Traps`, inside
   `<Win from={L(4)} to={L(5)}>`:
   - Replace the flat line and its three dots with:
     - a base segment from (1050, 520) to (1450, 520), stroke `C.ink`, width 8;
     - a left ray from (1050, 520) to (1118, 311), the 72° direction (length 220, so it stays below the C · 14 tab, bottom ≈ y 250);
     - a right ray from (1450, 520) to (1518, 311). The two rays are parallel.
   - Draw both rays solid for their first 60%, then dashed, in `RED`.
   - Move the labels:
     - "72°" to (1120, 450);
     - "108°" to (1400, 450);
     - "0°" (red) to (1318, 330), between the ray tops;
     - the red "✗" to (1250, 400).
   - Move the "k must be positive" chip to y=580.
   - Only 72, 108 and 0 are shown, so nothing new is said.

3. **MUST: traps L1 (E · 18) shows `5 + k ≥ 6`, but "six" is not said in that line** (shown ≠ said; the line says "can't
   be one, two, three, four or five"). Change the `Eq` tex to `T\`5 + ${vc('k')} \ne 1, 2, 3, 4, 5\`` (keep it red, size 72,
   start at `w(0, 'but five plus k')`).

4. **NICE: sol2 L5, the "1 – 5" chip shows a 1 that isn't said** ("take away the five small ones"). The red strike also
   runs through its text, so it reads as a smudge. Change the chip text to "− 5 small ones", drop the `<Strike>` and keep
   the red soft chip.

5. **NICE: try1 has no figure.** Add the triangle under the countdown's left side:
   `<Tri x={1000} y={560} s={0.45} labels={['2','3','k']} show={[-20,-20,-20]} fsPx={48} />`. It spans about 1000–1405 × 560–830
   and stays clear of the ChoiceRow (ends at x≈966) and the countdown (x ≥ 1600). Keep `fsPx` at 48 or more.

6. **NICE: traps L4 (C · 14) doesn't show where 14 comes from.** Only the 5 turns red. Add `strike` on divisors 1–4 at
   `w(3, 'keeps')` in `specC`, so 14 boxes stay unstruck and the 5 is outlined red as "kept by mistake". No new numbers.

7. **NICE: brief colour rule.** In the KaTeX rows, k should be violet and p green: sol1-part rows `2p + 3p + kp =`,
   `(5 + k) parts = 180`, `p = 180/(5+k)`, `3p − 2p = p`, and variant-answer `(9 + k) parts`, `9 + k divides 180`. Wrap each k in `vc('k')` and each p in
   `gc('p')`, as the `k ≥ 1` rows already do.

8. **NICE: recap L1 caption breaks at a hyphen** ("the 2-" / "part angle"). In `narration.json` `captions`, use a
   non-breaking hyphen (U+2011) in "3‑part" and "2‑part" for that line's override. This is caption text only, so the audio is untouched.

9. **NICE: thumbnail, the "2" label sits on the base line** (at fsPx 96 the glyph crosses the bottom edge). In `Thumb`,
   pass `fsPx={84}`, or give the Thumb its own label offset for corner `a` (move it up about 40 local px), so the 2 sits fully inside the triangle.

## Fixed
1. MUST sol1-part ½: done (`\dfrac`, rows re-spaced to y 240/320/400/570/660, label 690; p/k coloured).
2. MUST traps 72/108/0: done (base + two parallel rays, solid 60% then dashed red, labels/chip moved; labels nudged to (1165,435)/(1365,435) to clear the base and ray).
3. MUST traps E tex: done (`5 + k ≠ 1, 2, 3, 4, 5`).
4. NICE sol2 chip: done ("− 5 small ones", Strike removed).
5. NICE try1 figure: done (Tri at 1000,560 s=.45, fsPx 48).
6. NICE traps C strike 1–4 at "keeps": done.
7. NICE k violet / p green in KaTeX rows: done.
8. NICE recap caption hyphen: done (U+2011, caption only).
9. NICE thumb "2" label: done (fsPx 72; 84 still touched the base).
Voice unchanged (tts --check all lines match, name_check ok); words.json regenerated; verify.py passes; no text < 48 px; stills all sheets read, no FAILED. Duration unchanged (6:02).
