# Builder brief: 2026-12-24-june-first-weekends
Question `amc_practice_amc8_number_theory_template:c1-553` (AMC 8, level 4). Answer **3 (2030, 2031, 2036), index 1, choice B**. Variant answer **2 (2027, 2032)**.
Nearest videos are unrelated (NEAR): draw this one new. Line numbers are 0-based. "Double move" = +2 weekdays in a leap year.

Prompt (verbatim): June 1, 2027 is a Tuesday. In how many of the years 2027 through 2040 is June 1 on a Saturday or Sunday?
Choices: A 2, B 3, C 4, D 5, E 6.

## Figures
- **Calendar page**: "June 1" with the year above and the weekday below.
- **Week track**: seven tiles Mon ... Sun in a ring (Sun leads back to Mon) and a hopping token. Sat and Sun tiles violet #7b61ff. +1 = short hop, +2 = one hop OVER a tile, orange.
- **Year table**: two rows of seven tiles, 2027-2033 and 2034-2040, each with a year and an empty weekday slot. Before the pause only 2027 (Tue) is filled.

True weekdays: 2027 Tue, 2028 Thu, 2029 Fri, 2030 Sat, 2031 Sun, 2032 Tue, 2033 Wed, 2034 Thu, 2035 Fri, 2036 Sun, 2037 Mon, 2038 Tue, 2039 Wed, 2040 Fri.

## Scenes
- **intro**: calendar page "June 1, 2027, Tuesday", then the page corner lifts.
- **question**: prompt card, calendar page, choice row. L1 Tuesday. L2 year table outline 2027 ... 2040. L3 Sat and Sun chips. L4 choices as read.
- **asked**: L0 both end tiles pulse, "14 years". L1 week track with the token on Tue and a "?" arrow.
- **try1**: `<Countdown seconds={5}>`, question visible.
- **sol1-shift**: L0 `365 = 52 \times 7 + 1`. L1 token hops +1. L2 a "Feb 29" tile slides in between, `+2`. L3 leap tiles 2028, 2032, 2036, 2040 get an orange mark. L4 mini timeline Jan, Feb 29, June 1.
- **sol1-list**: table fills as read, token hops along. L0 2027, 2028. L1 2029, 2030, 2031 (violet). L2 2032, hop over Mon. L3 2033-2035. L4 2036, hop over Sat (violet). L5 2037-2040.
- **sol1-answer**: L0 the three violet tiles rise. L1 "3 years", choice B green, chime.
- **sol2**: L0 a number line from 0 ("Tue") to 19. L1 marks 4 (Sat), 5 (Sun). L2 marks 11, 12, 18, 19. L3 dots at 0, 2, 3, 4, 5, 7, 8, 9, 10. L4 jump over 11, dots at 12, 13, 14, 15, 17. L5 4, 5, 12 glow, "3". L6 tip card.
- **traps**: L0 C: track with +1 hops only. L1 red tiles 2031, 2032, 2038, 2039. L2 A: table covered after 2031, then 2036 appears. L3 E: Fridays 2029, 2035, 2040 in red. L4 D: full table, only three violet tiles.
- **variant**: page "July 4, 2027, Sunday" and a ten-tile table 2027-2036. **try2**: countdown 5.
- **variant-answer**: L0 2027 Sun (violet), 2028 Tue. L1 2029 Wed, 2030 Thu, 2031 Fri, 2032 Sun (hop over Sat). L2 2033 Mon, 2034 Tue, 2035 Wed, 2036 Fri. L3 "2 years" green.
- **recap**: L0 +1 and +2 hops. L1 table. L2 `<SignOff text="Happy party planning!" />`.

## Traps
- 4: ignores leap days (bank note). 2: stops after 2030 and 2031. 6: counts the three Fridays. 5: no natural slip; the table shows all 14 years.

## Must not be on screen early
- The words "leap year", +1 / +2, and any weekday after 2027 before sol1. No violet year tile before sol1-list L1. "3" as the answer before sol1-answer L1; variant "2" before variant-answer L3.
- No lengths are drawn before the pause, so nothing can be measured.

## Thumb
Hook "Which Day?" (last word red); figure: big calendar page "June 1" with Sat and Sun tiles and a "?" where the weekday goes. No years list, no leap hint, no answer.

## As built (differences from the plan above)
- Voice: years are said "two thousand twenty-seven", not "twenty twenty-seven": the voice check reads a heard "2027" that way, and two "twenty ... thirty-one" takes had a gap inside the year. verify.py `yr` matches.
- The week track is a ring (Mon on top, clockwise); a +2 hop flies outside the skipped day. Leap years = orange tile with "+2" on top.
- intro: the page slides left and 2028-2030 pages with "?" come out. question / variant: the blank year table is up from the start.
- asked L1: arrow from 2027 to a "?" in 2028 instead of the track.
- sol1-shift L4: line from June 1, 2027 to June 1, 2028 (to scale) with Feb 29.
- traps: chip and picture switch together, 20-36 frames into the next line, so the last item of each trap stays up about 2 s.
- sol2 L0-L2: seven tiles Tue ... Mon under the line get their number (0-6; Sat 4 and Sun 5 on their words), until the +7 arcs.
- Labels and chips that follow each other in one spot cross-fade; the year on trap A's card waits for "after 2031".
