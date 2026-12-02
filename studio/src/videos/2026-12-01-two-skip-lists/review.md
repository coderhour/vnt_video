# Review: 2026-12-01-two-skip-lists

Verdict: **FIXES 1 MUST + 4 NICE**. The math is correct.

Checked: I solved it blind (A has 100 numbers, B has 76, the shared ones are 11, 35, …, 587 = 25 numbers, 100 + 76 − 50 = 126; variant 60 + 50 − 20 = 90).
verify.py passes. Every trap is true as spoken: 176 has nothing taken away; 151 = at least one list; step 48 gives 13 shared
numbers (11 … 587) and misses 35 (also 59 is on both lists, so the unlabelled "+48" landing spot is fine); 100 = list A only, and 3 is only on B.
No answer leaks: 126, ✓, 75 + 51 = ? and the variant's 60/50/20/10/90 each appear only when spoken. No letters are on the choice chips.
The Venn circles are the same size, so nothing is drawn to scale. The intro runs 6.9 s, and the card and choices are up by about 7 s. Chapters match timeline.json (each ≥ 10 s), and the video is 6:03.
Title: 57 chars, ends with "| AMC 8 Counting". The thumb hook "Shared or Solo?" shares no word with the title and shows no answer. The hook is distinct in hooks.txt.
The description follows §7 and includes "(Level 5 of 5)"; pinned_comment is present. I rendered the traps scene at 20 %, 50 % and 90 % of every line.

1. **MUST — traps L3 (151): the red card is empty for over half the line.** The only row, `176 − 25 = 151`, starts at
   `w(2,'one',1)`, which is the "one hundred seventy-six" at the end of the line. So while Vantee says "151 takes the shared numbers away only once",
   the card stays blank (seen at 20 % and 50 % of L3). Fix: inside the `{/* 151 */}` `<Win>`, add
   `<Label x={160} y={400} center={false} size={56} color={C.ink} start={w(2, 'shared')}>shared numbers taken away only once</Label>`
   (left half of the card; the Venn and its "at least one list" label sit at x ≥ 1300, so they don't overlap). Keep the equation timing as it is.

2. **NICE — KaTeX operator spacing in EqSplit rows.** An operator at the end or start of a split part loses its spacing: "100+ 76", "25× 2",
   "176− 50", "99 ×6", and worst, "100 −25", "76 −25" and "60+ 50 −2 × 10", which read like *negative* 25 / 2. Fix: give each split
   operator an empty group on its open side. Parts ending in an operator get `{}` after it (`T\`100 \mathbin{+}{}\``,
   `T\`25 \mathbin{\times}{}\``, `T\`176 \mathbin{-}{}\``, `T\`75 \mathbin{+}{}\``, `T\`60 \mathbin{+}{}\``, `T\`6 \mathbin{\times}{}\``,
   `T\`2 \mathbin{\times}{}\``). Parts starting with one get `{}` before it (`T\`{}\mathbin{-} 25 =\``, `T\`{}\mathbin{\times} 6\``,
   `T\`{}\mathbin{\times} 8\``, `T\`{}\mathbin{\times} 24\``, `T\`{}\mathbin{\times} 5\``, `T\`{}\mathbin{\times} 4\``, `T\`{}\mathbin{-} 2 \times 10 =\``).
   Lines 299, 316, 371, 401–403, 429, 438, 439, 474, 482, 485, 558, 562, 572 of Composition.tsx.

3. **NICE — the captions turn a non-math "two" into a digit.** "Ines skip counts 2 long lists…" (intro) and "Skip count 2 ways tonight…" (recap L3)
   read oddly. Add `captions` overrides in narration.json that keep "two": `"Ines skip counts two long lists. How many numbers land on exactly one?"`
   and `"Skip count two ways tonight, and watch where the lists meet up. See you soon!"` (the text is unchanged, so no re-voice is needed).

4. **NICE — traps L7: the "11" chip is teal (list-A colour) while "35" is green.** Both are shared numbers. In `<Chip x={960} y={470} … color={TEAL}>11</Chip>`
   use `color={AMB}` so it matches the gold shared track from Solution 1. 35 stays green "on both!".

5. **NICE — sol1-venn L5: the lens turns blue-grey** (`fill` returns `[0.4, 0.4, 0.1]` from L4 on). That makes the gold "25" low-contrast at the reveal.
   The grey comes from the two 0.4 fills overlapping, so lowering the lens fill alone won't fix it. Give the "25" label (line 398) a white
   rounded backing (`background: '#fff', borderRadius: 16, padding: '0 10px'`) so it stays readable at the reveal.

## Fixed
1. done: traps L3 label "shared numbers taken away only once" added (start 'shared').
2. done: `{}` groups on all split operators (EqSplit rows).
3. done: captions overrides keep "two" (intro, recap L3); no re-voice, voice check all lines match.
4. done: traps L7 "11" chip now AMB.
5. done: "25" lens label gets a white rounded backing (`bg` prop on Label).
