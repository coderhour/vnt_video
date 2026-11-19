# Build brief: 2026-11-16-candies-one-to-five

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-614` (difficulty 5). Answer **85, choice C**
(give 1 each → 8 extras, at most 4 each; 165 with no limit − 4 × 20 over-limit = 85). `narration.json` (58 lines) and
`verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it). `caption_digits` is on, and the
list / product lines have caption overrides in `narration.json` `captions` (they use `×`, `÷`, `−`). Keep them.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.
Hook pattern: **real-world setup**. Intro = 1 line, 14 words, about 5 s.

The bank has **no figure**. Choices (letters fixed): A 65, B 80, C 85, D 125, E 165.

## Visual vocabulary (one meaning each, whole video)
- **Kid**: 4 kid avatars (simple round head + body, distinct soft colors, labeled **1 2 3 4** on the body, ≥ 48 px) standing in a row,
  centres x ≈ 420, 800, 1180, 1560, heads at y ≈ 300. Don't label kids with letters (A–E are answer letters).
- **Candy**: a small wrapped-candy icon (circle + two twist ends), ~56 px, primary green `#0cc281`. All candies look identical.
- **Kid's pile**: candies stack under each kid (column, y 380–720) with a count number under it (≥ 48 px).
  The **first candy each kid gets in sol2 / variant** ("the minimum") is greyed/locked (lighter, with a tiny lock), so the 8 extras read apart.
- **Limit bar**: a dashed red `#ef4343` line across each pile at the cap height (5 candies in total; = 4 extras once one is given).
- **Share chip** (lists): a pill with 4 number slots like `5 · 4 · 2 · 1`, ≥ 48 px digits, white card, 2 px outline.
- **Stars-and-bars row**: candies (stars) and violet `#7b61ff` vertical bars (dividers, 12 × 90 px) in one row of slots; each slot 80 px wide,
  row centred, y ≈ 520. Under the row, brackets labelled 1 2 3 4 show which pile goes to which kid. Empty piles are allowed (two bars side by side).
- Bad / over-limit things: error red. Correct answer: success green `#21c45d`. Variant: same vocabulary, purple accents.

## Scenes

**intro** (chapter "The question"; one line; figure from frame 0)
- Frame 0: the 4 kids standing in a row, a candy bag in the middle (y ≈ 600).
- L1 on "twelve candies": 12 candies pour out of the bag into a loose heap (count chip "12"); on "one to five each": a small rule tag
  under the kids, `1 to 5 each` (the dashed limit bar at 5 flashes once). Never show a sharing that gives the answer.

**question**
- L1 "Hi, I'm Vantee.": the scene stays; no wordmark needed.
- L2–L3: question card (top, y 80–330): "Four kids share 12 identical candies. Each kid gets at least 1 and at most 5 candies.
  In how many ways can the candies be shared?" Kids + heap shrink under it.
- L4: choice row `A 65  B 80  C 85  D 125  E 165` (≥ 48 px); each lights as it is read.

**asked**
- L1: highlight "identical" in the card (Mark sweep); the 12 candies are swapped around (two candies trade places) and nothing changes: a "= same" tag.
- L2: show two share chips side by side: kid 1 gets 5, kid 2 gets 1 vs kid 1 gets 1, kid 2 gets 5 (show only those two kids' piles, kids 3 and 4
  greyed with "?"), with a red "≠" between. Numbers on screen: 5, 1 / 1, 5.
- L3: goal card: four boxes `□ + □ + □ + □ = 12`, under each "1 to 5". Highlight "at least 1" and "at most 5" in the card.

**try1** (pause, hold 5): `<Countdown seconds={5}>`, the question card and choices still visible.

**sol1-list** (chapter "Solution 1: make a list")
- A list panel builds as said, three groups in three colored columns (header chip per column), no kid avatars needed:
  - L1: title "Shares, biggest first".
  - L2: column "starts with 5": shows "12 − 5 = 7" then chips appear one per said item: `5·5·1·1`, `5·4·2·1`, `5·3·3·1`, `5·3·2·2`.
  - L3: column "starts with 4": "12 − 4 = 8, each ≤ 4": `4·4·3·1`, `4·4·2·2`, `4·3·3·2`.
  - L4: column "starts with 3": `3·3·3·3`. Then a faded `2·2·2·2 = 8` chip with a red ✗ ("too small", 8 < 12).
  - L5: counter "8 sets". Keep the chips on screen for the next scene.
- Numbers shown == said: 12, 5, 7, the 4 chips; 4, 8, ≤ 4, the 3 chips; 3·3·3·3; 2·2·2·2, 8; "8 sets".

**sol1-orders**
- Each chip gets an "orders" badge as its type is explained; animate ONE example per type with the 4 kid avatars (small, top strip y ≈ 150):
  - L1: the 4 small kids appear above the list.
  - L2: `5·4·2·1` chip: show 4 × 3 × 2 × 1 = 24 (slot filling: 4 kids for the 5, 3 for the 4, 2 for the 2, 1 for the 1). Badge "24" on that chip.
  - L3: `5·3·3·1`: "4 kids for the 5" (arrow), "3 for the 1", the 3s fill the rest → "4 × 3 = 12". Badge 12 on `5·3·3·1`, `5·3·2·2`, `4·4·3·1`, `4·3·3·2`
    (all one-pair sets; they pop together after the example).
  - L4: `5·5·1·1`: "4 × 3, ÷ 2 = 6" (no intermediate 12 on screen: the voice doesn't say it; show picking kids 1,2 and 2,1 as the same pair). Badge 6 on `5·5·1·1` and `4·4·2·2`.
  - L5: `3·3·3·3` badge 1.
  - L6: column-5 sum row: `6 + 24 + 12 + 12 = 54`.
  - L7: column-4 sum row: `12 + 6 + 12 = 30`.
  - L8: total `54 + 30 + 1 = 85` → answer reveal (choice C turns success green, chime at END of the line). This is the strong motion beat.
- Check: the badges for column 5 in chip order are 6, 24, 12, 12; column 4: 12, 6, 12. The sum rows must match that order.

**sol2-dividers** (chapter "Solution 2: candies and dividers")
- L1: 4 kids with piles; one candy drops onto each (locked/grey). Readout `12 − 4 = 8 extras left` (8 green candies in a row below).
- L2: limit bar on each pile at 5 total; label "1 + 4 = 5" → "at most 4 more each".
- L3: limit bars fade (dashed ghost); the 8 candies line up in a row with 3 violet bars appearing next to them.
- L4: animate ONE example arrangement: `★★|★★★||★★★` → brackets: kid 1 gets 2, kid 2 gets 3, kid 3 gets 0, kid 4 gets 3 extras
  (sum 8; kid 4's 3 extras is under the limit, fine; kid 3 gets 0 extras = 1 candy total). Then a second arrangement by moving the bars one slot at a time
  (step, don't tween through slots). Title tag "stars and bars".
- L5: slots numbered 1–11 under the row; `8 + 3 = 11 spots`.
- L6: three slots highlight as divider spots; formula `(11 × 10 × 9) ÷ (3 × 2 × 1)`.
- L7: `= 165` with a tag "no limit yet".

**sol2-remove**
- L1: kid 1's pile grows past the dashed limit (extras ≥ 5 → total ≥ 6), pile glows red; text "5 or more extras = 6+ candies".
- L2: 5 extras drop onto kid 1 at once (red); `8 − 5 = 3 left`; a new row of 3 candies + 3 bars, `3 + 3 = 6 spots`.
- L3: `(6 × 5 × 4) ÷ (3 × 2 × 1) = 20` "bad ways".
- L4: the red glow moves kid 1 → 2 → 3 → 4 (step), a "×4" counter; `4 × 20 = 80`.
- L5: kids 1 and 2 both red with `5 + 5 = 10 > 8` and a red ✗.
- L6: tag "nothing removed twice".
- L7: `165 − 80 = 85` (success green; chime at line end).
- L8: side-by-side mini cards "List: few cases" vs "Dividers: long lists, more kids or candies".

**traps** (chapter "Common traps"): one trap card per choice (red outline, choice letter + value big, the working under it).
- L1: card E 165: a stars-and-bars row with ALL 8 stars after the last bar (`|||★★★★★★★★`) → kid 4 gets 1 + 8 = 9; "9 > 5" in red.
- L2: card B 80: `4 × 20 = 80` with a "kept the bad ones" tag; the correct `165 − 80` shown faint beside it.
- L3: card D 125: "limit 5 EXTRAS?" with the pile showing 1 + 5 = 6 allowed (red ✗ on 6 > 5).
- L4: "over = 6+ extras", `8 − 6 = 2 left`, 2 candies + 3 bars, `2 + 3 = 5 spots`.
- L5: `choose 3 of 5 = 10` (no product on this card; the voice doesn't say one), then `165 − 4 × 10 = 125`.
- L6: card A 65: `165 − 5 × 20 = 65` (the fifth 20 struck red).
- L7: "only 4 kids" (4 avatars, no fifth) and "no way has 2 kids over".
- L8: habit card: "After the minimum, rewrite the limit: at most 5 → at most 4 more". Each card must show exactly the numbers its line says.

**variant** (chapter "Your turn: ten candies")
- L1–L2: variant card: "Four kids share 10 identical candies. Each gets at least 1 and at most 4. In how many ways?" with TEN and FOUR highlighted.
  Do not show the main answer 85 here.

**try2** (pause, hold 5): `<Countdown seconds={5}>`, the variant card visible.

**variant-answer** (chapter "Ten candies: the answer"): equation rows on a right panel, kids + rows on the left.
- L1: `10 − 4 = 6 left`, "at most 3 more each" (1 + 3 = 4).
- L2: 6 stars + 3 bars, `6 + 3 = 9 spots`; `(9 × 8 × 7) ÷ (3 × 2 × 1) = 84`.
- L3: "4+ extras is over"; `6 − 4 = 2 left`; 2 stars + 3 bars, `2 + 3 = 5 spots`.
- L4: `(5 × 4 × 3) ÷ (3 × 2 × 1) = 10` per kid.
- L5: `4 × 10 = 40`; `4 + 4 = 8 > 6` ✗.
- L6: `84 − 40 = 44` success green (chime at line end). verify.py also checks 44 by listing.

**recap** (chapter "Recap")
- L1: three-step card: ① "Hand out the minimum" ② "Count with dividers, no limit".
- L2: ③ "Take away the over-limit ways, once per kid".
- L3: check box "Can 2 kids go over at once? If yes → one more step".
- L4: `<SignOff start={at(scene, 3, 0.1)} text="Enjoy your candy!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"12 Candies, 4 Kids"** with a smaller second line **"1 to 5 each: how many ways?"** (or just "How many ways?").
Figure: the 4 kid avatars with candy piles of different heights and the dashed red limit line at 5, one pile pushing against the line.
Never show 85, 165 or 80, no stars-and-bars count, no choice row.

## meta.json text
- title: `AMC 8 Practice: Stars and Bars with a Limit — 12 Candies, 4 Kids` (64 chars)
- description:
```
AMC 8 practice problem on sharing identical candies with a minimum and a maximum, solved by listing cases and by stars and bars. (Level 5 of 5)
Four kids share 12 candies, and each gets 1 to 5. We make a careful list, then learn the candies-and-dividers trick and how to remove the cases that break the limit.
Then try a variant on your own!

<chapter lines from tts.py>
```
- pinned_comment: `Four kids share 12 identical candies. Each kid gets at least 1 and at most 5 candies. In how many ways can the candies be shared? Comment your answer before you watch the solution!`
