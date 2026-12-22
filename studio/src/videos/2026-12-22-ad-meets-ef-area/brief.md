# Builder brief: 2026-12-22-ad-meets-ef-area

Question `amc_practice_amc10_mock_test_template:c2-118` (AMC 10, level 5): triangle ABC, D on BC with BD:DC = 1:2,
F on AB with AF:FB = 1:2, E on AC with AE:EC = 3:1; AD and EF meet at P. [PDCE] / [ABC] = ?
Choices A 25/78, B 13/33, C 5/12, D 61/132, E 37/60. Answer **61/132 (D)**. `verify.py` asserts every number below
(exact brute force on 200 random triangles; t = AP/AD = 9/22, AP:PD = 9:13; solution 2's 132-unit numbers; all traps; variant 2/5;
figure coordinates; caption lengths).
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: **trap-first** (5/12 = "P is the midpoint"). Sign-off: "Keep exploring!"
(`<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`).
Title: "Is P the Midpoint? Nope! | AMC 10 Triangle Area Ratios" (54 chars). Thumb hook: **"Think It's 5/12?"** (5/12 in red).
59 narration lines; `caption_digits: true` + a `captions` map (fractions as 9/22, ratios as 1 : 2, segment names as AB) are in narration.json.
Duplicate check: nearest existing videos are `2026-10-30-cevian-area-ratio`, `2026-12-01-dont-solve-for-r`,
`2026-12-01-crossing-lines-shaded` — all are TWO cevians from vertices meeting; here a cevian AD crosses a segment EF
between two sides (the trick is splitting [AFE] into two pieces), so not a number swap.

## Figure (screen px, y DOWN; use everywhere, scale/translate as a whole if needed)
- A (720, 140), B (160, 760), C (1060, 760). Scalene (AB ≈ 835, AC ≈ 707, BC = 900), AD clearly slanted (not an altitude).
- D (460, 760) (BD = 300, DC = 600). F (533.3, 346.7) on AB (1/3 of the way from A). E (975, 605) on AC (3/4 of the way from A).
- P (613.6, 393.6) = 9/22 of the way from A to D (and 2/11 of the way from F to E). The midpoint of AD is (590, 450): P is
  visibly ABOVE it — never draw P at the midpoint, and never put a tick mark suggesting AP = PD.
- Solution 2 points: H (633.3, 346.7) on AD (1/3 down AD, same y as F), G (525, 605) on AD (3/4 down AD, same y as E).
  HF is horizontal, length 100 (= BD/3); GE horizontal, length 450 (= 3/4 · DC). H–P are only ~50 px apart: put label H
  up-right of H, P right of P (offset ≥ 40 px), F up-left of F.
- Labels ≥ 48 px; vertex labels outside the triangle. Colors: AD in primary green `#0cc281`, EF in purple `#7b61ff`,
  P a dark dot with ring. Shades: AFP (light purple), APE (light amber `#f59e0b33`), PDCE (light green), ADC outline dashed.
- Right panel (x 1150–1880) for equations; stage above y ≈ 860.
- Tick marks for ratios: BD 1 tick-segment, DC split into 2 equal parts; AF 1 part, FB 2 parts; AE 3 parts, EC 1 part
  (small hash marks dividing the side into equal units). Show the ratio chips "1 : 2", "1 : 2", "3 : 1" next to the sides
  when the question reads them.

## Global rules
- Never show 61/132 as THE answer (green badge, highlight choice D) before `sol1-finish` line 2 (chime at END of that line).
- t = 9/22 not before `sol1-solve` line 2; "9 : 13" not before `sol1-solve` line 3.
- No running readout passing through any choice value; no ruler or slider showing AP/AD before it is solved.
- PDCE shading may appear from `asked` line 0 (it is the goal), but no area number on it until `sol1-finish`.
- H and G (and their parallel lines) not before `sol2-lines` line 0 / 1.
- Variant answer 2/5 not before `variant-answer` line 3.
- Spoken = shown: every number on a line appears on screen during that line (captions already digit-form).
- KaTeX via `\dfrac`, ≥ 48 px; rows end before x ≈ 1880; chimes at END of answer lines.

## Scenes
**intro** (chapter "The question", ≤ 8 s, figure from frame 0): full figure with A, B, C, D, E, F, P, AD and EF drawn.
Line 0: big red trap chip "5/12?" with a red ✗ stamping on at "It's wrong". Line 1: a dashed "midpoint?" tick appears at the
real midpoint M (590, 450) of AD with a "?" ; then P pulses at its true spot above it, and the M tick turns red ✗
("It isn't"). (M is only a ghost mark here; remove it after the intro.)

**question**: question card (KaTeX) up by ~8 s, figure smaller on the left. Line 0: highlight BD/DC with hash marks + chip "1 : 2".
Line 1: AF/FB hash marks + "1 : 2". Line 2: AE/EC hash marks + "3 : 1". Line 3: AD and EF glow, P pops. Line 4: PDCE shades
light green. Line 5 = name line. Lines 6–7: choice pills A 25/78, B 13/33, C 5/12, D 61/132, E 37/60, each popping on its spoken name.

**asked**: line 0: "[ABC] = 1" chip; triangle ADC outlined (dashed), then triangle APE shades amber and lifts out ("cut away"):
"PDCE = [ADC] − [APE]". Line 1: a "?" travels along AD to P: "AP / AD = ?".

**try1**: pause card, `<Countdown seconds={5}>`, question + figure + choices visible.

**sol1-tool** (chapter "Solution 1: One Area, Two Ways"): small separate demo triangle on the right (or reuse ABC):
line 0: two triangles sharing corner A. Line 1: one side shrinks to 1/3, area label "× 1/3". Line 2: same height shown
(dashed altitude), then the other side shrinks too: "× 1/3 × 3/4". Line 3: back on the main figure, triangle AFE shaded:
"[AFE] = 1/3 × 3/4 = 1/4".

**sol1-split**: line 0: "t = AP / AD" chip, AP highlighted on AD. Line 1: AP splits AFE into AFP (purple) and APE (amber).
Line 2: triangle ABD outlined: "[ABD] = 1/3". Line 3: inside ABD, AFP: "[AFP] = 1/3 × t × 1/3 = t/9" (AF marked 1/3 of AB,
AP marked t of AD). Line 4: triangle ADC outlined: "[ADC] = 2/3". Line 5: "[APE] = t × 3/4 × 2/3 = t/2".

**sol1-solve**: line 0: "t/9 + t/2 = 1/4" (the purple + amber pieces snap together into AFE). Line 1: "2t/18 + 9t/18 = 11t/18 = 1/4".
Line 2: "t = 18/44 = 9/22". Line 3: AD divided into 22 equal ticks, AP = 9 ticks, PD = 13 ticks: "AP : PD = 9 : 13";
the midpoint ghost (11 ticks) shown faintly to make "well before the middle" visible.

**sol1-finish**: line 0: "[APE] = t/2 = 9/22 × 1/2 = 9/44". Line 1: "[PDCE] = 2/3 − 9/44" (APE lifts out of ADC). Line 2:
"= 88/132 − 27/132 = 61/132" green answer badge, choice D highlights, chime at END.

**sol2-lines** (chapter "Solution 2: Parallel Lines"): fresh figure (no shading). Line 0: horizontal line through F to AD,
H appears (mark ∥ arrows on HF and BC). Line 1: horizontal line through E to AD, G appears (∥ arrows). Line 2: "BD = 1, DC = 2"
labels. Line 3: triangle AHF tinted inside triangle ABD: "AHF = 1/3 copy of ABD → HF = 1/3". Line 4: triangle AGE tinted
inside ADC: "GE = 3/4 × 2 = 3/2".

**sol2-bowtie**: line 0: bowtie triangles PHF (small) and PGE (big) shaded, others fade. Line 1: ∥ arrows on HF and GE glow;
matching angles marked (vertical angles at P; alternate angles at F/E and at H/G). Line 2: "1/3 : 3/2 = 2 : 9". Line 3: HG
highlighted, split "2" (HP) and "9" (PG).

**sol2-numbers**: AD as a number line from A (0) to D (132) beside the figure. Line 0: "AD = 132" ("3, 4, 11 all divide it").
Line 1: "AH = 44", "AG = 99", "HG = 99 − 44 = 55". Line 2: 55 split "10 | 45". Line 3: "AP = 44 + 10 = 54", "54/132 = 9/22" (green
check, small chime). Line 4: tip card "lengths easier than areas → parallel lines".

**traps** (chapter "Common traps"): red trap cards, each with its sum:
- C: "P at the midpoint: t = 1/2" (P drawn at M, ghost) → "[APE] = 1/2 × 3/4 × 2/3 = 1/4", "2/3 − 1/4 = 5/12" (lines 0–1).
- A: "t = 9/13 ✗ (that's AP : PD)" → "2/3 − 9/13 × 1/2 = 25/78" (9/13 × 1/2 = 9/26).
- B: "forgot × 3/4: 9/22 × 2/3 = 3/11" → "2/3 − 3/11 = 13/33".
- E: "AE : EC read as 1 : 3" (E drawn near A as a ghost) → "37/60". (Do not show further working; the line says only "what you'd get".)

**variant** (chapter "Your turn: a variant"): new figure, same A, B, C; D = midpoint of BC (610, 760), E = midpoint of AC
(890, 450), F as before (533.3, 346.7). P = 2/5 of the way from A to D: (676, 388). Do NOT draw P at the midpoint of AD.
Line 0: midpoint tick marks on BC and AC. Line 1: "AF : FB = 1 : 2", PDCE shaded, "?".
**try2**: pause card `<Countdown seconds={5}>`, variant visible.
**variant-answer**: line 0: "[AFE] = 1/3 × 1/2 = 1/6". Line 1: "[ABD] = [ADC] = 1/2", "[AFP] = t/6", "[APE] = t/4".
Line 2: "t/6 + t/4 = 5t/12 = 1/6 → t = 2/5". Line 3: "[APE] = 2/5 × 1/4 = 1/10", "1/2 − 1/10 = 2/5" green badge, chime at end.

**recap** (chapter "Recap"): line 0: card "cut-off triangle = sum of two pieces" with the AFE split figure (purple + amber).
Line 1: "piece = known fraction × t → solve → subtract". Line 2: SignOff "Keep exploring!".

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice"; hook "Think It's **5/12**?" (5/12 in error red `#ef4343`), 96 px; figure: the main triangle big on the
right half, AD green, EF purple, P dot, PDCE shaded green with a white "?" in it, ratio chips 1:2, 1:2, 3:1 small but ≥ 40 px.
No answer, no 61/132, no 9/22, no choices, no captions.
