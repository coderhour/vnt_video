# Builder brief: 2026-11-15-marbles-red-ahead

Contract: `narration.json` + `verify.py` (re-run `python3 verify.py` after any reword). Don't change any maths or meaning.
Question: bank `amc_practice_amc8_counting_template:c1-1000` (no figure in the bank; we draw our own). AMC 8-style, Level 5.
Hook pattern = which is bigger / guess first ("better than a coin flip, or worse?"). 59 lines (~6:40).
Copy structure from `2026-11-15-sat-median-doubling` (newest layout) and `2026-10-29-dot-grid-squares` (counting visuals).

## Question card (on screen by ~8 s)
Prompt (KaTeX/text): "A bag has 3 red and 3 blue marbles. All six are drawn one at a time without replacement. What is the
probability that at every moment during the drawing, at least as many red marbles as blue marbles have been drawn?"
Choices: A `\dfrac{1}{20}`  B `\dfrac{1}{6}`  C `\dfrac{1}{4}`  D `\dfrac{1}{3}`  E `\dfrac{1}{2}`. Answer **C = 1/4**.
Colours: red marble = `#ef4343`-ish but use a DIFFERENT red from the trap red if possible (e.g. marble `#e8505b` with a white
highlight dot), blue marble `#3b82f6`. Since `#ef4343` also means "trap", keep trap marks as ✗ / strike-throughs, not just colour.
Draw letters R / B inside marbles and slots (colour-blind safe). Fractions with `\dfrac`, ≥ 48 px.

## THE ANSWER LEAK (most important)
- No "5" good-order count, no "1/4", no highlighted choice C before sol1-tree L7 ("Five over twenty is … one over four! Choice C").
  Order numbers 1–5 appear one per tree leaf as narrated (L1, L3, L3, L5, L5) — fine, that's the count building up.
- The Pascal numbers on the grid appear only in sol2, one at a time as narrated. Never show a numbered grid earlier (intro/question/Thumb).
- Hook chips in intro: "Better than ½?" / "Worse?" neutral grey — no verdict colour.
- Variant: no 9, 15, 3/5 before variant-sol (15 on L4, 9 on L3, 3/5 on L5).

## Scenes (key visuals per line)
- **intro** (frame 0): a bag with 3 red + 3 blue marbles; a row of 6 empty draw slots; a live scoreboard "R 0 · B 0".
  L1: marbles fly into slots in a demo order R, B, R, R, B, B (scoreboard ticks; this order IS good, but don't say so — no ✓). L2: a
  coin icon "½" between two grey chips "better?" / "worse?". Hold the figure.
- **question**: full prompt card + choices A–E by ~8 s; bag + slots shrink to the side. L5 choices highlight one by one (all neutral).
  L6 "Hi, I'm Vantee." nothing new.
- **asked**: L1 scoreboard "reds so far : blues so far" big. L2 demo: R, B → scoreboard 1 : 1 with a green "tie OK" tag; then show
  a bad start B → 0 : 1 with red ✗ "blue ahead". L3 goal row "P(blue never leads) = ?".
- **try1**: PauseCard, `Countdown seconds={5}`, prompt + choices visible.
- **sol1**: L1 title "Make an organized list". L2 one row of 6 colour slots (R B R R B B example). L3 six slots, three get a red
  tag "pick 3 spots for red". L4 row `\dfrac{6·5·4}{3·2·1} = 20` (on L4 per spoken order: L4 is "Six times five…", L5 "That's twenty").
  L5 "20 colour orders, all equally likely" — optionally a faint 4 × 5 thumbnail wall of all 20 rows (no good/bad marking yet).
  L6 tree root: "R" chip (a "B" chip greys out with ✗ "blue leads").
- **sol1-tree**: build a left-to-right tree, each node shows its chip + running score (R–B):
  ```
  R(1-0) ─ R(2-0) ─ R(3-0) ─ B B B            → leaf ① RRRBBB            (L1)
                  └ B(2-1) ─ R(3-1) ─ B B     → leaf ② RRBRBB            (L2 branch, L3 leaf)
                           └ B(2-2) ─ R ─ B   → leaf ③ RRBBRB  (tie)     (L3)
         └ B(1-1 tie) ─ R(2-1) ─ R(3-1) ─ B B → leaf ④ RBRRBB            (L4 node, L5 leaf)
                                └ B(2-2) ─ R ─ B → leaf ⑤ RBRBRB         (L5)
  ```
  L4: after R B (tie) a ghost "B" branch with ✗ (blue would lead). Ties get a small "tie" tag. L6 the 5 leaves glow, "5 good / 20".
  L7 row `\dfrac{5}{20} = \dfrac{1}{4}` + Answer chip + choice C highlight; chime at END of the line.
- **sol2** (maths orientation, y up — "up" in narration = screen-up): 4 × 4 dots, x = reds drawn (0–3), y = blues drawn (0–3),
  start (0,0) bottom-left, finish (3,3) top-right. Spacing ~150 px, grid on the left ~600 px, rows on the right.
  L1 a sample order (R B R R B B) traced as a walk. L2 arrow legend "R = → right", "B = ↑ up". L3 start/finish dots labelled.
  L4 row "ups ≤ rights at every step". L5 dashed diagonal y = x from (0,0) to (3,3) draws; the 6 dots above it (y > x:
  (0,1),(0,2),(0,3),(1,2),(1,3),(2,3)) fade grey / get a soft red tint as "off-limits"; caption tag "touching is OK".
  L6 a small "ways in" label idea. L7 bottom row (0,0)…(3,0) get "1" one by one, right-pointing arrow.
  L8 arrows "←+↓" showing the adding rule on one example dot; off-limits dots show "0" in grey.
  L9 dot (1,1): 0 (from (0,1), grey) + 1 (from (1,0)) → "1". L10 (2,1) → 2, (3,1) → 3.
  L11 (2,2): 0 + 2 → 2; (3,2): 2 + 3 → 5. L12 corner (3,3): 0 + 5 → 5 (highlight).
  L13 SAME grid re-numbered without the wall (fade the line + greys): rows y=1: 1 2 3 4, y=2: 1 3 6 10, y=3: 1 4 10 20;
  corner "20"; row `\dfrac{5}{20}` again (small check, no chime). L14 two badges: "list: small cases" / "grid: big cases".
- **traps**: four cards, wrong value in red, fix underneath.
  L1–L2 "1/6 and 1/3": row "20 equally likely orders → answer = k/20"; `\dfrac{1}{6} = \dfrac{3⅓}{20}` and
  `\dfrac{1}{3} = \dfrac{6⅔}{20}` with red ✗ "not whole". (Use `3\tfrac13`, `6\tfrac23` in KaTeX.)
  L3–L4 "1/3 = 5 good ÷ 15 bad" in red, fix "5 ÷ 20 (all orders)".
  L5–L6 "1/20 = only RRRBBB" in red; then the slot row R B R B R B with green ✓ "ties OK".
  L7–L8 "1/2 = only draw 1 checked" in red; slot row R B B with scoreboard 1 : 2 and red ✗ at draw 3.
- **variant**: card "4 red, 2 blue, all six drawn. P(blue never ahead of red)?" + bag of 4 red + 2 blue. try2 PauseCard seconds=5.
- **variant-sol**: grid 5 × 3 dots (x 0–4, y 0–2), diagonal y = x from (0,0) through (2,2), off-limits dots (0,1),(0,2),(1,2).
  L1 grid + legend. L2 bottom row 1 1 1 1 1, row y=1: (1,1)…(4,1) = 1, 2, 3, 4. L3 row y=2: (2,2)=2, (3,2)=5, (4,2)=9 (highlight 9).
  L4 row `\dfrac{6·5}{2·1} = 15`. L5 `\dfrac{9}{15} = \dfrac{3}{5}` Answer chip, chime at END. L6 small note "more reds → fewer ways to fall behind".
- **recap**: 2 rule rows ("Order matters? → walk on a grid", "count walks on/below the line ÷ all walks") + the small 3×3 numbered grid,
  then `<SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />` on the last line (line index 2).

## Thumb (`ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Red never behind?"** Figure: the bag of 3 red + 3 blue marbles and the row of 6 slots,
first slots filled R, B, R with a "?" in the rest. NO numbered grid, no 1/4, no choice row.

## Packaging (write `videos/2026-11-15-marbles-red-ahead/meta.json`)
- title: `AMC 8 Practice: Marble Probability and Grid Paths — Red Never Behind?` (69 chars)
- description:
  ```
  AMC 8 practice problem on probability with marbles, solved by listing color orders and counting grid paths (Level 5 of 5).
  Three red and three blue marbles are drawn one by one. What's the chance blue never gets ahead?
  We make an organized list, then turn each order into a walk on a grid and count with Pascal-style adding.
  Plus the traps behind every wrong choice, and a variant to try yourself.

  CHAPTERS
  ```
  (replace the literal CHAPTERS line with the tts.py chapter list)
- pinned_comment: `A bag has 3 red and 3 blue marbles, drawn one at a time without replacement. What's the probability that at every moment at least as many reds as blues have been drawn? Comment your answer before you watch the solution!`
- created `2026-11-15`, question_id `amc_practice_amc8_counting_template:c1-1000`, posts `[]`, no `status`.
