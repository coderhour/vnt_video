# Shorts discovery for a brand-new channel, and the made-for-kids decision (@VanteeScience)

Scope note: the earlier math-channel research already covers these topics, so they are only cross-referenced here, not re-collected:
- Shorts signals (viewed vs swiped away, APV, length), the Mar 31 2025 view-count change and engaged views, and the Aug 2026 change to first-frame views on all formats: `research_notes/YouTube growth for math explainers/shorts_strategy.md` §1
- Related video link and the Jul 2026 YouTube Blog guide: same file, §3
- Posting volume, hashtags, the 2023 "delete/repost may be seen as spam" quote, and the Oct 2026 originality update: same file, §5–6
- AI narration, the altered/synthetic label, the July 2025 "inauthentic content" rename, and Ritchie's "it's not the tool" (Feb 2026): `longform_discovery.md` §4
- The made-for-kids default in `youtube.py` (`selfDeclaredMadeForKids` false unless an env flag is set): `current_skills_audit.md`

Everything below is new or specific to this case. Tags: [OFFICIAL] = YouTube, Google or FTC primary source; [3P] = third-party; [OLD] = from before 2025.

## 1. How the Shorts feed tests and expands a new Short (2025–2026)

### Takeaway
YouTube still documents only the general model: a Short goes to a small test audience and grows or stalls with viewer response. Its one Shorts-specific metric is "viewed vs swiped away". No 2025–2026 official source gives seed sizes or thresholds, and every number in circulation comes from third parties and conflicts with the others. The 2025–2026 official Shorts guidance is about engagement tools (stickers, remix, hashtags, Related video), not ranking mechanics.

### Cited Findings
- [OFFICIAL, relayed by vidIQ] Todd Sherman (Shorts product lead, Creator Insider): most Shorts views come from the feed rather than a deliberate viewer choice, so the system tests each Short to judge its value. vidIQ's own wording is "small, targeted seed audience", then wider if engagement is strong. vidIQ page updated Oct 9 2026 — [vidIQ](https://vidiq.com/blog/post/youtube-shorts-algorithm/)
- [OFFICIAL, relayed] Engaged views: since Mar 31 2025 any start or replay counts as a view, while only engaged views ("viewer chooses to continue watching beyond the initial playback") count for YPP eligibility and revenue — [vidIQ](https://vidiq.com/blog/post/youtube-shorts-algorithm/) (full detail and the Aug 2026 follow-up are in the earlier notes)
- [OFFICIAL] YouTube Blog tips (Julia Lee Harter, reported Jul 19 2026):
  - Use poll, quiz, Q&A and "Add Yours" stickers to prompt responses.
  - Use community hashtags; "Every community on YouTube has its own hashtags… #learnonshorts".
  - Answer strong comments with new videos.
  - Use the Related Videos link with a CTA.
  - The post says nothing about seed audiences, new channels, titles or deleting — [Social Media Today](https://www.socialmediatoday.com/news/youtube-offers-tips-on-working-with-shorts-videos/825096/)
- [3P] Seed-size claims disagree: "300–1,000 viewers", "100–500 users", or "a few hundred to a few thousand depending on channel size". None is tied to YouTube documentation. One blog's claim that YouTube "officially" sets a 70% stayed-to-watch threshold has no support elsewhere — [ClipIQ](https://www.clipiq.pro/blog/youtube-shorts-algorithm-2026), [Conbersa](https://www.conbersa.ai/learn/youtube-shorts-algorithm-explained), [ReelForge](https://reelforgeai.io/blog/youtube-shorts-algorithm-2026-complete-guide), [YTtoolbox](https://yttbox.com/youtube-shorts-algorithm/) (low-quality SEO blogs)
- [3P] The early gate is usually described as retention in the first 1–2 s (the swipe-away), then APV. Engagement and loops act as secondary amplifiers, also per the low-quality blogs above.
- [3P] vidIQ (Nate Black, 35B Shorts views): Shorts of about 13 s or about 60 s tended to perform best. "Original showcases" and sensory content drew more views — [vidIQ](https://vidiq.com/blog/post/youtube-shorts-algorithm/)

### Inferences
- For a 43 s "guess first" Short, the measurable launch KPIs are viewed-vs-swiped (the hook in the first ~1 s) and APV/loops (whether the reveal pays off). Likes, comments and shares cannot be ranked against each other from official sources.
- The official 2026 tips favour interactive features. A quiz or poll sticker is an official "prompt a response" tool. It may keep working if comments are disabled, but that is unverified for made-for-kids content (see §3 Gaps).

### Gaps
- There is no official 2025–2026 statement on seed size, thresholds, or how loops are weighted against likes, comments, shares and subscribes. I found no 2025–2026 Creator Insider video specifically on Shorts ranking; the most recent detailed one is Sherman's 2023 video ([OLD], in the earlier notes).

## 2. Cold start: new-channel disadvantage, first video vs consistency, deleting and re-uploading

### Takeaway
YouTube denies that small or new channels are suppressed, and nothing official says a channel's first upload is weighted specially. A 0-subscriber channel has no subscriber seed, so its first test audience is entirely non-subscribers. Consistency matters over the long run, per third parties. Deleting and re-uploading a Short is flagged as a spam risk, but only in a 2023 official remark. The Oct 2026 penalty on re-uploads targets other creators' content.

### Cited Findings
- [3P] Several 2026 guides say subscribers see new Shorts first, so they are part of the seed. They also say channel size matters less than per-video performance, and that a strong Short from a 0-subscriber channel can still reach millions. All weakly sourced — [Conbersa](https://www.conbersa.ai/learn/youtube-shorts-algorithm-explained), [ClipIQ](https://www.clipiq.pro/blog/youtube-shorts-algorithm-2026)
- [3P, unverified] One guide warns that posting several Shorts a day from a brand-new channel may suppress seed reach. It gives no citation — [Social Scale Hub](https://www.socialscalehub.com/academy/youtube-shorts-organic-growth-strategy-2026)
- [3P] vidIQ: "channels that have published at least 200 Shorts" tended to see steady growth, so don't judge a channel by its early Shorts — [vidIQ](https://vidiq.com/blog/post/youtube-shorts-algorithm/)
- [OFFICIAL] Ritchie (Feb 2026): YouTube "pulls videos for viewers", small channels aren't suppressed, and low-data videos get test exposure. See `longform_discovery.md` §1 — [TubeTalk](https://tubetalk.buzzsprout.com/271511/episodes/18630508-shadow-banning-inauthentic-content-and-dislikes-with-youtube-s-rene-ritchie)
- [OFFICIAL] Oct 1 2026 (Ritchie, Creator Insider): Shorts recommendations will cut reach for channels that mainly re-upload or aggregate *other creators'* clips. Voice-over, minor edits or "template-based bulk changes" don't make a clip original. The change is reversible: a channel that switches to original content gets re-evaluated — [Search Engine Journal](https://www.searchenginejournal.com/youtube-original-shorts-reposted-clips-reach/591774/), [Android Headlines](https://www.androidheadlines.com/2026/10/youtube-cuts-reach-reuploaded-shorts-originality-push.html)
- [OFFICIAL, OLD 2023] Sherman: deleting and reposting a Short "risk[s]… that that gets seen as spam". Already cited in `shorts_strategy.md` §5. I found no 2025–2026 restatement.

### Inferences
- The first Short is a test with no subscriber cushion. A flop costs little, because every later Short gets its own test. Treat the first upload as one sample, not a verdict. A run of several Shorts in the first 1–2 weeks gives more signal than polishing one.
- Don't delete and re-upload a Short that underperforms. Leave it up, make the next one better, and avoid re-posting the same file (2023 spam remark, plus the general originality emphasis).

### Gaps
- I found no official or rigorous source on whether a channel's first upload, or its upload history, changes initial seed size.

## 3. Made for kids: features lost, how it is decided, COPPA, and what fits a kids-and-parents science channel

### Takeaway
Made-for-kids status turns off comments, notifications, cards/end screens, the miniplayer, personalised ads, save-to-playlist and more. That alone breaks a "comment your guess" format. YouTube's line is that content for teens or older is "not made for kids", while content that targets kids under 13 even as one of several audiences counts as made for kids. So the decision depends on whether the channel *intends* to reach under-13s, not on a cartoon style. The creator carries legal responsibility, and YouTube can override the setting.

### Cited Findings
**Features off on made-for-kids videos [OFFICIAL]:**
- Lost features: autoplay on home, cards or end screens, video watermarks, channel memberships, **comments**, donate button, live chat, merchandise and ticketing, **notifications**, **personalized advertising**, **playback in the miniplayer**, Super Chat/Stickers, and save to playlist / Watch Later — [YouTube Help 9632097](https://support.google.com/youtube/answer/9632097?hl=en)
- Made-for-kids *channels* lose memberships, notifications, posts and comments — [YouTube Help 9632097](https://support.google.com/youtube/answer/9632097?hl=en)
- Existing comments are permanently deleted 30 days after a video or channel is set to made for kids — [YouTube Help, comments turned off](https://support.google.com/youtube/answer/9706180?hl=en)
- End screens "won't" show on made-for-kids videos, even ones added earlier — [YouTube Help, end screens](https://support.google.com/youtube/answer/6388789)

**Recommendations and YouTube Kids [OFFICIAL]:**
- Made-for-kids videos "are more likely to be recommended alongside other kids' videos" — [YouTube Help 9528076](https://support.google.com/youtube/answer/9528076?hl=en)
- Made-for-kids videos "are not automatically included in the YouTube Kids app". YouTube Kids uses automated filters, user feedback and human review — [FAQ 9684541](https://support.google.com/youtube/answer/9684541?hl=en)
- YouTube's quality principles for kids and family content guide YouTube Kids inclusion and monetization:
  - "High-quality 'Made for Kids' content gets raised up in recommendations."
  - A channel with "a strong focus on low-quality 'made for kids' content… may be suspended from the YouTube Partner Program."
  - Source: [YouTube Help, best practices for kids & family content](https://support.google.com/youtube/answer/10774223?hl=en)

**How it is decided [OFFICIAL]:**
- Self-designation is required: "it is your legal responsibility to comply with COPPA… and designate your content accurately". Also: "Do not rely on our systems to set your audience for you", because the systems "may not identify content that the FTC or other authorities consider to be made for kids." YouTube may "override your audience setting choice in cases of error or abuse" — [9528076](https://support.google.com/youtube/answer/9528076?hl=en), [9527654](https://support.google.com/youtube/answer/9527654?hl=en)
- Factors YouTube lists:
  - subject matter (e.g. "educational content for preschoolers")
  - whether children are the intended or actual audience, including in metadata
  - child actors
  - characters or toys that appeal to children, including animated figures
  - language meant for children to understand
  - children's activities, songs and stories
  - empirical audience data
  - whether the content is advertised to children
  - Caveat from the same page: having some factors "does not automatically mean it's made for kids" — [9528076](https://support.google.com/youtube/answer/9528076?hl=en)
- Mixed audience: content that targets children as *one of* its audiences, even if not the main one, counts as made for kids. There is no separate "mixed" setting. Content for "teens or older" is not made for kids — [FAQ 9684541](https://support.google.com/youtube/answer/9684541?hl=en)
- The Shorts upload flow has the same "Yes, it's Made for Kids / No" choice — [YouTube Help, Shorts](https://support.google.com/youtube/answer/10059070?hl=en-uk)

**FTC / COPPA:**
- [OFFICIAL, OLD Nov 2019] FTC staff guidance:
  - COPPA applies when the intended audience is under 13. Content is not child-directed "merely because some children may see it".
  - Factors: subject matter, visuals, animated characters, child-oriented activities, music, age of models, language, ads, and empirical audience age.
  - "there can be animated programming that appeals to everyone". Content for high school or college students is probably not covered.
  - Channels were treated as child-directed where their About section said the audience was under 13.
  - Civil penalties up to $42,530 per violation (2019 figure; inflation-adjusted since, and I did not verify the current number) — [FTC blog](https://www.ftc.gov/business-guidance/blog/2019/11/youtube-channel-owners-your-content-directed-children)
- [OFFICIAL] Amended COPPA Rule: published Apr 22 2025, effective Jun 23 2025, compliance deadline Apr 22 2026. It adds a formal definition of a "mixed audience" site or service as a sub-category of child-directed services, and keeps the two-step test — [Federal Register](https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule), [Hunton](https://www.hunton.com/privacy-and-cybersecurity-law-blog/ftc-publishes-final-coppa-rule-amendments), [Davis Polk](https://www.davispolk.com/insights/client-update/ftc-prioritizes-coppa-enforcement-new-compliance-obligations-take-effect)

**Reach effect [3P, OLD 2020]:**
- Social Blade's early made-for-kids data (long-form channels): smaller made-for-kids channels saw "a huge drop in views" in the short term, but the longer-period picture "doesn't look nearly as grim" — [Social Blade](https://socialblade.com/blog/made-for-kids-initial-look-at-the-data/)
- I found no Shorts-specific data.

### Inferences
- The audience "kids 8–14 and parents" explicitly includes under-13s (ages 8–12). Under YouTube's own FAQ (targeting kids as one of several audiences = made for kids) and the FTC's intended-audience test, a channel positioned and described as "for kids 8–14" is very likely made for kids. The cartoon style is not the issue; the stated audience is.
- The only defensible "not made for kids" route is real positioning for a general / family / teen-and-up audience, applied consistently:
  - Channel About, titles and descriptions say something like "for curious minds of all ages / families / teens and adults", never "for kids 8–14".
  - Language and pacing are not pitched at young children.
  - No child-directed ads.
  - This is a legal judgment. YouTube says to consult counsel if unsure. Note it as a decision for the owner, not something this research decides.
- The trade-offs if made for kids:
  - No comments, which kills the "comment your guess" CTA. Switch to an on-screen "guess before the reveal" pause, or a poll/quiz sticker if one is allowed (unverified).
  - No notifications, end screens, playlists saves or personalized ads (lower RPM).
  - Recommendations sit alongside other kids' videos, a narrower but more targeted pool.
  - YouTube Kids inclusion is not automatic.
- If not made for kids: comments and the full feature set stay, but COPPA exposure exists if the content and metadata are in fact aimed at under-13s. Make this decision once at channel level, before the first upload. Flipping it later deletes comments after 30 days, and YouTube can override it.
- Repo action: `tools/youtube.py` defaults `selfDeclaredMadeForKids` to false. The science channel needs a deliberate per-channel setting.

### Gaps
- No official source says whether the Shorts "Related video" link, poll/quiz stickers, or remix work on made-for-kids Shorts. Comments are confirmed off.
- I found no official word on whether made-for-kids Shorts appear in the YouTube Kids app or in supervised main-app experiences, beyond "not automatic".
- I found no Shorts-specific data on reach for made-for-kids vs not.
- I did not obtain the exact text of the 2025 COPPA "mixed audience" definition.

## 4. Do the Related video link, title, hashtags, description or tags affect Shorts discovery? Does search matter?

### Takeaway
The feed is driven by viewer response, not metadata. Titles, descriptions and hashtags mainly help Search, hashtag pages and other non-feed surfaces, and they give the system context for a new Short with no data. YouTube's 2026 tips still encourage community hashtags. #Shorts is optional. The Related video link is a conversion tool, not a discovery signal, and a channel with no long videos has nothing to link to.

### Cited Findings
- [OFFICIAL] Up to three of the "most engaging" description hashtags appear by the title — [YouTube Help 6390658](https://support.google.com/youtube/answer/6390658)
- [OFFICIAL, 2026] Harter: tap relevant hashtags to find trends; "Every community on YouTube has its own hashtags… #learnonshorts" — [Social Media Today](https://www.socialmediatoday.com/news/youtube-offers-tips-on-working-with-shorts-videos/825096/)
- [3P] vidIQ: clear titles and descriptions help mostly "in Search or other surfaces outside the Shorts feed". You "don't need to add #Shorts or stuff your metadata with keywords" — [vidIQ](https://vidiq.com/blog/post/youtube-shorts-algorithm/)
- [3P] Disagreement on #Shorts: some guides call it "the most important hashtag". Others note that YouTube's old explainer suggested it "to help with discovery" but doubt that generic tags do much — [SocialPilot](https://socialpilot.co/youtube-marketing/how-to-add-hashtags-to-youtube-videos), [Social Media Today](https://www.socialmediatoday.com/news/youtube-experiments-with-suggested-hashtags-for-shorts-clips/639748/)
- [3P] Analytics traffic sources can show hashtag-page traffic, so you can measure whether a hashtag works — [SocialPilot](https://socialpilot.co/youtube-marketing/how-to-add-hashtags-to-youtube-videos)
- [OFFICIAL, prior notes] The Related video link must point to your own channel's video, and the Data API reportedly can't set it. See `shorts_strategy.md` §3.

### Inferences
- @VanteeScience has no long-form videos yet, so there is no Related video to set. Linking a math explainer from another channel isn't possible (own-channel only).
- Use a searchable question-style title that matches what kids and parents type ("Why is the sky blue?"-style), plus 1–3 topic hashtags (e.g. #science, plus a topic tag like #physics). This is cheap context for the cold start. Search traffic for evergreen "why" questions may outlast the feed spike (inference).

### Gaps
- No official data on how much Search contributes to Shorts views.

## 5. AI voice / synthetic disclosure and the "inauthentic content" policy, for an animated Short with a TTS narrator

### Takeaway
This is covered in `longform_discovery.md` §4: an animated Short with a non-cloned AI narrator most likely doesn't need the "altered or synthetic" label, and the label doesn't cut reach. New here: the Data API supports `status.containsSyntheticMedia` (since Oct 30 2024), so `youtube.py` can set it at upload. The Oct 2026 Shorts originality update says "template-based bulk changes" don't make content original. That targets re-used clips, but it is a warning sign for a templated series.

### Cited Findings
- [OFFICIAL] YouTube Data API revision history, Oct 30 2024: the API "now supports the ability to identify videos that contain realistic Altered or Synthetic (A/S) content" through `status.containsSyntheticMedia`, settable in `videos.insert` / `videos.update` — [YouTube Data API revision history](https://developers.google.com/youtube/v3/revision_history)
- [OFFICIAL] A/S examples: a real person appearing to say or do something they didn't, altered footage of real events or places, a realistic scene that never happened — [revision history](https://developers.google.com/youtube/v3/revision_history), [YouTube Help 14328491](https://support.google.com/youtube/answer/14328491)
- [OFFICIAL, Oct 2026] Ritchie: "not just VO descriptions of what's happening on screen, minor technical edits, or template-based bulk changes" (about re-used clips). The change affects recommendations only, not monetization — [Search Engine Journal](https://www.searchenginejournal.com/youtube-original-shorts-reposted-clips-reach/591774/), [BuzzVoice on X](https://x.com/buzz_voice/status/2105995841680900501) (relays the Creator Insider video)
- [OFFICIAL] Low-quality made-for-kids content risks YPP suspension, and high quality gets "raised up". Relevant if the channel goes made-for-kids with templated AI output — [10774223](https://support.google.com/youtube/answer/10774223?hl=en)

### Inferences
- Leave `containsSyntheticMedia` false for stylised animation with a non-impersonating TTS voice. Don't depict realistic fake footage of real events or places (e.g. photoreal "this volcano erupted" scenes).
- Original, fact-checked animation is original content. Keep hooks and visual setups varied across the series, so that neither the inauthentic-content (YPP) nor the kids-quality (YPP / YouTube Kids) policy reads it as mass-produced.

### Gaps
- No official statement on whether AI TTS narration affects reach for kids content or YouTube Kids eligibility.
