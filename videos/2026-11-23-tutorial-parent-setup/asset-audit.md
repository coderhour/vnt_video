# Parent setup tutorial — asset audit and claims check (2026-11-23)

Spec: "Vantee Screen Time Coach — Parent & Child Tutorial Video Specification", Video 1.

## Sources
- Every Vantee screen is a real 2x iPad-size capture of the fictional `tutorial` demo family (Sarah + Leo, no real data) walking the real
  setup wizard `/family/screen/start` on local dev with the iOS app's User-Agent:
  `mix run tools/screen_demo/seed.exs OUT.json tutorial` → `mix run tools/screen_demo/shots/tutorial.exs OUT.json` (resets setup) →
  `cd vnt/assets && node tools/screen_demo/shots/tutorial-parent.mjs OUT.json DIR` (also writes `boxes.json`, the element boxes used for rings/taps).
  The app's `vanteeScreenSetup` bridge was a stub answering "ok", so the wizard moved on without any Apple prompt.
- Wizard order as shipped: limits → gems → "Are you using your child's iPhone or iPad right now?" (Yes) → permission guidance → app selection
  guidance → "Lock Screen Time settings" (passcode) → Home "Screen time is set up." Labels in the video are the app's.
- Handoff is the real profile menu: Leo's "Switch to parent", Sarah's "Switch to Leo's account".

## Device screenshots (real iPad, user-supplied 2026-11-23, `studio/public/2026-11-23-tutorial-parent-setup/device/img1-5.png`)
1 the app's native sign-in ("Welcome back!", empty fields) · 2 Apple's FamilyActivityPicker (Games + Entertainment ticked, Done) ·
3 Apple's "“Vantee” Would Like to Access Screen Time" (Continue / Don't Allow) over Vantee's newer guidance · 4 "Allow Access to Screen Time"
(Allow with Passcode) · 5 "Enter iPad Passcode for “Vantee”" (no digits entered). Step 4 uses 3 → 4 → 5; my local capture of the permission
guidance was dropped because local dev still has the older text ("confirm with Face ID or your passcode") while the device build says
"tap the grey Continue button … Then tap Allow with Passcode and enter this iPad's passcode."

6 (user-supplied, `device/img6.png`): Apple's shield on a managed app with Vantee's texts, "App time is up — When time is up, they lock
again. Open Vantee to plan more time." (Close / Open Vantee). Used for "Screen Time controls are ready". No placeholders are left.
The limits / gems / device-check / apps / passcode wizard pages are local-dev captures: if the release build's wording differs there too, send
screenshots of those pages and I'll swap them.

## Script changes vs the spec (release build wins, per the spec)
1. **Step 4 VO.** Spec: "When Apple requests authorization, approve it as a parent or guardian." The app requests
   `AuthorizationCenter.requestAuthorization(for: .individual)` (vnt `docs/screen_setup_native_contract.md`), not `.child`, and its own guidance says
   "In the Apple dialog, tap "Continue", then confirm with Face ID or your passcode." The device screenshots confirm it: Continue → "Allow with Passcode" → the iPad's own passcode. VO now:
   "When Apple asks, tap Continue, then Allow with Passcode, and enter your child's device passcode."
2. The passcode reminder uses Vantee's real wizard page ("Lock Screen Time settings … set a four-digit passcode only you know") instead of a
   made-up branded panel. It is conditional in the VO ("make sure … are protected").
3. "Enabled" state: the app shows no "Enabled" label; the video shows the real "Screen time is set up." toast and the Manage screen time page,
   and the `shield` clip is the actual proof (spec note 5).

## Notes
- Burned-in captions (`makeFilm(..., burn=true)`) + `captions.srt`; portrait `video-portrait.mp4` for in-app use.
- The parent Home shows the real "NEWCOMER BONUS" banner and the sample "Read for 10 minutes" is not on it; nothing personal is visible.
- Feature flags `daily_schedule`, `daily_plan`, `screen_policy` were on for the demo family.
