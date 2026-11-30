# Launch plan for the @VanteeScience fun-science Shorts channel, and audit of Short #1 (as of 2026-11-27)

Source tags: **[OFFICIAL]** = YouTube / Google Help, YouTube Blog, Meta newsroom, TikTok newsroom or guidelines, FTC. **[3P]** = third-party study or vendor write-up (Buffer, vidIQ, etc.), which YouTube and Meta have not verified. **[ANECDOTE]** = a single creator's experience. **[LOCAL]** = read from this repo.
Earlier notes in `research_notes/YouTube growth for math explainers/shorts_strategy.md` already cover Shorts signals, length studies, hooks and loops, the Related-video link, the 200+ Shorts volume claim, Sherman's "no threshold / no posting-time optimisation" (2023), and the basics of watermarked cross-posting. They are cited here as "prior notes §N" and not repeated.

## 1. Cadence, early volume, posting time and channel setup for a new Shorts channel

### Takeaway
No official source says early volume or posting time matters for the Shorts feed. YouTube (2023) says there is no volume threshold and that it doesn't optimise for posting time, and Buffer notes that Shorts keep being resurfaced for days. The best third-party data (Buffer's TikTok study of 11.4M posts) shows that posting more often does not raise the typical post. It raises the chance of a breakout: median views stay at about 500, while the 90th percentile doubles from 1 to 2–5 posts a week. So: bank a buffer of Shorts, then drip them out on a steady schedule of about 3–5 a week (daily if production allows). Don't dump a batch on launch day.

### Cited Findings
- [OFFICIAL, 2023, older] There is no "5 video or 10 short threshold"; posting time is "not something that we think about optimizing for"; deleting and re-posting risks being seen as spam. See prior notes §5, citing [Creator Insider via OutlierKit](https://outlierkit.com/resources/youtube-shorts-algorithm/).
- [OFFICIAL, 2023] A Short is first shown to a small seed audience, and reach grows or shrinks with that audience's response ("the audience is the algorithm"). See prior notes §1, citing the same source.
- [3P] Buffer, Oct 8, 2025: 11.4M TikTok posts from 150K+ accounts, fixed-effects regression against each account's own baseline. Compared with 1 post a week, views per post were +17% at 2–5 posts/week, +29% at 6–10 and +34% at 11+. Median views barely move (489 / 506 / 487 / 459), but p90 views rise from 3,722 to 6,983, 10,092 and 14,401. Buffer reads this as more chances at a viral post, not a better typical post. The relative gains held across account sizes. — [Buffer](https://buffer.com/resources/how-often-should-you-post-on-tiktok/)
- [3P] (via search summary) Buffer, Instagram (2.1M posts, 102K accounts): 3–5 posts a week is linked to more than double the follower growth rate of 1–2 a week. Buffer's own analyst warns the result is correlational. — [Buffer](https://buffer.com/resources/how-often-to-post-on-instagram/); [Social Media Today](https://socialmediatoday.com/news/study-shows-posting-more-instagram-leads-to-more-reach/757633)
- [3P] Buffer, Jul 24, 2026: about 1.8M YouTube videos, with Shorts analysed separately for the first time; metric is median engagement by local posting time. Best Shorts slots are Friday 4, 6 and 7 pm. Friday is the best day, then Saturday, then Thursday; Monday and Tuesday are weakest. Evenings (6–11 pm) are generally strongest, and Saturday 11 am is the only morning in the top group. Buffer notes (paraphrased) that Shorts are resurfaced over days or weeks, so the publish time matters less. Its April 2025 version put the best slot at Wed 4 pm, so the rankings move between studies. — [Buffer](https://buffer.com/resources/best-time-to-post-on-youtube/)
- [3P] Adobe Express found off-peak Shorts outperformed peak-hour ones, which conflicts with Buffer. The sample is undisclosed in the snippet I saw (via search summary, page not opened). — [Adobe Express](https://www.adobe.com/express/learn/blog/best-times-to-post-youtube-shorts)
- [3P] A third-party write-up (unnamed in the search summary) notes that Buffer's samples come from its own users (brands, agencies, organised creators), not kids' channels. Inferred from Buffer's method, not stated on the Buffer page I fetched.
- [LOCAL] The publishing tooling already supports scheduled uploads (`youtube.py upload <slug> <ISO time>`, `status.publishAt`), and `science_*` question ids go to @VanteeScience and its "Fun Science in 60 Seconds" playlist — `/home/brad/code/vnt_video/CLAUDE.md`, `/home/brad/code/vnt_video/.claude/skills/science-short/SKILL.md`

### Channel setup (sourced where possible)
- [OFFICIAL] If a whole channel is set as made for kids, it also loses the notification bell, Posts (community posts), Channel Memberships and Ask Studio — [YouTube Help 9527654](https://support.google.com/youtube/answer/9527654?hl=en). The audience setting therefore decides which setup items exist at all (see §4, change P0).
- [LOCAL] The playlist ("Fun Science in 60 Seconds") is already wired into publishing — `/home/brad/code/vnt_video/.claude/skills/science-short/SKILL.md`.
- Banner, trailer, About and links were not researched (see Gaps).

### Inferences
- **Launch plan (inferred from the above):**
  - Before launch, have about 8–10 finished and fact-checked Shorts. The point is a two-week buffer so the cadence never breaks, not a launch-day dump; nothing says a batch helps.
  - Launch with 1 Short. Then post 1 a day if the truth gate (sources plus blind check) can keep up, otherwise at least 3–5 a week.
  - Judge after about 20–30 Shorts, using viewed-vs-swiped and engaged views rather than raw views (prior notes §1). The Buffer p90 data says each extra Short is one more lottery ticket, but only if quality holds.
- **Posting time:** timing is a weak lever. Default to after school / early evening local time (US Eastern 4–7 pm) on weekdays and late morning at weekends, which matches both Buffer's Shorts peaks and when an 8–14 audience is free. Don't run 3 a day the way the math channel does (`SLOTS` in `site/index.html`). One series per day is enough for a new channel.
- **Never delete and re-upload** to "retry" a weak Short (Sherman's spam warning). The "Republish short" button should not be used on this channel in its first months.
- **Setup checklist** (inferred best practice; low leverage for Shorts but cheap):
  - handle @VanteeScience (exists)
  - banner and avatar consistent with the Fun Science chip colour
  - a 2-line About that says what the series is and who it is for, written for a general / family audience (see §4 P0)
  - the "Fun Science in 60 Seconds" playlist featured on the Home tab
  - a link to vantee.ai
  - skip a trailer until there is a long video worth using

### Gaps
- No official 2025–2026 YouTube statement updating Sherman's 2023 volume and timing guidance.
- No study measures launch-day batch uploads against a drip for new Shorts channels. "Batch vs drip" is decided by inference only.
- No kids or education-specific posting-time data. Buffer's data is from brand and creator accounts.
- Banner, trailer, About and link setup were **not searched within budget**. The setup checklist above is inference, not sourced.

## 2. Cross-posting to TikTok, Instagram Reels and Facebook Reels; platform fit and age limits for an 8–14 audience

### Takeaway
Posting your own clean master file natively on each platform is allowed everywhere. Every 2025–2026 originality crackdown (YouTube Oct 2026, Facebook Mar 2026, Instagram Apr 2026) targets re-uploading *other people's* content or adding only low-value edits, and Instagram still ranks down other apps' watermarks. The bigger constraint is age:
- TikTok, Instagram and Facebook are 13+ (Meta: Teen Accounts cover ages 13–17 on Facebook too).
- US under-13 TikTok users get a limited view-only mode with no commenting.
- Supervised YouTube kids can read comments but not write them.
- Content YouTube treats as "made for kids" has comments switched off entirely.

So among 8–12 year olds, YouTube is the only place they can watch, and nowhere can they comment. The comment-driven "guess first" format really runs on teens and parents.

### Cited Findings
- [OFFICIAL, Mar 13, 2026] Facebook: "Content filmed or produced directly by a creator or owner of a Profile or Page" is original. Unoriginal content means re-uploading "posts the Page or Profile had no role in creating" and low-value edits to others' work ("adding borders, inserting captions", changing speed). Unoriginal posts are deprioritised in Feed and Reels, and repeat offenders can be "deemed non-recommendable and demonetized". The page does not address cross-posting your own video from another platform. — [Meta newsroom](https://about.fb.com/news/2026/03/rewarding-original-creators/)
- [OFFICIAL, via press, Apr 30, 2026] Instagram extended its anti-aggregator rule from Reels to photos and carousels. Accounts that mainly repost others' content may stop being recommended to non-followers; followers are unaffected. Watermarks, minor crops and plain reposts don't count as transformation. (via search summary) — [Tubefilter](https://tubefilter.com/2026/04/30/instagram-removes-algorithm-recommendations-repost-content-aggregator); [PetaPixel](https://petapixel.com/2026/04/30/new-instagram-policies-target-reposted-content/). Specific claims of a "30-day window" or "10+ unoriginal posts" come only from secondary sources and are unverified ([WebProNews](https://www.webpronews.com/instagrams-aggregator-purge-original-creators-gain-ground-as-repost-empires-crumble/)).
- [OFFICIAL, 2021–2024] Instagram de-recommends Reels with other apps' watermarks; your own logo is fine — prior notes §7 ([Social Media Today](https://www.socialmediatoday.com/news/instagram-clarifies-including-your-own-logo-on-a-reel-is-ok/730852/)).
- [OFFICIAL, Oct 2026] YouTube Shorts recommendations reduce content "re-uploaded from other creators" — prior notes §7 ([YouTube Help Community](https://support.google.com/youtube/blog/470890423/prioritizing-original-content-on-shorts?hl=en)).
- [OFFICIAL] TikTok's For You feed standards (released Aug 25, effective Sep 24, 2026) defer to "FYF Ineligible" sections across the Community Guidelines. The landing page itself says nothing on unoriginal or reuploaded content — [TikTok](https://www.tiktok.com/community-guidelines/en/fyf-standards)
- [OFFICIAL] (via search summary) TikTok bans accounts it learns belong to someone under the minimum age (13; 14 in some regions). US under-13 sign-ups get a separate, curated, limited experience — [TikTok guidelines](https://www.tiktok.com/community-guidelines/en/accounts-features); [TikTok newsroom 2019](https://newsroom.tiktok.com/tiktok-for-younger-users?lang=en). [3P, via search summary] That experience has no commenting, messaging or posting, and users aged 13–15 are private by default — [ConnectSafely](https://connectsafely.org/parents-guide-to-tiktok/), [care.com](https://www.care.com/c/is-tiktok-app-safe-for-kids/).
- [OFFICIAL, via press; search summary] Instagram: under 13 may not have accounts. Teen Accounts (2024) default under-16s to the strictest settings, and since Oct 2025 teens are on a "PG-13" content standard by default; parents can remove a teen's ability to see or leave comments ("Limited Content") — [TechCrunch 2024](https://techcrunch.com/2024/09/17/instagram-tightens-restrictions-on-teen-accounts-putting-parents-in-control); [ABC7](https://abc7news.com/post/instagram-announces-new-pg-13-content-standards-teen-users/18004679/)
- [OFFICIAL, via search summary] YouTube supervised kid accounts on the "Explore more" or "Most of YouTube" settings can read comments but not write them, and YouTube Kids has no comments — [YouTube Help 14323217](https://support.google.com/youtube/answer/14323217?hl=en); [TechCrunch, Apr 2024](https://techcrunch.com/2024/04/10/youtube-is-turning-off-kids-ability-to-write-comments-in-supervised-experiences/)
- [OFFICIAL, Jan 2026, via press; search summary] Parents of supervised teen accounts can set a daily Shorts time limit. A zero-minute (Shorts off) option was announced as "soon" — [Android Authority](https://www.androidauthority.com/youtube-parental-controls-shorts-timer-3632428)
- [OFFICIAL, via press; search summary] Facebook and Messenger: everyone must be at least 13. Teen Accounts (ages 13–17) rolled out globally in Sept 2025, with posts and reels visible to Friends by default and parent approval needed for 13–15s to loosen settings — [Engadget](https://www.engadget.com/social-media/meta-rolls-out-teen-accounts-for-facebook-and-messenger-across-the-world-120000352.html); [Meta Family Center](https://familycenter.meta.com/resources/teen-accounts-facebook-messenger/)
- [3P, via search summary] YouTube hashtags: up to 3 hashtags from the description are shown by the title. Secondary sources disagree on whether YouTube ignores all of them above 15 or above 60; keep well under 15 — [YouTube Help 6390658](https://support.google.com/youtube/answer/6390658) (threshold not confirmed on the page); [Opus](https://www.opus.pro/blog/maximize-your-views-choosing-the-right-hashtags-for-youtube-shorts)
- [LOCAL] Constraints this repo has already recorded (`/home/brad/code/vnt_video/CLAUDE.md`):
  - Meta restricted this account once.
  - Facebook counts a Facebook link in a comment as resharing, so linking comments are off until 2027-02-22.
  - TikTok posting is manual, because the API only reaches private accounts until TikTok audits the app.
  - The Facebook pipeline posts Reels with a darkened cover.

### Inferences
- **Same file everywhere: yes.** Render one clean `short.mp4` (the burned-in Vantee.ai mark is "your own logo") and upload it natively. Never upload a file downloaded from TikTok, YouTube or Instagram. This is what the repo already does.
- **Per-platform text** (inferred practice):
  - YouTube keeps the current title and description with sources.
  - TikTok and Reels get a 1-line hook caption plus 3–5 topic hashtags (e.g. #science #sharks #funfacts) and no link.
  - Facebook gets the same text with no link in the comments (local rule above).
- **Timing:** post the YouTube Short first, then TikTok and Reels the same day or the next. There is no evidence that order matters, but YouTube is the primary home.
- **Which platform suits kids' science best:**
  - YouTube is the only one an 8–12 year old can legitimately watch on, through supervised accounts or a parent's phone.
  - TikTok and Instagram reach 13–14 year olds plus parents.
  - Facebook reaches mainly parents and grandparents, who share with kids. It is a parent channel, so phrase its caption to parents ("Ask your kid before you hit play").
  - Expect comments from teens and adults, not from 8–12s.
- **Is Facebook worth it at launch?** Given the earlier restriction on this account, cross-posting the science Shorts as a second, new stream on the same Page is a risk the user should weigh. A separate science Page, or waiting until YouTube shows which Shorts work, are the safer options (inferred).

### Gaps
- No official TikTok statement found on whether identical cross-posts or other-platform watermarks are ranked down. Prior notes §7 found the same gap.
- No current Meta statement says whether a creator's own video already posted on TikTok or YouTube counts as "duplicative" on Facebook. The March 2026 post only covers others' content.
- No data compares platforms for kids-science reach.
- Instagram Teen Account details are confirmed only up to Oct 2025.
- TikTok, Instagram and Facebook caption-length and hashtag rules were **not searched within budget**. The per-platform text advice above is inference.

## 3. Promoting from the existing AMC math channel (Collaborations, community posts, pinned comments)

### Takeaway
YouTube's Collaborations feature officially supports Shorts: you can invite up to 5 creators, and the posting channel keeps the revenue. Rollout was limited, so it may not appear on these accounts. Because Shorts reach starts from a seed audience's reactions, a little cross-promotion to an overlapping audience (AMC kids 10–14 and their parents) is low-risk. Pushing the math audience hard onto every science Short could feed it viewers who swipe away. Use light touches: one community post at launch and an occasional Collaboration. Don't make the math channel's Shorts point at the science channel.

### Cited Findings
- [OFFICIAL] "Invite up to five creators to be added as collaborators in your video". Invites work for long-form uploads, Shorts and archived streams, set in YouTube Studio's "Collaboration" section. Revenue goes to the channel that posted the video. — [YouTube Help 16554898](https://support.google.com/youtube/answer/16554898) (via search summary, page not opened)
- [3P/press, via search summary] The feature was available "to a limited number of users" in testing. No official eligibility rules were found. vidIQ's claim of a 10-creator limit conflicts with the official 5. — [vidIQ](https://vidiq.com/blog/post/youtube-collabs/); [Engadget](https://www.engadget.com/entertainment/youtube/youtube-is-testing-instagram-style-collabs-153046187.html?src=rss); [Inquirer](https://usa.inquirer.net/183512/youtubes-new-collab-tool-lets-creators-co-own-videos)
- [OFFICIAL, 2023] Seed-audience mechanism ("the audience is the algorithm") — prior notes §1.
- [OFFICIAL] A channel set as made for kids loses Posts (community posts) — [YouTube Help 9527654](https://support.google.com/youtube/answer/9527654?hl=en). [LOCAL] `youtube.py` defaults `selfDeclaredMadeForKids` to false unless `YOUTUBE_MADE_FOR_KIDS=1` (`/home/brad/code/vnt_video/tools/youtube.py:267`), so the math channel's Posts tab probably exists. A code default doesn't prove the channel-level setting in Studio, which earlier research also couldn't see (prior `current_skills_audit.md` §5–6).
- [3P] Related-video and pinned-comment click-through is low (under 1%) — prior notes §3.
- [LOCAL] The math channel already uses YouTube quiz Posts (the site's "YouTube quiz post" row), so the community-post surface is in use — `/home/brad/code/vnt_video/CLAUDE.md`

### Inferences
- **Recommended:**
  1. One community post (or quiz Post) on the math channel at launch, e.g. "New from Vantee: Fun Science. Which came first: trees, sharks, dinosaurs or flowers?" linking the Short.
  2. Try the Collaboration invite on 1–2 of the strongest science Shorts, if the option appears.
  3. Add the science channel to the math channel's featured / linked channels.
- **Avoid:**
  - Pinned comments on math videos that point to science. They are low-CTR and off-topic for someone who came for an AMC problem.
  - Science Shorts posted on the math channel.
  - A Related-video link from math Shorts to science Shorts.
- **Wrong-audience risk:** for Shorts the main risk is a mismatched seed audience that swipes away. AMC students and parents plausibly overlap with curious-kid science, which is why a light touch is fine (inferred; no data).
- **Parents and teachers (inferred, unsourced):** ideas are a Vantee app or newsletter mention to existing parents, posting the occasional Short where a parenting or homeschool forum allows self-promotion, and offering teachers a "bell-ringer" playlist. All of these need checking against each community's rules.

### Gaps
- No data on whether Collaborations on Shorts raise reach, or on subscriber spillover between a brand's two channels.
- No sourced evidence on parent or teacher community promotion (Reddit, Facebook groups, homeschool forums, teacher networks) was found within budget. Treat it as untested.
- Whether Collaborations is enabled on the user's channels must be checked in Studio.

## 4. Audit of Short #1: `2026-11-26-sharks-older-than-trees`

### Takeaway
The Short is well made and accurate:
- The question and 4 picture choices are on screen at frame 0 with no fade.
- Captions are clean, the reveal is built up well, sources are in the description, and the cover matches frame 0.
- Loudness is -13.9 LUFS.

The weaknesses are pacing and the ending. The first 6.8 s is one quiz card (only the chips scale and a comment bubble appears at 4.6 s) before the timeline starts, the answer lands at 23.1 s of 43.5 s, the last 4 s are a static off-topic prompt with no loop, and the title hints at the twist. Above all of these is a strategic issue the format depends on: if this content is treated as "made for kids", YouTube switches comments off, and "comment your guess" stops working.

### What I examined (watch-proxy)
Files read:
- `/home/brad/code/vnt_video/studio/src/videos/2026-11-26-sharks-older-than-trees/short/narration.json`
- `/home/brad/code/vnt_video/studio/public/2026-11-26-sharks-older-than-trees/short/timeline.json`
- `/home/brad/code/vnt_video/studio/src/videos/2026-11-26-sharks-older-than-trees/brief.md`
- `/home/brad/code/vnt_video/videos/2026-11-26-sharks-older-than-trees/meta.json`
- `/home/brad/code/vnt_video/videos/2026-11-26-sharks-older-than-trees/short-cover.jpg`
- `/home/brad/code/vnt_video/.claude/skills/science-short/SKILL.md`

Video file: `/home/brad/code/vnt_video/videos/2026-11-26-sharks-older-than-trees/short.mp4`, 1080×1920, 30 fps, 43.5 s, integrated loudness -13.9 LUFS (ebur128). I looked at frames at 4 fps for 0–3 s, at 1 fps for the whole video, and at full size at 0, 13, 25 and 43.3 s. They are saved in `/tmp/claude-1000/-home-brad-code-vnt-video/bbcdade8-e9a3-4977-99f2-9a057354d3f8/scratchpad/audit/` (`first3.png`, `sheet.png`, `row.png`, `f_*.png`). **I did not listen to the audio.** Voice quality, SFX and music are not judged.

Measured timeline (from `timeline.json`, 30 fps):

| scene | start–end | length | content |
|---|---|---|---|
| hook | 0.0–4.6 s | 4.6 s | spoken 4-choice question (4.2 s of speech); title and 2×2 chips static, the chip being read scales up slightly |
| think | 4.6–6.8 s | 2.2 s | "Comment your guess, then watch!" bubble |
| aha | 6.8–23.1 s | 16.3 s | timeline scrolls back: flower 130, dino 230, forest 390, shark fin in the sea |
| reveal | 23.1–31.7 s | 8.6 s | "Sharks!" with ✓ chip and confetti, then a "≈ 20 million years" bracket |
| bonus | 31.7–39.3 s | 7.6 s | "dinosaurs never saw a flower"; "today's sharks are much younger" |
| end | 39.3–43.4 s | 4.1 s | "What's the oldest thing you've ever seen? Comment it!", zoomed-out timeline |

### Cited Findings (evidence used to judge it)
- [LOCAL / prior research] Earlier research already flagged that `selfDeclaredMadeForKids` defaults to false while the math audience is 10–14, but did not research the implications — `/home/brad/code/vnt_video/research_notes/YouTube growth for math explainers/current_skills_audit.md` §5. This section does.
- [OFFICIAL] Factors that make content "made for kids" include "animated characters or cartoon figures", language intended for children and subject matter. Mixed-audience content directed at children "is considered a type of made for kids content". Under 13 = kid (US). — [YouTube Help 9528076](https://support.google.com/youtube/answer/9528076?hl=en)
- [OFFICIAL] Made-for-kids videos lose comments, the notification bell, cards and end screens, save to playlist / watch later, the Miniplayer and personalised ads. YouTube "may override your audience setting choice in cases of error or abuse", and a wrong setting can bring "compliance issues with the FTC". — [YouTube Help 9527654](https://support.google.com/youtube/answer/9527654?hl=en)
- [OFFICIAL, FTC 2019] Content "isn't considered 'directed to children' just because some children may see it", and animated programming can appeal to everyone without being child-directed. The factors are subject matter, visual content, age of models, and empirical evidence about the audience's age. Civil penalties were "up to $42,530 per violation" in 2019; that figure has since been inflation-adjusted, and the current number is unverified. — [FTC business blog](https://www.ftc.gov/business-guidance/blog/2019/11/youtube-channel-owners-your-content-directed-children)
- [LOCAL] The spec addresses the Short "for kids and parents"; the YouTube tags include "science for kids"; uploads default to `selfDeclaredMadeForKids=false` — `/home/brad/code/vnt_video/.claude/skills/science-short/SKILL.md`, `/home/brad/code/vnt_video/videos/2026-11-26-sharks-older-than-trees/meta.json`, `/home/brad/code/vnt_video/tools/youtube.py:267`
- [3P] Hook, captions and looping-ending guidance (question visible in 1–3 s, curiosity gap, loop the end into the start) — prior notes §2.
- [3P] Length studies conflict. quso.ai (108K Shorts) found median views peak at 11–20 s and fall at 31–45 s (347) and 46–60 s (188); other studies favour 50–60 s — prior notes §1 ([quso.ai](https://quso.ai/research/youtube-shorts-length)).
- [3P] `#Shorts` in the title isn't required — prior notes §5 ([vidIQ](https://vidiq.com/blog/post/youtube-shorts-algorithm/)).
- [3P] Third-party docs say Shorts don't support API-set thumbnails. The official `thumbnails.set` docs don't mention Shorts, so this is unconfirmed — [Ayrshare](https://www.ayrshare.com/docs/apis/post/social-networks/youtube); [YouTube Data API](https://developers.google.com/youtube/v3/docs/thumbnails/set)

### Observations from the frames
1. **0–3 s:** "Which came first?" and all four chips with drawings are on screen from frame 0, with no fade, and the word captions are big and high-contrast. Good. The motion is a small scale-up of the chip being read, plus at most a slight push-in. The brief asked for a PushIn and chips popping in on their words, but at 0 s all four are already there. Until the bubble at 4.6 s the screen reads as a mostly static quiz card.
2. **The spoken hook is long:** 12 words and 4.2 s to list four options. The surprising pair is sharks vs trees; dinosaurs and flowers are context.
3. **"Comment your guess, then watch!" (4.6–6.8 s)** asks for an action that takes the viewer out of the video before anything has been given, and the aha only starts at 6.8 s.
4. **The aha timeline is the strongest beat.** It moves backwards through time and something lands every ~3–5 s. Voice and visuals are in sync: a 4 fps check of 11.5–16.5 s shows the dinosaur landing on "about 230 million", as the brief asked. Two small issues:
   - The running counter stops a few million years short of each label (it rests at "225 million years ago" beside the 230 dinosaur, and at 385/387 beside the 390 forest). An attentive viewer may notice the mismatch.
   - The ruler is a thin line at the left with small icons. During the scroll, roughly the right half of the stage and everything below the captions (about y > 1500) is empty. The bottom band is partly covered by YouTube's UI anyway, but the icons could be about 1.5–2× bigger.
5. **The reveal arrives at 23.1 s (53% in).** The build is good. The ✓ on the Sharks chip plus confetti is a clear payoff, and the "≈ 20 million years" bracket makes the claim concrete.
6. **After the payoff there are 20 s, and the energy drops:**
   - "The first dinosaurs never saw a single flower" is a good bonus.
   - "Today's kinds of sharks? They're much younger than those first ones" is a hedge. It is true, but it deflates the "sharks are ancient" payoff and puts a confusing new icon at the top of the ruler.
   - The end prompt, "What's the oldest thing you've ever seen?", is vague, hard to answer, and unrelated to the guess. Nobody has to answer it to feel smart.
7. **No loop:** the last frame (zoomed-out timeline plus "Comment it!" bubble) does not lead back into frame 0 (the chip grid). An "Again: which came first?" link is missing.
8. **Title "Sharks or Trees: Which Came First on Earth? #Shorts"** (51 chars):
   - It names only 2 of the 4 choices, and pitting sharks against trees all but signals the twist. It obeys the letter of the spec's "never the answer in the title", but not its spirit, and it breaks the brief's answer-leak rule (four equal chips, `choices={4}`), which the video itself follows.
   - "#Shorts" is unnecessary.
   - "Sharks are older than trees" is also a widely circulated internet fact (unverified here), so the sharks-vs-trees framing may read as a rerun to teen and adult viewers.
9. **Description:** the hook line comes first, with the answer in paragraph 2 (fine; the description isn't shown in the feed), then sources and 3 hashtags. Good. **Tags:** "science for kids" is a self-labelling signal for made-for-kids review.
10. **Cover** (`short-cover.jpg`): clean, readable, matches frame 0, no answer. Good. Small issue: "Fun Science" appears twice on screen (tiny header next to the logo plus the chip).

### Prioritized changes
- **P0: decide the audience setting before publishing.**
  - The format (guess in the comments, comment prompts twice) only works if the video is *not* made for kids, because comments are off on made-for-kids videos.
  - The current packaging leans toward child-directed: cartoon animals, "for kids and parents", the tag "science for kids", and the end prompt's kid language. YouTube can override the setting.
  - Option A: position the channel as general-audience "fun science for curious people, families included". Drop the "for kids" tags and copy, and word prompts so adults answer too. The FTC says content isn't child-directed just because children watch, and that animation alone doesn't decide it.
  - Option B: set it as made for kids and redesign the format without comment prompts.
  - This is a legal / compliance judgment for the user, not something I can settle. Whichever is chosen applies to every future Short and to the channel's About text.
- **P1: make the first 3 s move, and keep all four choices equal (no leak).**
  - Keep the four-way question; the brief's answer-leak rule is right. Trim the spoken line to "Which came first: trees, sharks, dinosaurs or flowers?" (drop "on Earth") and say the four names quickly.
  - Let the chips pop in on their words, as the brief intended, so the screen changes four times in the first ~3 s.
  - Fix the spec's own example ("Which came first: sharks or trees?") so it no longer names a leaking pair.
  - Evidence: the 1–3 s hook guidance in prior notes §2 and the viewed-vs-swiped metric in prior notes §1.
- **P1: shorten or move the "Comment your guess" beat.** Make it a 1-second on-screen bubble overlapping the start of the timeline scroll rather than a 2.2 s stop. That gets the aha started by about 4.5 s and the reveal by about 20 s.
- **P1: cut the "today's sharks are younger" bonus line** (−3.4 s). Keep "dinosaurs never saw a flower". Total length would be about 36–38 s, closer to the higher-performing length bands in the [3P] studies; the studies conflict, so this is a nudge, not a rule.
- **P1: replace the end prompt with one tied to the guess, and loop.**
  - Example: "Did you guess sharks? Tell me which one you picked!" over a quick cut back to the 2×2 chip grid. The final frame then matches frame 0 and replays read as a new question.
  - Evidence: looping-ending guidance (prior notes §2); replays count toward % viewed (prior notes §1).
  - Only if P0 leaves comments on.
- **P2: retitle with all four choices (same no-leak stance as the hook) and drop `#Shorts`.**
  - For example "Which Came First: Trees, Sharks, Dinosaurs or Flowers?" (55 chars) or "Which Came First on Earth? (Most People Guess Wrong)". The second is only fair if it is true; don't invent a statistic, per the math-short rule.
  - Also update the description's first line to match.
- **P2: scale the ruler and icons up** into the empty right and lower stage, and **P3: let the running counter stop on the labelled date** (230, 390) instead of 225/385.
- **P3: remove the duplicate tiny "Fun Science" header text** next to the logo during the hook (the chip already says it).
- **P3: per-platform copy.**
  - TikTok / Reels caption: "Which came first: trees, sharks, dinosaurs or flowers? Guess before the reveal 👇" plus 3–5 hashtags, no link.
  - Facebook: parent-framed ("Ask your kid first!").
  - Upload the same clean master everywhere (§2).
- **Keep as is:**
  - frame-0 question with picture choices
  - the backward-scrolling timeline
  - the reveal ✓ and confetti, and the ≈ 20 Myr bracket
  - hedged wording ("about", "more than")
  - sources in the description
  - the cover

### Inferences
- The fixes are mostly edits to `narration.json` and `Short.tsx` timing. If P1 is adopted, also update the science-short spec (`think` scene shorter, `bonus` single line, `end` scene loops back to the hook grid and asks about the guess) so Shorts #2+ inherit it.
- Short #1 sets the channel's first seed-audience data. Since timing barely matters and deleting and reposting is risky (§1), apply the changes **before** the first upload rather than after.

### Gaps
- Audio not heard: voice energy, mispronunciations and SFX levels are unjudged; only -13.9 LUFS was measured.
- Whether YouTube Shorts accept an API-set custom thumbnail is unconfirmed. Frame 0 equals the cover, so this matters little here.
- No data on how kids-science Shorts specifically perform by length or hook type.
- Whether "sharks older than trees" is already saturated on Shorts and TikTok was not checked (it would need a platform search).
- Retention data for this Short doesn't exist yet. It is unpublished (`posts: []`).
