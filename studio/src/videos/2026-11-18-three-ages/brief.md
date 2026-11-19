# Builder brief: 2026-11-18-three-ages

Question `amc_practice_amc8_mock_test_template:c2-843` (no bank figure). Answer **C = 23**
(gap d = Pam − Quin; first moment = d years ago, second = d years ahead, so Rita: 10 − d = 4, 10 + d = 16 → Rita 10, d = 6;
Pam + Quin = 40 → Quin 17, Pam 23). Variant (Ann, Ben, Cal; total 60; Cal was 2, will be 22; asks **Ben**) answer **19**
(Cal 12, gap 10, Ann + Ben = 48, Ben = 38 / 2 = 19, Ann 29).
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 49 lines. Hook pattern: **trap-first** (the tempting
"16 − 4 = 12 years older" that leads to choice D, 26; payoff in `algebra` L5 "Twelve is TWO gaps!" and `traps` L0–L1).
`caption_digits: true` is set (ages read better as digits). Caption overrides if needed: "R minus d equals four" →
`R − d = 4`, "two R equals twenty" → `2R = 20`, etc.

Choices (letters fixed): A `17`, B `20`, C `23`, D `26`, E `30`.
Prompt on screen: "Pam, Quin and Rita's ages add up to 50. When Pam was Quin's current age, Rita was 4. When Quin is Pam's
current age, Rita will be 16. How old is Pam now?"

## Global rules
- **Never show 23 / "C" as a result before `bars` L4.** Never show Rita = 10, gap = 6, "halfway", 40, 34 or 17 before
  the line that says them (all after try1). Never show the variant's 12, 10, 48, 38, 19 or 29 before `variant-answer`
  (after try2). No counter sweeping through choice values.
- **Central object: Rita's timeline** (a horizontal arrow across the stage, y ≈ 520, left = past, right = future, label
  "time →"). Three tick marks: "first moment" (left), "now" (middle), "second moment" (right). Above each tick, a
  little age stack for the three people: three colored chips, Pam (primary green `#0cc281`), Quin (purple `#7b61ff`),
  Rita (orange `#f5a524`), with initials P / Q / R. Rita's chip shows her age at that tick. Unknown ages = "?".
- Two curved brackets under the arrow, from "first moment" to "now" and from "now" to "second moment", each labelled
  "gap" (later "6"). They must be drawn EQUAL length only from `timeline` L5 on; before that, the "now" tick is not drawn.
- Bar model (`bars`): two horizontal bars under a "Pam + Quin = 40" header. Quin's bar purple; Pam's bar = same purple
  length + a green "6" block. Lengths to scale (17 vs 23) from L1 on (after the pause, so fine).
- Equation rows one idea per row, KaTeX ≥ 48 px, every row ends before x ≈ 1880. Stage above y ≈ 860. Trap red `#ef4343`
  for trap cards and strikes; success `#21c45d`; text `#333`.
- Every strike-through strikes the whole wrong equation (result included), so nothing false stays unstruck.
- No jargon: "gap" (defined in `timeline` L1), "current age" = "age today". No "variable", no "system of equations".
- Shown == said: the numbers listed per line must be on screen during that line, and nothing extra.
- **Off-scale before the pause** (intro … try1): the intro timeline shows only Rita's 4 and 16 at two ticks, NO "now"
  tick and no midpoint; spacing must not hint at a midpoint (no centred mark between them, no gridlines).

## intro (1 line, chapter "The question")
- L0 (frame 0): the full prompt card small at the top, and the trap figure: arrow with two ticks, Rita chip "4" (left) and
  "16" (right), a bracket over the whole span `16 − 4 = 12`, then a red chip `Pam − Quin = 12 ?`. On "Not quite!" a red
  wobble/stamp "not quite!" on that chip (do NOT strike to a corrected value). Shown: 4, 16, 12.

## question (4 lines), full prompt + choices on screen by ~8 s
- L0: prompt card grows to full size at the START of L0 (hook figure shrinks aside or fades). Mark "add up to 50".
  Shown: 50.
- L1: mark "When Pam was Quin's current age, Rita was 4". Shown: 4.
- L2: mark "When Quin is Pam's current age, Rita will be 16" and "How old is Pam now?". **At the END of L2 the choices
  row pops in** (A 17 … E 30), not read. Poster fallback: ~0.5 s after the choices appear. Shown: 16.
- L3: name line (shared clip). Nothing new.

## asked (2 lines)
- L0: three chips P / Q / R with "?" ages; a clock icon at two points (past, future) and a "= 50" tag joining the chips;
  goal card "Pam today = ?". Shown: 50.
- L1: the words "current age" glow twice in the prompt; tag "= age TODAY". No numbers.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## timeline, Solution 1: a timeline (9 lines)
- L0: empty arrow "time →" with only the middle tick "now" and the three chips P/Q/R with "?" above it. Shown: none.
- L1: a smaller "Pam = Quin's age" ghost marker appears on the left side (past), arrow pointing back; a green/purple
  bracket between Pam's and Quin's chips labelled "gap". Shown: none.
- L2: mini animation: Pam's and Quin's chips tick up together (+1, +1) and the "gap" bracket stays the same width.
  Shown: 1.
- L3: example card (grey, clearly a "say…" example): tag "gap = 3"; Pam's chip slides back along a "3 years ago" arc and
  lands level with Quin's chip, with "Pam then = Quin now". No example ages (they are not said). Shown: 3.
- L4: same card: "in 3 years" Quin's chip slides forward to Pam's age today. Shown: 3.
- L5: example card fades. The real timeline: left tick "first moment" with bracket "1 gap" back; right tick "second
  moment" with bracket "1 gap" ahead; the two brackets drawn equal. Shown: 1 (as "1 gap" ×2).
- L6: Rita chips "4" at the first moment and "16" at the second; equal-distance marks (the two brackets glow together);
  "now = halfway" tag. Shown: 4, 16.
- L7: row `(4 + 16) ÷ 2 = 20 ÷ 2 = 10`; Rita's "now" chip becomes "10". Shown: 4, 16, 20, 10.
- L8: bracket from 4 to 10 labelled `10 − 4 = 6`; both "gap" brackets now read "6"; tag `Pam − Quin = 6`. Shown: 4, 10, 6.

## bars, Solution 1: share the total (5 lines)
- L0: row `50 − 10 = 40` → header "Pam + Quin = 40". Shown: 50, 10, 40.
- L1: the two bars appear; Pam's has the extra green "6" block. Shown: 6.
- L2: the "6" block lifts off; row `40 − 6 = 34`; the two purple bars are now equal. Shown: 40, 6, 34.
- L3: `34 ÷ 2 = 17` under each purple bar; Quin chip on the timeline "now" stack becomes 17. Shown: 34, 17.
- L4: the "6" block drops back on Pam's bar: `17 + 6 = 23`; at the END of L4 the answer badge "23 — choice C" + chime
  (strong motion beat); Pam chip "23". Shown: 17, 6, 23, C.

## check (3 lines), on the timeline (all three stacks now filled)
- L0: first-moment stack: Pam 23 − 6 = 17 shown as "17" next to Quin's "now" 17 with a "=" link; Rita `10 − 6 = 4` ✓.
  Shown: 6, 17, 10, 4.
- L1: second-moment stack: Quin `17 + 6 = 23`, linked "=" to Pam's now 23; Rita `10 + 6 = 16` ✓. Shown: 6, 23, 10, 16.
  (The line says "twenty-three" and "Pam's age now"; 17 + 6 may be shown as the source.)
- L2: `23 + 17 + 10 = 50` ✓ green. Shown: 23, 17, 10, 50.

## algebra, Solution 2: two equations (8 lines). Timeline shrinks to a small strip at the top (ticks only).
- L0: `P, Q, R = ages today` under the chips. Shown: none.
- L1: `d = P − Q` ("the gap"); left tick labelled "d years ago". Shown: none.
- L2: row 1: `R − d = 4`. Shown: 4.
- L3: right tick "d years from now"; row 2: `R + d = 16`. Shown: 16.
- L4: rows stacked, "+" on the left: `2R = 20`, then `R = 10`; the two d's flash and cancel. Shown: 2, 20, 10.
- L5: same two rows, "−": `2d = 12`, then `d = 6`; then a brace from the timeline's left tick to the right tick
  "12 = 2 gaps" (red-outlined, ties back to the hook). Shown: 2, 12, 6.
- L6: `P + Q = 50 − 10 = 40`, `P − Q = 6`, added: `2P = 46`, `P = 23` ✓. Shown: 50, 10, 40, 6, 46, 23.
- L7: small card "words tangled → equations keep each clue neat". No numbers.

## traps (5 lines), red trap cards, one per line (choice letter + value + the working)
- L0: card D `26`: replay the hook: `16 − 4 = 12` used as the gap. Shown: 26, 16, 4, 12.
- L1: same card: `(40 + 12) ÷ 2 = 52 ÷ 2 = 26`; then the timeline strip: the 12 bracket splits into two "6" brackets
  ("2 gaps"). Strike the whole row `(40 + 12) ÷ 2 = 26`. Shown: 40, 12, 52, 26.
- L2: card E `30`: `4 + 16 = 20` used as the gap; `(40 + 20) ÷ 2 = 30` (no 60: it isn't said), whole row struck.
  Shown: 30, 4, 16, 20, 40.
- L3: card B `20`: `40 ÷ 2 = 20` each, two equal bars; the missing green "6" block flashes as a ghost. Strike the row
  "Pam = 20". Shown: 20, 40, 6.
- L4: card A `17`: Quin's purple chip "17" with a "that's Quin!" tag; the word "Pam" in the prompt glows. Shown: 17.

## variant, Your turn: Ann, Ben and Cal (3 lines)
- L0: card "Your turn!" with three new chips A / B / C (different colors from P/Q/R are fine, or same palette), "= 60".
  Shown: 60.
- L1: two clue rows: "When Ann was Ben's current age, Cal was 2." / "When Ben is Ann's current age, Cal will be 22."
  An off-scale arrow with two ticks, Cal "2" and "22", NO "now" tick, no midpoint. Shown: 2, 22.
- L2: goal "Ben now = ?" with "Ben" marked (the twist: not the first name). Shown: none.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, the variant card visible.

## variant-answer, Ann, Ben and Cal: the answer (4 lines). Fresh mini timeline.
- L0: "now" tick appears halfway, two equal "1 gap" brackets; `(2 + 22) ÷ 2 = 24 ÷ 2 = 12`; Cal now "12".
  Shown: 2, 22, 24, 12.
- L1: `12 − 2 = 10` → `Ann − Ben = 10`. Shown: 2, 12, 10.
- L2: bars: `60 − 12 = 48`, then `48 − 10 = 38`. Shown: 60, 12, 48, 10, 38.
- L3: `38 ÷ 2 = 19` → badge "Ben = 19" + chime; then `19 + 10 = 29` "Ann = 29". Shown: 38, 19, 29 (10 as the source).

## recap (3 lines)
- L0: rule card: "was / will be someone's current age → time jump = their age gap". No numbers.
- L1: small timeline: "1 gap before" ← now → "1 gap after"; three tags in order: "find the middle", "find the gap",
  "use the total". No numbers.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next puzzle!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook at 96 px: **"12 Years Older?"** (the "12" in red); figure: Rita's timeline big, two ticks
with an orange Rita chip "4" (left) and "16" (right), a bracket over the span labelled "12?", and three small chips
P / Q / R with "?" ages above. No "now" tick, no 10, no 6, no 23, no choices.

## meta.json (step 7)
- title: `Rita Goes From 4 to 16. So Pam Is 12 Older? | AMC 8 Age Problem` (63 chars)
- description:
```
Pam, Quin and Rita's ages add up to 50. When Pam was Quin's age, Rita was 4. When Quin is Pam's age, Rita will be 16. How old is Pam?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on age word problems, solved with a timeline and a bar model, then with two equations. (Level 5 of 5)
Why isn't Pam simply 12 years older than Quin? Vantee draws the timeline, checks every clue, and explains every wrong choice.
Then try the variant: Ann, Ben and Cal.

<chapter lines from tts.py>
```
- pinned_comment: `Pam, Quin and Rita's ages add up to 50. When Pam was Quin's current age, Rita was 4. When Quin is Pam's current age, Rita will be 16. How old is Pam now: 17, 20, 23, 26 or 30? Comment your answer before you watch the solution!`
- question_id: `amc_practice_amc8_mock_test_template:c2-843`, created `2026-11-18`, posts `[]`, no status.
