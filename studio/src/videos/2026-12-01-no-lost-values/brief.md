# Builder brief: 2026-12-01-no-lost-values
Question `amc_practice_amc10_counting_template:c2-059`. Answer **D = 1305**. Variant ({1,2,3,4}) = **148**. 59 lines. Hook pattern: surprise.
App-first (`"mp4": "pending"`): no full render. Builder fills the CHAPTERS line in meta.json description from tts.py.
Note: sibling `2026-12-01-arrows-to-homes` is f(f(x)) = f(x) (answer 196); this one is the *shuffle* version and 196 is our trap B. Not a duplicate (different condition, different count).

## Core figures (reuse across scenes)
**Three-row map ("ladder")**, left stage ~x 220–1100: rows of number discs 1..5 at x = 300, 480, 660, 840, 1020, r = 40, labels 56 px.
- Row A y = 190 label "x", Row B y = 420 label "f(x)", Row C y = 650 label "f(f(x))". Straight arrows A→B (first step) and B→C (second step).
- Row B discs that are hit = "values": filled primary green #0cc281; unhit = grey outline. Row C hit discs: green if the count matches, the lost one red #ef4343.
- Right panel (x ≥ 1180): two counters "different values: f(x) → n", "f(f(x)) → n".
- Second-step arrows come ONLY from lit Row-B discs (that's the point of sol1-key line 3).

**Loops-and-tails graph** (sol2, thumb): nodes 1 (520,260), 2 (780,260), 3 (650,480); loop arrows 1→2→3→1 (purple #7b61ff, curved, clockwise); tails 4 (300,170) → 1 and 5 (900,560) → 3 (grey-green straight arrows). Check: f = (2,3,1,1,3) passes (verify.py). No node coincidences, no symmetric look that implies anything.

## Scenes
- **intro** (chapter The question, ≤ 8 s): ladder from frame 0 with f = all → 4 (every A arrow into B-4, B-4 → C-4). L0: counters "1 → 1" pop with a green check "passes". L1: stamp "pass?" / "fail?" chips; question card starts sliding in at end.
- **question**: full prompt card (KaTeX): f: {1,2,3,4,5}→{1,2,3,4,5}; list f(f(1)),…,f(f(5)) has as many different values as f(1),…,f(5). Highlight the two lists on L2/L3. Choices row on L4–L6 (A 120, B 196, C 1185, D 1305, E 3125, ≥ 48 px). L7 name line.
- **asked**: L0 Row A → Row B arrows of a generic f; L1 highlight "different values" with Mark sweep, caption chip "second step: lose none".
- **try1**: pause card, Countdown seconds = 5, question + choices visible.
- **sol1-key** (chapter "Solution 1: Shuffle the values"):
  - L0 light up Row B values, brace "k values" (letter k).
  - L1 trace one path x → y (A→B arrow glows). L2 the B→C arrow from y glows; label "second list = f(values)".
  - L3 "k in → at most k out" (funnel / Tex k → ≤ k). L4–L5 B→C arrows land on k different discs, which are themselves green values (arrow from B-value to C, ghost back up to B to show "a value too").
  - L6 big Tex "f shuffles its values" (strong beat).
  - L7 PASS example f = 1→2, 2→1, 3→1, 4→2, 5→2: values {1,2}, second step swaps them, C has {1,2}; counters 2 → 2, green check.
  - L8 FAIL example f = 1→2, 2→3, 3→3, 4→3, 5→3: values {2,3}, both go to 3; C has only {3}; disc 2 flashes red "lost"; counters 2 → 1, red cross.
  - L9 back to the pass example; all values return.
- **sol1-count**: table builds row by row (right or center), columns: # values | pick | shuffle | others | total.
  - k=1: 5 | 1 | 1 | 5 ; k=2: 10 | 2 | 2·2·2 = 8 | 160 ; k=3: 10 | 6 | 3·3 = 9 | 540 ; k=4: 5 | 24 | 4 | 480 ; k=5: 1 | 120 | – | 120.
  - L3 small inset: 2 values swapped, the 3 other numbers each with 2 arrow options.
  - L9 sum row 5 + 160 + 540 + 480 + 120; L10 = 1305, Answer badge D, chime at end of line.
- **sol2** (chapter "Solution 2: Loops and tails"): loops-and-tails graph. L0 draw arrows one by one; L1 loop glows purple, animate a dot circling; L2 tails 4, 5 glow and their arrows land on loop nodes; L3 add a red dashed arrow 4 → 5 (onto a tail) with a red ✕, text "value 5 lost after two steps", then remove; L4 table header "tails | pictures"; L5 "0 tails: 120 (= 5!)"; L6 "1 tail: 5 × 24 × 4" ; L7 "= 480", then faint rows 2 tails 540, 3 tails 160, 4 tails 5 (= same numbers as Solution 1, reversed order) and the sum 1305; L8 "when: same function applied again and again" chip.
- **traps** (chapter Common traps): one red trap card per choice, sum shown:
  - A 120 = 5! (only one-to-one). L1 show the constant function mini-ladder passing (all → one spot).
  - B 196 = 5 + 80 + 90 + 20 + 1 (values kept fixed: each loop is a self-loop). L3 show a 2-value swap with "shuffle ✓ / freeze only ✕".
  - C 1185 = 1305 − 120 = 5 + 160 + 540 + 480.
  - E 3125 = 5⁵ (no rule).
- **variant** (chapter "Your turn: a variant"): card f: {1,2,3,4} → {1,2,3,4}, same rule. try2: Countdown 5.
- **variant-ans**: table: 1 value 4; 2 values 6 × 2 × 2·2 = 48; 3 values 4 × 6 × 3 = 72; 4 values 24; sum 4 + 48 + 72 + 24 = 148 (answer badge, chime at end of last line).
- **recap** (chapter Recap): key sentence card "Second step loses no values ⇒ f shuffles its own values"; then 3-step strip "pick values → pick shuffle → others point to a value"; last line `<SignOff text="Keep that pencil moving!" />`.

## Thumb (`<slug>-thumb`)
Chip "AMC 10 Practice". Hook "Think It's 196?" (196 in red #ef4343), 96 px. Figure: the loops-and-tails graph, big (purple loop 1→2→3→1, tails 4→1, 5→3). No answer, no choices.
Title chosen: "Apply f Twice, Lose No Values: How Many? | AMC 10 Counting" (58 chars). Thumb hook shares no key words.
