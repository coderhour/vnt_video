# Build brief: 2026-11-29-printer-runs-out

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-173` (difficulty 5). Answer **162** (third
choice, C, index 2). Variant (same printer, only 50 copies of each digit) answer **118**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (with a few `captions` overrides). Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No geometry figure.** The bank has no SVG. Visuals: a printer with ten digit bins, page tiles, a "ones bin" counter
that fills/drains, block bars and a place-value column table. Nothing is a length or area, so no off-scale concern; the one
rule is that no bar or gauge before the pause may visually suggest where the 1s run out (the intro/question bins are all
shown FULL and equal, "×100" each, no running count yet).

Bank prompt (verbatim on the question card): "A printer has \(100\) copies of each digit \(0\) through \(9\). It prints
page numbers in order, starting at \(1\). What is the last page number it can fully print?"
Choices (in this order, lettered A–E): 150, 161, 162, 163, 199.

Hook pattern: **real-world setup + question** ("A printer holds one hundred copies of every digit. How far can it number
the pages?"). No trap-first: the most tempting trap (163) sits right next to the answer. The hook makes no size claim, names
no digit, and rules out no choice.

## Global rules
- **Full question card AND the choice row on screen by ~8 s**: the card + all five choices appear at question L1
  ("Hi, I'm Vantee.", starts ≈ 5.5 s). L4 only highlights each chip as it is read.
- Never show 162 as "the answer", a ✓ on the 162 chip, or the green answer badge before sol1-finish L5. The running
  count reaching 100 shows on sol1-finish L2 (said there). Pre-pause scenes (intro, question, asked, try1) never show any
  ones-count (20, 80, 100 used…), never single out the digit 1's bin, and never say/show "runs out first".
- Never show the variant's answer 118 (or "119", or a page label at the 50 step) before variant-answer L6. The variant and
  try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row.
- Answer reveals (sol1-finish L5, variant-answer L6): their own short lines; chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`. Digit 1 accent: primary `#0cc281`.

## Shared visuals
- **Printer**: a simple rounded printer body (left third, x 120–620, y 220–620), with ten small digit bins on top
  labelled 0–9, each with a "×100" tag. A page tile (white card, ~260×180, big page number) slides out of the front.
- **Ones gauge** (from sol1-which on): a tall bin at the right (x ≈ 1700, y 180–760) labelled "1s used", with a counter
  "N / 100" above it. It fills as the count grows (each value only when said).
- **Block bars** (sol1-blocks): a horizontal list of block chips "1–99", "100–109", "110–119", "120–129", "130–139",
  "140–149", "150–159", each chip shows its cost when said, and a running-total row beneath.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the printer, ten full bins labelled 0–9 with "×100" tags, and a blank page tile with a big "?" sliding out
of the front (no page numbers on it: they would be unsaid numbers). Numbers on screen: 100 and the bin labels 0–9.
No choices yet.

### question, 4 lines
Printer shrinks to the left (scale 0.6, x ≈ 100–400). On L1 the full prompt card (right, x 480–1840, y 120–460) AND the
five choice chips (A 150, B 161, C 162, D 163, E 199; row at y ≈ 560) appear together.
- L2: highlight "100 copies of each digit 0 through 9". Numbers: 100, 0, 9.
- L3: highlight "in order, starting at 1" and "last page number it can fully print". Numbers: 1.
- L4: each chip pulses as it is read: 150, 161, 162, 163, 199.

### asked, 2 lines
Right panel "What we know".
- L1: row "Each printed digit uses up 1 copy". Then a page tile "11" with both 1s glowing teal and a "−2 ones" tag.
  Numbers: 11, 2.
- L2: row "Fully print = every digit of the page number". A page tile "4_" (last digit blank), struck red, tag
  "half a page number doesn't count". Never a 16_ tile (it would hint at a choice). No new spoken numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-which (chapter "Solution 1: keep a running count"), 2 lines
- L1: a column of page tiles 10, 11, …, 19 flashes the leading 1 in teal. Caption shows "10 to 19". Numbers: 10, 19, 1.
- L2: a strip "100, 101, 102, …" with every leading 1 teal; then the digit-1 bin on the printer glows and the Ones gauge
  appears (empty, "0 / 100"). Numbers: 100.

### sol1-under100, 2 lines
A 10×10 grid of pages 0–99 (0 blank), small (cell 52 px, x 480–1000, y 200–720). Gauge right.
- L1: highlight column ending in 1: 1, 11, 21, …, 91 (step down one at a time, quickly), counter "units: 10".
  Numbers: 1, 99, 11, 21, 91, 10.
- L2: highlight the row 10–19, counter "tens: 10"; then `10 + 10 = 20`; gauge fills to 20 / 100, and "80 left" under the
  gauge. Numbers: 10, 19, 20, 80.

### sol1-blocks, 5 lines
Block chips (see Shared). Gauge continues.
- L1: chip "100–109" with "10 leading ones" (the ten leading 1s teal). Numbers: 100, 109, 10.
- L2: page tile 101 with its last digit teal; chip cost "11"; running total row `20 + 11 = 31`; gauge 31.
  Numbers: 101, 11, 20, 31.
- L3: chip "110–119" larger (it "costs more"): ten leading 1s teal, ten tens-place 1s purple `#7b61ff`. Numbers: 110, 119, 10.
- L4: page tile 111 with all three 1s lit (teal, purple, and the last one amber), chip cost "21"; running total 52; gauge 52.
  Numbers: 111, 21, 52.
- L5: four chips "120–129", "130–139", "140–149", "150–159" each tagged "11", the running total ticking 63, 74, 85, 96 as
  each is said; gauge 96. Numbers: 4, 159, 11, 63, 74, 85, 96. (Block labels 120…150 are the chip labels; keep them as
  the chips' range text "120–129" etc. — acceptable as block names spoken as "the next four blocks".)

### sol1-finish, 6 lines
Pages stepped one at a time (never animate through partial pages).
- L1: "96 used, 4 left" by the gauge; tile 160 (its 1 lit) → 97; tile 161 (two 1s lit) → 99. Numbers: 96, 4, 160, 1, 97, 161, 2, 99.
- L2: tile 162 → gauge fills completely: "100 / 100", the ones bin on the printer goes empty. Numbers: 162, 1, 100.
- L3: tile 163 tries to print: its "1" slot flashes red, an empty bin icon, tile shakes and stops. Numbers: 163, 1.
- L4: the lead-in only; the 162 tile moves to center. No new number.
- L5: big "162" badge in success green, the C chip (162) turns green with a ✓. Strong motion beat. Chime at line end.
  Numbers: 162.
- L6: two small side gauges: "0s used: 26", "2s used: 37", and a dashed "40" line both stay below. Numbers: 26, 37, 40.

### sol2 (chapter "Solution 2: count by place"), 5 lines
A three-column table: Hundreds | Tens | Units, header "1s in pages 1 to 162".
- L1: table appears empty. Numbers: 1, 162.
- L2: Units column: list "1, 11, 21, …, 161" and count "17". Numbers: 1, 11, 21, 161, 17.
- L3: Tens column: "10–19" and "110–119", count "20". Numbers: 10, 19, 110, 119, 20.
- L4: Hundreds column: "100–162", "63 pages", count "63"; then the row `17 + 20 + 63 = 100` (green). Numbers: 100, 162, 63, 17, 20.
- L5: "When to use it" pill: "Check a guess fast, column by column". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its letter + value. Voiced card full opacity, others dimmed.
- L1–L2 (D 163): tile 111 with only two 1s lit and a red "2?" tag; then the third 1 lights with a "3!" tag. Gauge view:
  "99 at page 162 → 163 looks OK" struck. Numbers L1: 163, 111, 2. L2: 163 (and "third" as a word).
  (verify.py: with 111 counted as two, the count through 163 is exactly 100.)
- L3–L4 (B 161): row "stop at 161?"; then tile 162 with "copy #100 ✓ allowed". Numbers L3: 161. L4: 162, 100.
- L5–L6 (A 150): gauge at page 150: "86 used"; then "14 left" and an arrow "keeps going". Numbers L5: 150, 86. L6: 14.
- L7–L8 (E 199): pages 100–199 with only the leading 1s lit, "100 pages = 100 ones"; then the 1–99 grid (mini) with "20"
  and tile 101 with its last 1 lit red ("missed"). Numbers L7: 199, 100. L8: 20, 100, 101.

### variant (chapter "Your turn: fifty of each digit"), 2 lines
Printer again, bins now tagged "×50". L1: highlight "only 50 copies"; L2: "starts at page 1 · last page fully printed?"
Numbers: 50, 1. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Fifty of each: the answer"), 6 lines
Gauge "N / 50".
- L1: chips "1–99: 20", "100–109: 11". Numbers: 1, 99, 20, 100, 109, 11.
- L2: gauge 31; tile 110 ("2 ones"), tile 111 ("3 ones"). Numbers: 31, 110, 2, 111, 3.
- L3: running count steps: "110 → 33", "111 → 36", then seven unlabelled "+2" step dots with totals 38, 40, 42, 44, 46,
  48, 50 (NO page labels on these dots: pages 112–118 are unspoken, and the last one would leak 118). Numbers: 110, 33, 111,
  36, 2, 38, 40, 42, 44, 46, 48, 50.
- L4: gauge full "50 / 50"; a "next page: +2" tile struck red. Numbers: 50, 2.
- L5: lead-in only.
- L6: the last step dot gets its page label "118", big green badge "118". Chime at line end. Numbers: 118.

### recap (chapter "Recap"), 3 lines
- L1: card "Find the digit that runs out first. Keep a running count of it." No numbers.
- L2: card "Stop at the page that uses the last copy. The next page can't print." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />`.

## Title + thumb options (pick: 1)
1. `100 of Each Digit: What's the Last Page? | AMC 8 Counting` (57) — thumb **"When Does It Jam?"**
2. `A Printer With 100 of Each Digit Gets Stuck | AMC 8 Counting` (60) — thumb "Which Page Fails?"
3. `How Far Can 100 of Each Digit Go? | AMC 8 Counting` (50) — thumb "Last Page?"
4. `The Printer's Last Page Number | AMC 8 Counting Problem` (55) — thumb "100 of Each Digit"
5. `Page Numbers, 100 of Each Digit | AMC 8 Counting` (48) — thumb "Where Does It Stop?"
Pick 1 over 2: it carries both search phrases ("each digit", "last page") in the first 40 chars and is shorter; the thumb
hook shares no word with it.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"When Does It Jam?"**. Figure: the printer, big, ten full bins "×100", a page
tile with "?" coming out. Never 162, no choice row, no gauge, the 1 bin not singled out.

## meta.json
Written at `videos/2026-11-29-printer-runs-out/meta.json` (title option 1, description, pinned_comment). Builder adds the
chapter lines and "Sound effects: Freesound (CC0)." to the description.
