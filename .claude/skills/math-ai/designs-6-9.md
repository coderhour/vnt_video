# Episode designs 6–9 (main session, 2026-12-08)

Each author: read `author-brief.md` first; this file gives your episode's design. Slugs are dated 2026-12-08
(meta `created` 2026-12-08). The design is a starting point: keep its math, facts and limits; improve the wording,
toy numbers and pacing if you can, but recompute everything in `verify.py`. Length: clarity first (SKILL.md: aim ~5–8 min).
Earlier episodes, for recall lines and continuity: 1 pixels (a picture is a grid of numbers 0–255), 2 word map
(words as points; embedding), 3 closeness (straight-line distance; recommendations), 4 neuron ("tiny decider" /
小判断器: multiply each input by its weight, add, compare with a threshold), 5 best line (measure each mistake, total
and squared error; "measure, nudge, keep what helps"; ep 5's last scale line: "They work out which way to nudge each
number.").

Fetched sources (quote only these; hedge words always):
- [GPT3] Brown et al. 2020, "Language Models are Few-Shot Learners", arXiv 2005.14165 v4 (HTML):
  Table 2.1 row GPT-3 175B: batch size 3.2M tokens, learning rate 0.6×10^-4. Table 2.1 caption: "All models were trained
  for a total of 300 billion tokens." §2.1: "All models use a context window of nctx=2048 tokens." Appendix B: trained
  with the Adam optimizer, gradient clipping. §1: "a 175 billion parameter autoregressive language model". The paper does
  NOT literally say "predicts the next word": say "trained to guess what comes next, a piece of a word at a time" as our
  explanation, not as a quote.
- [ALEX] Krizhevsky, Sutskever, Hinton 2012, "ImageNet Classification with Deep Convolutional Neural Networks"
  (NeurIPS): "The first convolutional layer filters the 224 × 224 × 3 input image with 96 kernels of size 11 × 11 × 3";
  Figure 3: "96 convolutional kernels of size 11×11×3 learned by the first convolutional layer"; "The network has learned
  a variety of frequency- and orientation-selective kernels, as well as various colored blobs"; "roughly 1.2 million
  training images".

---

## Ep 6 · `2026-12-08-ai-downhill` · gradient descent ("Walking Downhill Blindfolded")
- **Promise kept from ep 5**: ep 5 ended "Next time: how AI finds the best rule by walking downhill, blindfolded!"
- **Idea**: the AI can't see the best setting. It can only measure the error where it stands, and check which way
  makes it smaller (the slope). So it steps downhill, again and again. Step size matters.
- **Tiny version** (continuity with ep 5): the rule "guess = w × day", one adjustable number w ("how many times the
  day"). Data: day 1 → 3 cm, day 2 → 6 cm. Total squared error E(w) = (w − 3)² + (2w − 6)² = 5(w − 3)²:
  w 0..6 → 45, 20, 5, 0, 5, 20, 45 (verify). Draw it as a valley: w on the floor, error as height. The blindfold:
  the AI only learns E at the w it tries.
- **Walk**: start w = 0 (error 45). Peek one step right, w = 1: 20, lower, so step. 2: 5. 3: 0. 4: 5, higher: stop at 3.
  The change per step (20 − 45 = −25, negative = going down) is the slope: negative numbers matter here.
- **Step size**: step 4 from 0: lands on 4 (error 5, better), then 8 (error 125) or back to 0 (45): both worse, stuck at
  4, never reaching 3 (too big jumps over the bottom). Tiny steps (0.1) get there but take 30 steps. Real training
  often shrinks the steps over time and makes them depend on how steep it is; say that simply and truthfully.
- **Try-its**: (1) You're at w = 6, error 45; w = 5 has error 20. Which way, and where do you land with step size 2?
  → w = 4. (2) Work out the error at w = 4 from the data: (4 − 3)² + (8 − 6)² = 1 + 4 = 5. Pause-first wording.
- **Name**: "What you just did has a name: gradient descent. Gradient means slope; descent means going down."
- **Scale**: big AIs do this for billions of numbers at once, each nudged by its own slope; they calculate the slope
  with math (calculus, in high school / college) instead of peeking. [GPT3]: the biggest model's step-size setting
  ("learning rate") was 0.00006 (0.6×10⁻⁴), tiny steps, and it saw about 300 billion pieces of text in training.
  Truth: the learning rate is a setting that scales the steps, not literally every step's length (Adam adjusts per
  number): say "a step-size setting".
- **Limit**: a hill with two dips (draw one): walking blindfolded you can stop in the small dip and think it's the
  bottom. Engineers use tricks to help; it's an active research area. Don't claim it always or never matters.
- **Math used**: negative numbers, squares, step size (grade 5–7).
- **Challenge** (this episode's math, multiple choice): a new valley table (e.g. E = (w − 5)² for w 0..8: 25, 16, 9,
  4, 1, 0, 1, 4, 9), a start, a step size, "step only if the error gets smaller": where does it stop? Choose numbers so
  the answer is NOT the bottom (step size lesson), every wrong choice a real slip (the true bottom, one step too far,
  ignoring the rule, wrong direction), no tie cases (equal errors) unless the rule says what to do. State the direction
  rule explicitly.
- **Thumbnail**: blindfolded hiker on a hill (gen_image photo) → glowing valley curve with a ball and step arrows;
  hook e.g. "Blindfolded MATH" / "Can't SEE the Answer?". No answer, no title words.
- **Tease ep 7**: "Next time: how a chatbot picks its next word."

## Ep 7 · `2026-12-08-ai-next-word` · language models ("Guess the Next Word")
- **Idea**: a chatbot writes one piece at a time. Each time, it scores every possible next piece and picks from the
  likeliest. At toy size: count, in a tiny story, which word follows each word; turn counts into fractions and percents.
- **Tiny version**: a 3–4 sentence story with repeated words, e.g. "the cat sat on the mat. the cat saw the dog. the dog
  sat on the cat." (author makes the best one; verify counts in verify.py). Count what follows "the": e.g. cat 3, mat 1,
  dog 2 → 3/6 = 1/2 = 50%. Bars = the AI view (the thumbnail's bar chart).
- **Write a sentence** by always picking the top word: it loops ("the cat sat on the cat sat on…"): a one-word memory
  is too short. Real models look at a long stretch of earlier text: [GPT3] context window 2048 pieces ("tokens"); a
  token is often a word or a piece of a word.
- **Try-its**: (1) the chance (fraction and percent) of a given next word after a given word, from the counts on
  screen; (2) a second count or the "which word comes next most often" from a new tiny sentence. Pause-first wording.
- **Name**: "language model" (one new word). Optional: "token".
- **Scale**: [GPT3] trained on about 300 billion tokens; 175 billion adjustable numbers (ep 4 recall). Modern chatbots
  get extra training after that to follow instructions and be helpful (true, general; no number).
- **Truth gate**: never "it's just autocomplete" or "it understands"; say: "it learned patterns from a huge amount of
  text, and it uses them to guess what comes next". It doesn't count word pairs like our toy: it computes the chances
  with its billions of numbers (say the simplification).
- **Limit**: it picks likely words, not checked facts, so it can write something that sounds sure but is wrong; check
  important facts.
- **Math used**: fractions, percent, probability (grade 5–7).
- **Challenge**: counts → a probability as a percent (or a fraction compare); wrong choices = real slips (dividing by
  the wrong total, counting the word itself, percent of the wrong word).
- **Thumbnail**: a generic chat bubble (no brand UI) → glowing bar chart of next-word chances; hook e.g. "It's GUESSING?".
- **Tease ep 8**: "Next time: why the same question can get a different answer: the creativity dial."

## Ep 8 · `2026-12-08-ai-creativity-dial` · temperature / sampling ("The Creativity Dial")
- **Idea**: after scoring the next words, the AI doesn't always take the top one. A dial (its name: temperature) sets
  how adventurous the pick is. Dial 0: always the top word, the same answer every time. Higher: it spins a spinner
  whose slices are the chances. Very high: chances get evened out, so odd words come up often.
- **Tiny version**: reuse ep 7's "the → cat 1/2, dog 1/3, mat 1/6" kind of chances (author picks; keep exact). A spinner
  with slices of those sizes (fractions of a circle; degrees optional: 1/2 = 180°). Expected counts: out of 60 spins,
  about 30 cat, 20 dog, 10 mat ("about": real spins vary; show one simulated run that's close but not exact).
- **The dial's math, exactly** (truth): temperature T turns chances p into p^(1/T), then re-shares them to add to 1.
  Kid version for T = 1/2: "square every chance, then re-share". Pick chances where it's clean, e.g. 1/2, 1/4, 1/4 →
  squares 1/4, 1/16, 1/16 → ratio 4 : 1 : 1 → 2/3, 1/6, 1/6: the top word gets likelier. For a hot dial (T = 2: square
  roots) pick chances like 16 : 4 : 4 : 1 → 4 : 2 : 2 : 1 if shown. verify.py computes p^(1/T) normalised for every value
  shown. Dial 0 = always the top word (the limit; how apps treat it).
- **Try-its**: (1) Dial 0: which word can never come next? (any non-top word) / what does it write every time;
  (2) expected count: with chances 1/2, 1/3, 1/6, about how many of 60 spins give "dog"? → 20. Pause-first wording.
- **Name**: "temperature".
- **Scale / real use**: apps and developers choose the setting: low for facts and math, higher for stories and
  brainstorming (true, general). No product names in title/thumbnail. No numbers unless sourced.
- **Limit**: a hot dial makes surprising, fun text but more nonsense; a dial of 0 is repetitive and still not
  guaranteed true (ep 7).
- **Math used**: probability, fractions of a circle, expected value ("about how many"), squares (grade 5–7).
- **Challenge**: an expected-count or a "square and re-share" question with clean numbers; slips: forgetting to
  re-share, using the wrong slice, counting dial-0 as random.
- **Thumbnail**: one dial at 0 vs. at max, the same prompt with two different story endings (generic bubbles); hook
  e.g. "Same Question, 2 Answers".
- **Tease ep 9**: "Next time: how AI finds the edges in a photo."

## Ep 9 · `2026-12-08-ai-edges` · convolution filters ("Spotting Edges")
- **Idea**: to find shapes, an image AI first finds edges: places where the numbers change fast. It slides a small 3×3
  grid of weights (a filter) over the picture; at each spot: multiply and add (ep 4's decider!).
- **Tiny version**: ep 1's filled HEART (8×8 of 0/1, `HEART` in `studio/src/videos/2026-12-07-ai-pixels/verify.py`; a
  filled shape gives clean edges, the smiley outline gives doubled lines). A simple filter, e.g. left column −1, middle 0,
  right column +1 (finds left/right edges): inside or outside the heart → 0; at an edge → big (+ or −). verify.py
  computes the full output grid; the screen shows it (dimmed except the cells being talked about).
- **Try-its**: (1) one output cell by hand: the 3×3 patch, the filter, nine multiplications, the sum; (2) predict: is the
  output in the middle of the heart 0 or big? (and why: no change). Pause-first wording.
- **Name**: "filter" (an image AI layer that slides filters is a convolution layer: say the name once if it helps).
- **Thumbnail / hook AI view**: ep 1's kitten photo (or a new gen_image photo) → its glowing edge outline, computed for
  real with the same kind of filter on the real pixels (as ep 1's `pixels.py`: the thumbnail is literally true).
- **Scale**: [ALEX] a famous 2012 image AI learned 96 filters in its first layer (11×11 across 3 colours), from about
  1.2 million training photos; many learned filters respond to edges at different angles ("orientation-selective")
  and to colour blobs. Key truth: these filters were LEARNED (ep 5–6), not hand-made like ours.
- **Limit**: one filter sees only a tiny patch: an edge isn't a cat. Layers of filters build up edges → shapes → parts
  (sets up ep 10). Say it as a simplification.
- **Math used**: multiplication, negative numbers, adding (grade 5–6).
- **Challenge**: one output cell of a given small grid + filter (different from the try-it); slips: forgetting a
  negative sign, adding without multiplying, using the wrong patch position.
- **Tease ep 10**: "Next time: why one line isn't enough, and how layers of deciders fix it."
