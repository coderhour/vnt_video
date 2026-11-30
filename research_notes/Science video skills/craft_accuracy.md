# Science explainer craft and accuracy QA for an AI-agent video pipeline (Vantee: Remotion + Gemini TTS)

Scope: what makes kid/teen science explainers work (formats, hooks, length), the learning research behind them (Muller, Mayer, refutation texts), where AI-generated science content goes wrong and how pipelines catch it, TTS pronunciation of science notation, and which video types students search for. Research done 2026-11-22. Several channel-level claims could only be found in secondary or AI-generated summary sites; these are flagged.

## 1. Successful channels and formats: what patterns work (misconception-first hooks, demos, worked problems vs concept stories, length)?

### Takeaway
Two archetypes dominate science YouTube for students. One is the **concept story / edutainment** (Veritasium, Kurzgesagt, SciShow), built on a counterintuitive question or misconception hook and heavy research and expert review. The other is the **searchable worked-problem / revision tutorial** (Organic Chemistry Tutor, Khan Academy, Professor Dave), which wins on catalog size and exam-matching titles. The best evidence on segment length points to chunks under about 6 minutes. Vantee's AMC explainers already follow the worked-problem pattern with a trap-first twist, so they fit both archetypes.

### Cited Findings
- Muller's misconception-first approach comes from his PhD research. Secondary summaries describe it as opening on a mystery or counterintuitive premise rather than a "TV intro", and asking a question first so viewers are "hungry" for the answer. These are AI-generated summary sites, so treat them as unverified. — [gist.ly summary](https://gist.ly/youtube-summarizer/the-secrets-behind-veritasiums-viral-success); [youtubesummary.com](https://youtubesummary.com/summary/QHhJ8_TJeNo)
- Muller on titles and thumbnails: "My goal with the title and thumbnail is always to help people understand what is this video actually about." He reportedly makes many thumbnail options and A/B-tests them (secondary source). — [UvA video "Clickbait is Unreasonably Effective"](https://video.uva.nl/media/Clickbait+is+Unreasonably+Effective/0_czmelz3f/22054); [Gigazine](https://gigazine.net/gsc_news/en/20210830-clickbait-effective)
- The misconception style also draws pushback: Scientific American describes Muller quoting viewers who called him "condescending" and "pretentious". — [Scientific American](https://www.scientificamerican.com/article/how-youtube-star-derek-muller-of-veritasium-is-challenging-scientific/)
- Kurzgesagt's own process page: research starts with books and primary sources such as research papers, outside experts in the field are consulted, and each video gets a published source sheet. Secondary summaries add that scripts go to outside scientists, some scripts are dropped or heavily revised after expert review, and a second round with different experts runs before production. — [Kurzgesagt "Our video process"](https://kurzgesagt.org/youtube/); [gist.ly summary of "Can You Trust Kurzgesagt"](https://gist.ly/youtube-summarizer/can-you-trust-kurzgesagt-behind-the-research-integrity)
- Kurzgesagt reportedly admitted in a 2019 video that earlier videos were not always fact-checked by experts. — [Wikipedia: Kurzgesagt](https://www.Wikipedia.org/wiki/Kurzgesagt)
- The Organic Chemistry Tutor: about 11M subscribers, about 1.8B views, roughly 3.1K videos. Stats trackers disagree slightly. It covers orgo, general chemistry, physics, algebra, trig, precalculus and calculus, and is described as problem-solving focused with worked practice problems. — [vidIQ](https://vidiq.com/youtube-stats/channel/UCEWpbFLzoYGPfuWUMFPSaoA); [Social Blade](https://socialblade.com/youtube/handle/theorganicchemistrytutor)
- Guo, Kim & Rubin (2014), 6.9M video-watching sessions across 4 edX courses. Shorter videos are much more engaging. Median engagement time is at most 6 minutes regardless of video length. Recommendation: "segment videos into short chunks, ideally less than 6 minutes." Informal talking-head videos and Khan-style tablet drawings were more engaging. Speakers who talk fairly fast with high enthusiasm were more engaging. Students engage differently with lecture videos than with tutorial videos. — [Guo et al. 2014 PDF](https://www.cs.rochester.edu/hci/pubs/pdfs/edX-MOOC-video-production-and-engagement_LAS-2014.pdf); [text version](https://pg.ucsd.edu/publications/edX-MOOC-video-production-and-engagement_LAS-2014.txt)
- In the chemistry-YouTube census (1,619 channels, data from 2023), tutorial/revision channels typically split content into ~10-minute videos that work as segments of full courses. — [Gardner et al., R. Soc. Open Sci. 2025](https://strathprints.strath.ac.uk/91223/7/Gardner-etal-RSOS-2024-Analysis-of-over-1600-chemistry-YouTube-channels.pdf)
- Demonstrations are a major genre: 642 channels (40%) in the chemistry census were experiments or lab demonstrations. — [Gardner et al. 2025](https://strathprints.strath.ac.uk/91223/7/Gardner-etal-RSOS-2024-Analysis-of-over-1600-chemistry-YouTube-channels.pdf)
- Shorts: chemistry TikToker "Big Manny" (demos of alkali metals, chromatography) had 1.8M TikTok followers but under 10,000 YouTube subscribers, so short-form popularity does not carry over automatically. Only 31% of chemistry channels had posted Shorts. — [Gardner et al. 2025](https://strathprints.strath.ac.uk/91223/7/Gardner-etal-RSOS-2024-Analysis-of-over-1600-chemistry-YouTube-channels.pdf)
- Shorts vs regular videos (Violot et al. 2024): Shorts get about 110x more views on average than regular videos from the same channel, but educational, political and artistic Shorts get fewer views, which suggests viewers prefer regular videos in those categories. — [Violot et al., arXiv 2403.00454](https://ar5iv.labs.arxiv.org/html/2403.00454)
- A 2023 study (Graefen et al., cited in the chemistry census) found TikTok delivery significantly increased student pharmacology knowledge. TikTok is recommendation-driven, while YouTube is more search-driven. — [Gardner et al. 2025](https://strathprints.strath.ac.uk/91223/7/Gardner-etal-RSOS-2024-Analysis-of-over-1600-chemistry-YouTube-channels.pdf)
- A review of short-form science video (TikTok, Reels, Shorts, 2019–2024) lists oversimplification of scientific concepts as a key risk. This is a conference slide deck, so lower confidence. — [sciforum slides](https://sciforum.net/manuscripts/31204/slides.pdf)

### Inferences
- **Recommended format mix for Vantee science:**
  - Main product: "trap-first worked problem" videos, which reuse the AMC explainer skeleton. Open on a predict-the-answer question with the tempting wrong answer (refutation), solve it, then show a variant.
  - Secondary series: short "Core Concept" videos (like math-formula) built as a misconception story.
  - Segment length: keep each segment under about 6 minutes. Chapter longer videos.
- Real lab demos are a genre strength that a fully animated pipeline can't film. Use simulated demos instead: animated experiments driven by real physics or chemistry computations, labelled as simulations.
- The Kurzgesagt-style source sheet and expert review can become an agent artifact: a `sources.json` per video, cited in the description.
- For Shorts, the evidence that educational Shorts underperform their own category supports the current approach: use Shorts as teasers that send viewers to the full video, not as standalone teaching.

### Gaps
- No primary analytics write-ups were found for SciShow Kids, Crash Course, Amoeba Sisters, Tyler DeWitt, Flipping Physics, Professor Dave or Physics Girl formats or retention. Claims about them here would be training-knowledge only, so none are made.
- The PLoS ONE 2022 study of science-video engagement drivers (Yang et al., YouTube back-end data) could not be fetched because of a CAPTCHA, so its specific predictors are unknown here. — [PMC9132274](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9132274/)
- The Prindle et al. 2024 STEM-edutainment short-form case study was cited by Gardner et al. but not retrieved.

## 2. Multimedia learning research applicable to science (Mayer, misconceptions, refutation)

### Takeaway
Clear expository science videos can leave learners **more confident and no more correct**. Videos that state a common misconception and then refute it, alone or in a student–tutor dialogue, produce significantly larger learning gains. Refutation texts show a moderate meta-analytic effect (g ≈ 0.41). Mayer's segmenting and pretraining principles have large median effects (~0.75–0.79).

### Cited Findings
- **Muller, Bewes, Sharma & Reimann (2008)**, "Saying the wrong thing" (J. Computer Assisted Learning, DOI 10.1111/j.1365-2729.2007.00248.x). This was a randomized study of four non-interactive video designs on Newton's 1st and 2nd laws: Exposition, Extended Exposition (extra interesting material), Refutation (misconception stated and refuted), and Dialogue (student–tutor conversation). Students learned significantly more from the two misconception-focused videos. Absolute gains were largest for students with the least prior physics, and the misconception videos were "as or more effective" across all three physics tracks. — [Chris Mead summary](https://meadcj.github.io/posts/2023-11-13-saying-the-wrong-thing.html)
- Muller thesis-related work: more than a thousand students over three years. Misconceptions "give students a false sense of knowing, limiting the mental effort they invest in learning". Misconceptions also interfere with memory of recently learned conceptions. Exposing students to common misconceptions helped even in non-interactive settings. — [Muller & Sharma, IISME abstract](https://openjournals.library.sydney.edu.au/IISME/article/view/6345)
- Students who watched the plain expository videos rated them clear, felt they were learning and grew more confident, but tests showed no gain. The proposed mechanism is that misconceptions increase mental effort. — [THE Journal](https://thejournal.com/articles/2015/05/05/watching-videos-does-not-necessarily-lead-to-learning.aspx)
- A 2022 study found some online physics explainer videos present misconceptions as correct science. — [Springer, s10763-022-10265-7](https://link.springer.com/article/10.1007/s10763-022-10265-7)
- **Schroeder & Kucera (2022)**, meta-analysis of 44 comparisons (n = 3,869): refutation text vs other approaches g = 0.41. A refutation text states the misconception, refutes it and explains the correct conception. Conceptual-change texts also ask learners to predict first. — [Educational Psychology Review](https://link.springer.com/article/10.1007/s10648-021-09656-z)
- **Danielson et al. (2024)**, a pre-registered meta-analysis in Educational Psychologist: "consistent and statistically significant advantage of refutation texts over non-refutation texts" for scientific misconceptions. — [NSF PAR](https://par.nsf.gov/servlets/purl/10629626)
- Guzzetti et al. (1993): text eradicates misconceptions "either when text is refutational or when text is used in combination with other strategies that cause cognitive conflict". — [Schroeder & Kucera 2022](https://link.springer.com/article/10.1007/s10648-021-09656-z)
- **Mayer principles** (median effect sizes from Mayer's syntheses; sources differ slightly):
  - Segmenting (learner-paced chunks): 10/10 tests, median d ≈ 0.77–0.79.
  - Pretraining (teach key terms and components first): 13 of 15–16 tests, median 0.75.
  - Signaling is also listed, but its value wasn't visible in the snippet.
  - Benchmark for educational importance: d = 0.40. — [Chartered College](https://my.chartered.college/impact_article/how-multimedia-can-improve-learning-and-instruction/); [UNH Mayer overview PDF](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf); [Cambridge Handbook chapter](https://www.cambridge.org/core/books/cambridge-handbook-of-multimedia-learning/principles-for-managing-essential-processing-in-multimedia-learning/A9E77D0172F905AC957689D1771E2888)

### Inferences
- **Script template rule:**
  1. Ask for a prediction. Show the tempting wrong answer and let Vantee "almost" accept it.
  2. Name it explicitly as a common idea ("Many people think a heavier ball falls faster").
  3. Refute it with evidence: a simulation, a counterexample or a calculation.
  4. Explain the correct model.
  5. Re-test with a near-transfer variant.
- The Vantee + kid dialogue framing matches Muller's Dialogue condition, which was one of the two winners.
- Pretraining maps to a 10–20 s "words you need" card (e.g. "net force", "mole") before the main problem. Segmenting maps to chapter breaks or pauses.
- Each science video needs a sourced misconception list. Physics has standard concept inventories (e.g. the Force Concept Inventory). The agent should pick the refuted misconception from such literature or bank distractors, not invent one.
- Refutation is a teaching strength and also a risk: if the refutation is weak, the video reinforces the misconception. QA must check that the correct model is stated last, clearly and more prominently than the wrong one.

### Gaps
- The exact effect sizes in Muller et al. 2008 were not retrieved; the full paper is needed.
- Signaling, coherence and redundancy effect sizes were not confirmed from sources in this pass.
- No study found on refutation in video specifically for children under 12, as opposed to undergraduates.

## 3. Accuracy failures of AI-generated science content and mitigation

### Takeaway
Frontier LLMs now ace standard conceptual tests (GPT-4: 28/30 on the Force Concept Inventory). They still fail hard multi-step physics (PHYBench: best model 36.9% vs human 61.9%). The dominant failures are formula/concept selection, unit conversion slips (e.g. a 1000x error from g vs mg), and visual layout or LaTeX errors in the generated animations. Published pipelines that work use separate solution/illustration/narration agents and execute code to check numbers. They also run render-and-screenshot review with a vision model and add a semantic critic (the largest single quality gain). Base-model knowledge errors still get through without expert or reference checks.

### Cited Findings
- **Concept-inventory performance:** ChatGPT 3.5 scored 60–65% on the FCI, with errors matching the novice "impetus" misconception (an object moves in the direction of the applied force regardless of its initial motion). GPT-4 scored 95% / 28 of 30. Spatial reasoning was a weak area. — [West 2023, arXiv 2303.01067](https://arxiv.org/abs/2303.01067v2); [Warwick project page](https://warwick.ac.uk/fac/cross_fac/eduport/edufund/projects/yang/projects/ai-and-the-fci-can-chatgpt-project-an-understanding-of-introductory-physics/). These numbers come from search-result summaries of these sources and were not re-verified in the full papers.
- **Hard problems:** On PHYBench, the best LLM (Gemini 2.5 Pro) got 36.9% vs a 61.9% human baseline. — [PHYBench, arXiv 2504.16074](https://www.arxiv.org/pdf/2504.16074)
- **Unit and precision bias in grading:** Existing evaluation frameworks show biases in units, simplification and precision. The PHYSICS dataset (8,284 textbook problems) built a Rule+Model checker to correct for this. — [arXiv 2506.00022](https://arxiv.org/html/2506.00022v3)
- **Error types:**
  - Olympiad problems: miscalculations, flawed causal reasoning, and trouble decomposing problems. — [arXiv 2505.09438](https://arxiv.org/pdf/2505.09438)
  - Frontier research problems: formulaic or conceptual errors are the dominant failure mode, while calculation errors stay around 0.20–0.30. — [PRL-Bench, arXiv 2604.15411](https://arxiv.org/pdf/2604.15411)
- **Unit-conversion slips in chemistry agents:** CHEMCOST (2026) failure analysis includes 0.23 g read as 230 g, a roughly 1000x error. — [alphaXiv 2605.07251](https://www.alphaxiv.org/abs/2605.07251.md)
- **Pint as a tool:** A Pint-based units MCP server reported Claude Opus 4.6 improving from 70.0% to 78.6% on physics problems with the tool. An older Sonnet model dropped 2.9 points, sometimes reporting an intermediate conversion as the final answer. Practical snags: models write "cm3" where Pint wants "cm^3", and Pint rejects compound expressions with °C/°F (offset units). This is a single small project, not peer-reviewed. — [mcp-units](https://images.glama.ai/mcp/servers/quantumleeps/mcp-units)
- **Chemistry structures:** LLMs make stoichiometry errors and produce invalid SMILES, so programmatic validation with tools such as RDKit is recommended. Tool-augmented agents (ChemCrow, ChemToolAgent) offset domain weaknesses with exact tools. — [AI4Chemistry bootcamp lecture](https://truejulosdu13.github.io/ai4chemistry-bootcamp/lectures/llm-assistants.html); [ChemToolAgent, arXiv 2411.07228](https://arxiv.org/html/2411.07228v2)
- **LASEV (2026)**, an LLM multi-agent educational video system:
  - Structure: an orchestrator over Solution, Illustration (Python/Manim code) and Narration agents. It builds an "executable video script" instead of synthesizing pixels.
  - Quality gate: each stage must pass semantic AND tool-based AND rule-based checks, with at most 3 refinement iterations.
  - Results: math videos were 96% usable, 96% publishable and 58% perfect. Removing the semantic critique cut the Chinese-task publishable rate from 92% to 52%, the largest drop.
  - Production: over 20M videos with a 3.58% failure or filter rate.
  - Remaining errors: base-model knowledge errors still occurred (e.g. a wrong angle relationship in geometry), and 22% of math outputs had presentation flaws.
  - Learning outcomes were not measured. — [arXiv 2602.11790](https://arxiv.org/html/2602.11790)
- **PhysicsSolutionAgent (2026)**, GPT-5-mini planner and coder driving Manim, 32 videos:
  - Fixes: RAG over the Manim docs, a stderr-driven error-correction loop, and a screenshot review loop. A vision model checks frames at the start, middle and end of each scene for overlap, readability and cut-off content.
  - Score: mean automated 3.8/5. Most frequent issues were redundancy and verbosity (36 times), then visual/graphics issues (18), then LaTeX formatting.
  - Limits: static screenshots miss animation timing and audio–visual sync. With no external physics knowledge base, hallucination on niche content is still possible. Human review found layout issues and vision-model misreads of images that the automated score missed. — [arXiv 2601.13453](https://arxiv.org/pdf/2601.13453)
- **Code2Video (2025)** uses executable code as the animation medium with Planner, Coder and Critic agents, and scores knowledge transfer on its MMMC benchmark. — [arXiv 2510.01174](https://arxiv.org/html/2510.01174v1)
- **PedaCo-Gen (2026):** educators review a script blueprint before generation, with human-in-the-loop at the plan stage. — [arXiv 2602.19623](https://arxiv.org/html/2602.19623v1)
- **AI-generated images:**
  - A 2024 Frontiers in Cell and Developmental Biology paper with Midjourney figures (a nonsense rat anatomy, gibberish labels, a JAK-STAT pathway with no basis in biology) passed two peer reviewers and was retracted. — [VentureBeat](https://venturebeat.com/ai/science-journal-retracts-peer-reviewed-article-containing-ai-generated-nonsensical-images); [Gizmodo](https://gizmodo.com/rat-dck-among-gibberish-ai-images-published-in-science-1851260727)
  - Biomedical visualization experts warn that "it looks sexy but it's wrong", and that errors get harder to spot as tools improve. — [The Register, 2025](https://www.theregister.com/2025/07/27/biomedviz_ai_wrong_problems/)
  - Springer Nature and Science journals bar AI-generated images with exceptions. PLOS ONE requires disclosure of the tool, the prompt and how the output was verified. — [Rockefeller selections](https://selections.rockefeller.edu/?p=5941)

### Inferences
- **Proposed QA pipeline for Vantee science videos** (extends the current AMC flow):
  1. **Ground truth from code, not prose.** Every number shown or spoken comes from a `solution.py` that uses `pint`, or `sympy.physics.units`, for all quantities, plus `scipy.constants`/CODATA values. Assert dimensional consistency and round once at the end with explicit sig-fig rules. Keep temperatures in K internally to avoid Pint's offset-unit errors, and normalize unit spellings ("cm^3"). Narration and on-screen text pull values from its JSON output.
  2. **Simulation-driven visuals.** Projectile paths, orbits, circuits, titration curves and graphs are plotted from the computed model, never drawn freehand by the LLM. Use RDKit to validate any molecule (SMILES → structure, formula, charge balance) and a balancing check for every chemical equation (atoms and charge).
  3. **No generative-AI images for scientific content.** Use code-drawn SVG diagrams only. Anatomy and cell diagrams are the highest risk: base them on openly licensed references (OpenStax is openly licensed, but check each figure's license) and have a labeled-parts checklist.
  4. **Reference check.** A separate verifier agent with no access to the author's reasoning re-derives the answer independently and checks each factual claim against an OpenStax chapter (Physics, Chemistry 2e, Biology 2e, etc.). It records the section in `sources.json`. This mirrors LASEV's semantic critic, the ablation with the largest effect.
  5. **Misconception audit.** Check that the refuted misconception is real (sourced), that the correct conception comes last and is emphasized, and that no simplification becomes a new misconception (e.g. the Bohr model shown as literal, "electrons orbit like planets").
  6. **Rendered-frame review.** Screenshot every scene, with more than 3 frames because of animation timing, and run a vision-model rubric for overlap, cut-offs, wrong labels or arrows, and arrow direction of forces. Static frames miss sync, so also check caption and audio timing against the timeline.
  7. **Human expert spot-check**, at least for the first N videos per subject and for biology, earth science and health claims, where there is no code-checkable answer.
- Biology and earth science have fewer computable answers than physics and chemistry. Expect higher reliance on step 4 and step 7, and on hedged wording for open questions.

### Gaps
- No systematic study was found measuring the error rate of AI-generated science educational videos (as opposed to text QA). Also missing: a source directly evaluating sympy-based verification, and any study of sig-fig errors in LLM output specifically.
- No benchmark was found for LLM accuracy on K-12 biology or earth-science misconceptions comparable to FCI work in physics.
- The 2026 AP Physics free-response LLM study (mentioned in search results) was not retrieved, so its unit-handling findings are unknown.

## 4. TTS pronunciation pitfalls for science terms

### Takeaway
No source evaluated how neural TTS engines read chemical formulas, units or exponent notation. Standards bodies say spoken presentation of STEM notation is still an unsolved, unstandardized problem. Gemini TTS treats the text as a verbatim transcript, with style controlled through prompts. It has no documented phoneme/lexicon control, so the safe approach is to **write narration as fully spelled-out speech text** separate from on-screen notation, then verify it.

### Cited Findings
- W3C: there is still no agreed approach for spoken presentation control. 1EdTech QTI's `data-ssml` has been used for spoken chemical formulae in test publishing. EPUB3 is the only formal spec with SSML pronunciation guidance. — [W3C public-pronunciation list, 2022](https://lists.w3.org/Archives/Public/public-pronunciation/2022Nov/0012.html); [W3C Pronunciation Gap Analysis](https://www.w3.org/TR/pronunciation-gap-analysis/); [W3C Pronunciation Use Cases (2025)](https://www.w3.org/TR/2025/DNOTE-pronunciation-use-cases-20250807/)
- SSML engines such as Azure support `phoneme` (IPA) and `alias` (acronyms and abbreviations). A lexicon can't set the pronunciation of a whole phrase. — [Microsoft Learn: SSML pronunciation](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-synthesis-markup-pronunciation)
- Not all engines implement SSML. For domain-heavy terms, use a custom lexicon. — [Picovoice](https://picovoice.ai/blog/ssml-text-to-speech/)
- A vendor (ReadSpeaker) says most TTS platforms "fall extremely short" on science and math content. This is a vendor claim. — [ReadSpeaker](https://www.readspeaker.com/blog/turning-ssml-to-voice-for-stem/)
- Gemini TTS: natural-language prompts control style, accent, pace and tone. — [Cloud Gemini-TTS](https://cloud.google.com/text-to-speech/docs/gemini-tts)
- The current Gemini speech-generation doc (fetched 2026-11-22; ai.google.dev now redirects to aistudio.google.com):
  - "Gemini 3.8 TTS treats the `text` field strictly as a verbatim transcript."
  - Control is through `speech_metadata` and inline angle-bracket tags such as `<short pause>`. SSML is not mentioned.
  - "TTS models accept text-only inputs and generate audio-only outputs."
  - Languages are detected automatically, and non-English transcripts should still use English inline tags.
  - The doc has no phonetic or IPA hints, lexicon, or rules for numbers, symbols, abbreviations or formulas. The only pronunciation mention is that "difficult pronunciations" are among the use cases the Flash model suits.
  - Note: the repo's pipeline may run an older Gemini TTS model whose syntax differs. — [Gemini speech generation docs](https://aistudio.google.com/docs/speech-generation)

### Inferences
These are drawn from engine behavior and the repo's existing voice-check practice; none is a sourced finding.
- **Keep a `speech_text` field separate from `display_text`** for every line. On screen: "H₂O", "6.02 × 10²³ mol⁻¹", "9.8 m/s²", "ΔH = −286 kJ/mol". Spoken: "H two O", "six point oh two times ten to the twenty-third per mole", "nine point eight meters per second squared", "delta H equals negative two hundred eighty-six kilojoules per mole".
- **High-risk tokens to normalize before TTS:**
  - Bare "mol" (may be read "moll"; say "moles").
  - Chemical formulas: "CO2" could come out as "C-O-two" or "co-two", "NaCl" as "nackle" (say "sodium chloride" or "N-A-C-L"), and ion charges like "Fe³⁺" (say "iron three plus").
  - "pH" (letter by letter "P H"), "°C" ("degrees Celsius"), "K" (kelvin, not "kay" or thousand), "kg·m/s", "s⁻¹", "J", "Pa", "eV".
  - Scientific notation "3e8" or "3×10^8", negative exponents, minus vs hyphen (the repo already handles minus/negative).
  - Greek letters (λ, μ, Δ, Ω; "mu" vs "micro" in "μm" = micrometers).
  - Units vs words that look the same ("m" meters vs minutes "min"; "s" seconds), and isotopes ("carbon-14", "U-235").
  - Hard names that vary by region: "nuclear", "Avogadro", "Le Chatelier", "deoxyribonucleic", "mitochondria", "eukaryote", "aluminum" vs "aluminium" (pick US for Vantee).
- **Verification step:** run speech-to-text on each generated clip and diff it against `speech_text`, plus a lexicon test suite of science terms rendered once and checked by ear. This extends the repo's existing voice check (prices, minus/negative, names) to science vocabulary.
- Avoid saying bare letters for variables that collide with units (e.g. "m" for mass next to "m" for meters). Say "the mass m".

### Gaps
- No source tested Gemini TTS (or any neural TTS) specifically on chemical names, units or exponent notation. Pronunciation accuracy needs to be checked empirically on the target voice.
- It is confirmed (see above) that the current Gemini TTS doc has no phoneme/IPA, lexicon or SSML feature. What is still unknown is how the model actually reads raw symbols such as "H2O" or "m/s^2", which has to be tested empirically.

## 5. Which science video types have the best YouTube demand for students

### Takeaway
Student demand is dominated by **learning and exam-revision content**: 71% of 1,619 chemistry channels were for learning or exam revision. The biggest single-creator channels in the census are worked-problem tutorial catalogs (Organic Chemistry Tutor, ~11M subscribers, ~3.1K videos). Edutainment concept stories reach broad audiences but take heavy production and research per video. Popularity is extremely skewed: only 1.5% of chemistry channels pass 1M subscribers.

### Cited Findings
- 1,619 chemistry YouTube channels (2023): 71% were for learning or exam revision; 49% were active in the prior 12 months; most were made by independent creators with no clear affiliation; production spiked in 2020. — [Gardner et al. 2025](https://strathprints.strath.ac.uk/91223/7/Gardner-etal-RSOS-2024-Analysis-of-over-1600-chemistry-YouTube-channels.pdf)
- Subscriber distribution: 49% of channels had under 1K subscribers, 25% had 1K–5K, 20% had 5K–100K, 5% had 100K–1M, and 1.5% (24 channels) had over 1M. — [Gardner et al. 2025](https://strathprints.strath.ac.uk/91223/7/Gardner-etal-RSOS-2024-Analysis-of-over-1600-chemistry-YouTube-channels.pdf)
- Educators were 28% of channel creators. Tutorial/revision channels act as alternatives to textbooks and tutors. The authors note that for viewers searching for study materials, "scientific accuracy is undoubtedly of paramount importance." — [Gardner et al. 2025](https://strathprints.strath.ac.uk/91223/7/Gardner-etal-RSOS-2024-Analysis-of-over-1600-chemistry-YouTube-channels.pdf)
- Organic Chemistry Tutor: ~11M subscribers, ~1.8B views, 12.71M views in the last 30 days at sampling; worked-problem focus across many subjects. — [vidIQ](https://vidiq.com/youtube-stats/channel/UCEWpbFLzoYGPfuWUMFPSaoA); [Social Blade](https://socialblade.com/youtube/handle/theorganicchemistrytutor)
- Guo et al.: "students engage differently with lecture and tutorial videos." — [Guo et al. 2014](https://www.cs.rochester.edu/hci/pubs/pdfs/edX-MOOC-video-production-and-engagement_LAS-2014.pdf)

### Inferences
- For a product (Vantee) tied to a quiz bank, the best demand-to-cost ratio is **search-matching worked problems** with exam-style titles (e.g. "AP Physics 1 projectile problem", "Science Olympiad / F=ma contest problem", "stoichiometry limiting reagent"), each with a misconception hook. Concept-story videos should be a smaller series for the channel brand and recommendation reach.
- Contest alignment parallel to AMC: physics → F=ma / USAPhO, chemistry → USNCO local exam, biology → USABO, earth science → Science Olympiad events. These match the existing AMC playlist structure. This is an inference; no demand data was found for these contest-specific searches.
- Accuracy matters most exactly where demand is highest (study material), so the QA pipeline in section 3 is a ranking and retention issue as well as an ethical one.

### Gaps
- No public YouTube search-volume or analytics write-up was found comparing AP/contest worked-problem videos with concept videos for physics, biology or earth science. The chemistry census measured channel purpose, not per-video demand.
- No data was found on science-contest (F=ma, USNCO, USABO) YouTube demand.
- Kid-level (under 13) science channel demand (SciShow Kids etc.) was not quantified. YouTube's made-for-kids rules (no comments, limited personalization) also affect the comment-bait patterns used in the math Shorts. This wasn't researched here.
