# Episode designs 10–12 (main session, 2026-12-08)

Same rules as `designs-6-9.md` (read its header: slugs dated 2026-12-08, design = starting point, verify everything,
clarity first). Earlier episodes, for recall lines and continuity: 1 pixels (grid of numbers 0–255; 0–255 = 256 = 2⁸),
2 word map, 3 closeness, 4 neuron ("tiny decider" / 小判断器: multiply, add, compare with a threshold), 5 best line
(error), 6 downhill (gradient descent: learning = walking downhill on the error), 7 next word (chances; "language
model"), 8 creativity dial (temperature), 9 edges (a 3×3 filter: multiply and add; layers of filters: edges → shapes →
parts; ep 9 ends "Next time: why one line isn't enough, and how layers of deciders fix it."). Each episode's tease
names the next one. zh terms already used: 小判断器 / 判断器, 权重, 门槛, 可能性, 旋钮, 滤波器, 词语地图.

Fetched sources (quote only these; hedge words always):
- [RESNET] He, Zhang, Ren, Sun 2015, "Deep Residual Learning for Image Recognition", arXiv 1512.03385 (abstract):
  "On the ImageNet dataset we evaluate residual nets with a depth of up to 152 layers---8x deeper than VGG nets";
  "We also present analysis on CIFAR-10 with 100 and 1000 layers." (Episode 1 already mentioned ResNet's 224×224 crops.)
- [LIME] Ribeiro, Singh, Guestrin 2016, '"Why Should I Trust You?"' (KDD; arXiv 1602.04938 v3, §6.4, Fig. 11):
  task "distinguishing between photos of Wolves and Eskimo Dogs (huskies)"; training images "hand selected such that
  all pictures of wolves had snow in the background, while pictures of huskies did not"; "We trained this bad
  classifier intentionally"; on new images "the classifier predicts "Wolf" if there is snow (or light background at the
  bottom), and "Husky" otherwise"; Fig. 11a "Husky classified as wolf". The image COUNTS in the fetched text were garbled:
  don't state how many photos it used.

---

## Ep 10 · `2026-12-08-ai-layers` · neural-network layers ("1 Line Isn't Enough")
- **Idea**: one decider can only split the plane with one straight line. Some patterns need more: put deciders in
  layers, and the next decider combines their answers. That's a neural network.
- **Tiny version**: dots on a 0–4 grid, two colours in a checkerboard-like pattern no single line can split, e.g.
  blue at (1, 1) and (3, 3), red at (1, 3) and (3, 1) (verify by brute force over many lines that no line splits them,
  or argue it in kid words: any line that puts both blues on one side…). A decider with inputs x and y: score =
  x + y, compare with a threshold → its "yes" side is one side of a line (link ep 4: inputs × weights, here both weights 1).
- **Two deciders**: D1: x + y ≥ 3 (yes for all but (1, 1)); D2: x + y ≥ 5 (yes only for (3, 3)). Layer 2: a third
  decider takes D1 and D2 as inputs: score = 1 × D1 − 1 × D2, red if score ≥ 1 → red exactly in the stripe between the
  two lines. Show it as regions coloured on the plane. (Author may pick better numbers; keep it exact in verify.py.)
- **Try-its**: (1) which region is the point (2, 2) in / what colour does the network give it (x + y = 4 → D1 yes,
  D2 no → score 1 → red); (2) compute layer 2's score for a given point, or decide whether one line can do a simpler
  pattern. Pause-first wording.
- **Name**: "neural network" / "layers" (one new word: "layer"; "neural network" may be said once as the full name).
- **Scale**: real image AIs stack many layers; [RESNET] in 2015, image AIs with up to 152 layers; the same team also
  tried 1,000 layers on a smaller set of pictures. Every layer is deciders/filters doing multiply-and-add (eps 4, 9),
  and nobody picks the lines by hand: they're learned by walking downhill (ep 6).
- **Limit**: more layers = more numbers to learn = more examples needed; and it gets hard to say WHY a big network
  decided something (sets up ep 12 lightly). Keep hedged.
- **Math used**: coordinates, adding, comparing (inequalities: ≥), regions of the plane (grade 6–8).
- **Challenge**: a point + the two deciders + the layer-2 rule → which colour / which score; or which of 5 points is
  red. Slips: forgetting the minus weight, using > instead of ≥ (avoid ties unless the rule says), mixing x and y.
  State every threshold and direction.
- **Thumbnail**: tangled red/blue dots with one line failing (✗) vs. two lines making a stripe (✓) glowing; hook e.g.
  "1 Line ISN'T Enough" (title must not repeat its words).
- **Tease ep 11**: "Next time: how twenty yes-or-no questions can find one thing in a million."

## Ep 11 · `2026-12-08-ai-20-questions` · decision trees, bits ("20 Questions to a Million")
- **Idea**: a good yes/no question cuts the possibilities in half. Halving again and again is powers of 2: 4
  questions → 16, 10 → 1,024, 20 → 1,048,576. Some AIs (decision trees) learn which question to ask first from data;
  and every number a computer stores is made of yes/no answers called bits (ep 1: 0–255 = 256 = 2⁸ = 8 bits).
- **Tiny version**: guess a secret number 1–16 in 4 questions ("Is it more than 8?"). Show the halving: 16 → 8 → 4 →
  2 → 1. A bad question ("Is it 7?") usually only rules out one number.
- **Tree for data**: a tiny table (e.g. 8 animals with yes/no features: has fur? can fly? lives in water?) and a tree
  of 3 questions that tells all 8 apart; a decision-tree AI picks the question that splits the examples most evenly
  first (simplified, true: real trees use a "how mixed is each side" score).
- **Try-its**: (1) how many questions for 1–1,000? → 10 (2⁹ = 512 < 1,000 ≤ 1,024 = 2¹⁰); (2) follow the tree / the
  answers yes, no, yes… to find the secret number or animal. Pause-first wording.
- **Name**: "decision tree"; and "bit" (say one is the main new word; the other can be a short aside).
- **Scale**: 20 questions → 1,048,576 ("about a million"); 30 → over a billion (verify). Computers: everything is bits
  (ep 1's 0–255 is 8 bits). No sourced facts needed; no product numbers.
- **Limit**: a tree that keeps asking questions until every training example has its own leaf can memorise quirks
  instead of learning the pattern: it gets the examples perfect and new cases wrong (sets up ep 12). Hedged.
- **Math used**: halving, powers of 2, exponents (grade 5–7).
- **Challenge**: e.g. the fewest yes/no questions that always find a number from 1 to 500 → 9 (2⁸ = 256 < 500 ≤ 512).
  Slips: 8 (256 is too few), 10, 250 (half), 500. Use numbers different from the try-its.
- **Thumbnail**: a question tree fanning out to a huge number; hook e.g. "20 Questions = 1,000,000?" (title must not
  repeat its words; never the challenge's answer).
- **Tease ep 12**: "Next time: when AI gets it wrong, and how to catch it."

## Ep 12 · `2026-12-08-ai-wrong` · overfitting and biased data ("When AI Gets It Wrong") — SEASON FINALE
- **This is the last row of `episodes.md`**: `challenges.py` makes its challenge answer go in the pinned comment ("I'll
  post the answer in the pinned comment"), not the next video. The summary closes the season: one line each for a few
  of the 12 ideas ("pictures are numbers, words are points, … learning is walking downhill …"), "AI is math you know",
  and a warm sign-off (no promise of a season 2 date).
- **Idea 1, too perfect (overfitting)**: ep 5's plant data (1, 3), (2, 4), (3, 7), (4, 10) and its rule A "double the
  day, add one" (total error 2). A wiggly curve that goes through all four dots exactly (error 0: "perfect!"). Then a
  new day: compare both guesses with a new measurement (author picks a believable one, e.g. day 5 → 11 cm). The wiggly
  rule's guess is far off. CAREFUL (main session checked): the exact cubic through those 4 dots gives 11 at day 5 (same
  as rule A: no contrast!) and 8 at day 6 (the plant shrinks!). Use day 6 (rule A: 13), or a different wiggle; verify. verify.py computes the wiggly curve exactly (the cubic through the 4 points, or a simpler
  wiggle the kid can check at the dots) and its day-5 guess. Lesson: test on examples the AI never saw; a rule that
  fits too perfectly may have memorised the noise. Mean error on new points is the fair score.
- **Idea 2, the wrong clue (biased data)**: a toy photo table first (e.g. 10 wolf photos, all with snow; 10 husky
  photos, none with snow) → a rule "snow → wolf" scores 100% on these photos, and fails on a husky in snow. Then the
  real story [LIME]: in 2016 researchers did this on purpose to test whether people would spot it; their classifier said
  "wolf" whenever there was snow. Draw generic animals/photos (gen_image allowed for a husky in snow; say AI-generated).
- **Try-its**: (1) which rule predicts the new dot better (mean or single error on the new point); (2) with the photo
  table: what does "snow → wolf" say about a husky on snow, and what fraction of a new mixed test set does it get right?
  Pause-first wording.
- **Name**: "overfitting" (one new word); "biased data" may be described in words, not as a second term.
- **Math used**: mean, fractions/percent, samples (grade 5–7).
- **Limit / honesty**: AIs can be wrong in ways that look confident; checking with new examples and with people who
  understand the data is part of the job. Curious, not scary.
- **Challenge** (answer in the pinned comment): e.g. a rule's errors on new examples → its mean error, or which of two
  models is better on a test set; slips: averaging the training errors, dividing by the wrong count, picking the
  perfect-on-training model.
- **Thumbnail**: a perfect-fit wiggle through dots vs. a new dot far away (✗); or a husky in snow labelled "WOLF?";
  hook e.g. "TOO Perfect?" / "Why It Said WOLF".
