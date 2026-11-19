# Builder brief: 2026-11-15-sat-random-assignment

Contract: `narration.json` + `verify.py` + `question.json` (bank sat_math_data_analysis_template:c2-5934). Don't change any maths or meaning.
SAT, not AMC: on-screen marker "SAT-style" (never "AMC"); Thumb chip "SAT Math Practice". Never write "SAT" as a bare noun on screen.
Viewers are teens 14–17: same Vantee style, slightly less babyish visuals. No Desmos panel in this video (not graphable).
This is a WORDS question (study design), not a graph question: the teaching visuals are dot crowds, labelled claim cards,
check/cross stamps and a 2×2 grid. Build them exactly as below; do not substitute generic text slides.

## THE ANSWER LEAK (most important)
Answer = C (athletes of every age in the country). Until sol1c line 4 ("So C is the claim that can NOT be supported!"):
- No 2×2 grid anywhere (it first appears in sol2). No map / country outline / "everyone outside the camp" picture before sol1c line 3.
- No ✓ / ✗ on any choice card, no card dimmed, greyed, struck or coloured differently. All four cards identical style.
- Short names on the cards are neutral restatements only (below), never evaluations ("too far", "overreach").
- Intro L2 says "which claim goes too far": show no card highlighted there (cards may not even be on screen yet).
- Thumb: no letter C, no map, no grid, no "country". Variant: no ✓ on B and no grid box highlighted before variant-sol line 5.

## Choice cards (used from `question` on)
Four labelled cards, A–D (SAT letters). Each card: big letter badge + short name (bold, ≥ 44 px) + the full sentence underneath
(smaller, ≥ 30 px) while it is being read in `question`; after `question` the cards shrink to letter + short name only.
- A "This camp, likely cause" — full: For campers at this camp, the new routine likely lowers the number of injuries.
- B "All 1,500 campers" — full: The result likely applies to all 1,500 campers at the camp.
- C "Every age, whole country" — full: The new routine would lower injuries for athletes of every age in the country.
- D "Not just luck" — full: The difference is not likely due only to which campers ended up in each group.
(asked L2 speaks the short names "this camp / all fifteen hundred / every age, whole country / not just luck": on screen keep the
card names as above; that's the shown version of those words.)

## Figure: the camp crowd (reused all through)
- A big rounded "CAMP · 1,500 campers" box of small dots (draw ~300 dots as a stand-in grid, labelled "1,500"; do not claim the dot
  count is 1,500). Dots in 3–4 muted colours/sizes (= different ages/heights/past injuries), mixed evenly, seeded positions.
- "Picked at random": 200 dots (draw ~40 highlighted, label "200") lift out of the box into a "Study · 200" panel.
- "Assigned at random": the 200 split into two side-by-side groups labelled "Stretching · 100" (primary green #0cc281) and
  "Usual warm-up · 100" (violet #7b61ff). Same colour mix visible in both groups.
- Deterministic: seeded randomness only.

## Scenes (key visuals per line)
- intro (frame 0): the "Study · 200" panel of mixed dots already on screen. L1: the dots shuffle (seeded) and split into the two
  groups of 100; each colour ends up roughly even on both sides; small tag "chance only · nothing measured". L2: question-mark chip
  "Which claim goes too far?" No cards highlighted.
- question: prompt card (KaTeX not needed; plain text, "NOT" in caps) with the crowd figure small beside it; by ~8 s the full prompt
  and the four cards A–D are on screen. L2 picked 200 of 1,500 (dots lift out). L3 split 100/100 (labels). L4 tag on the green group
  "far fewer injuries" (no numbers: the bank gives none, so never invent injury counts). L5 highlight "can NOT be supported".
  L6–L9: the card being read expands with its full sentence; the others stay small. L10 Vantee name line, no new visual.
- asked: L1 "NOT" highlight sweep (red underline) in the prompt + sub-label "3 are backed · find the 1 that isn't".
  L2 the four cards settle into a row with short names (as above).
- try1: PauseCard, `<Countdown seconds={5}>`, prompt + cards still visible.
- sol1 (chapter "Solution 1: ask two questions"): left panel header "Q1: Who was sampled? How?" (stays for sol1–sol1c).
  L2 the 200 dots lift out of the CAMP box (arrow "at random"). L3 small pot-and-spoon icon: "random sample = fair taste of the camp".
  L4 a dashed boundary around the CAMP box labelled "result reaches: this camp (all 1,500)"; nothing outside it yet.
- sol1b: second header "Q2: Who got the stretching? Random draw → random assignment". L2 the 200 dots, 40 of them orange
  "gets hurt easily" (40 orange of 200 — draw 200 small dots here, exact count), then the shuffle into 100 + 100.
  L3 counters under each group, e.g. "19" and "21" for the shown shuffle (pick a seeded split inside 14–26, and the two must sum to 40),
  plus a range bar 14 … 26 with caption "≈ 98 shuffles in 100". L4 a faded lopsided example "10 | 30 — fewer than 1 in 1,000".
  L5 caption "groups start alike → far fewer injuries points to the routine (likely cause)". Say "likely", never "proves".
- sol1c: cards A–D return. L1 ✓ on A (tag "Q1 ✓ Q2 ✓") and ✓ on D (tag "Q2 ✓"). L2 ✓ on B (tag "Q1 ✓, no cause claim").
  L3 NOW zoom out: the CAMP box shrinks inside a large country outline / crowd of "athletes of every age" (adults, pros, other camps:
  three small labelled figure groups OUTSIDE the dashed boundary). C's arrow points outside the boundary. L4 ✗ on C, Answer chip
  "C" (chime at END of line), C card highlighted red-outlined "can NOT be supported".
- sol2 (chapter "Solution 2: the 2×2 grid"): a 2×2 grid, ~900 px wide. Rows (left side labels): "Random sample? Yes" (top), "No"
  (bottom). Columns (top labels): "Random assignment? Yes" (left), "No" (right). L2 draw the axis labels.
  L3 top-left box fills green: "cause ✓ · for the whole camp" + small camp-dot icon "← our camp".
  L4 top-right: "link only · for the whole group". L5 bottom-left: "cause ✓ · only the people studied". L6 bottom-right:
  "link only · only the people studied". Each box appears on its line. L7 a boundary line around the grid labelled "camp's edge";
  card C slides in from outside and is stopped at the edge (red ✗). L8 badge "cause words + who words → sketch the grid".
- traps (chapter "Common traps"): three trap cards in a row (A, B, D), each with a green ✓ "BACKED" stamp. L1 big "NOT" chip over them:
  "backed ≠ the answer". L2 A card: "trap: 'studies can't show cause'" → "random assignment → cause · and it says *likely*".
  L3 B card: "trap: '200 is too few'" → "random sample of 200 = fair picture of the camp". L4 D card: its full sentence with
  "not likely due only to" highlighted. L5 rewrite under it: "= probably not just a lucky split" ← "random assignment".
  L6 rule card, two rows: "random SAMPLING → who it covers" / "random ASSIGNMENT → cause?".
- variant (chapter "Your turn: a variant"): new figure: "LIBRARY · 3,000 members" dot box → "120 at random" panel; L2 the 120 dots
  then walk themselves (arrows "chose") into "Club" and "No club" groups, uneven sizes (self-chosen; do NOT show 60/60).
  L3 tag "club members read more books" + prompt "Which claim CAN be supported?" (CAN in caps). L4–L5 four variant cards (all identical
  style, no ✓): A "Club causes more reading", B "All 3,000 members: club members likely read more", C "Every library in the country",
  D "Gap not likely due to who chose". No grid on screen.
- try2: PauseCard, `<Countdown seconds={5}>`, variant cards visible.
- variant-sol: L1 dashed boundary around LIBRARY box, ✗ on C. L2 "random assignment? No — they chose"; some dots get a small book-stack
  icon ("eager readers") and mostly walk into the club. L3 caption "club could do nothing, gap still appears"; ✗ on A.
  L4 ✗ on D. L5 ✓ on B, Answer chip "B" (chime at end); the sol2 grid returns small with the TOP-RIGHT box (random sample yes,
  random assignment no) highlighted.
- recap: two rule rows: "Who was sampled, and how? → who the result covers" / "Randomly assigned? → can you say cause?".
  On the last line `<SignOff start={at(scene, 3, 0.1)} text="Ask both questions!" />`.

## Numbers on screen must match the voice
200, 1,500, 100 + 100, 40 orange of 200, 14 … 26, ≈ 98 in 100, 10 | 30, fewer than 1 in 1,000, 120, 3,000. All checked in verify.py.
No injury counts, no percentages of injuries (the bank gives "far fewer" only).

## Packaging
meta.json exists (title, description, contest "SAT", tags, pinned_comment, short.challenge 8). Replace the literal "CHAPTERS" line in
its description with the tts.py chapter list. Leave no "status". Thumb: ThumbFrame, chip "SAT Math Practice", hook "Cause or just
luck?" at 96 px, figure = the crowd split into two coloured groups (green / violet) with a "?" between them. No letters, no grid, no map.
