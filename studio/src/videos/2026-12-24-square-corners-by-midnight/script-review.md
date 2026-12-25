# Script review: 2026-12-24-square-corners-by-midnight
Blind solve agrees with the bank and the script; variant re-solved by code, agrees. All spoken numbers rechecked.

1. MUST, sol2: only 3:00 and 9:00 are said to be shared, with no reason why no other hour is. Add: on the hour the minute hand is at 12, so only 3 and 9 o'clock are right angles.
2. MUST, sol2 L2: "two in each hour" is only true counting both ends of the hour (2:00 to 3:00 has just one before 3:00). Say so.
3. NICE, meta description: "Two every hour? Check three o'clock" rules out choice D (24).

## Fixed
- 1: new line, caption, verify.py, brief
- 2: line split in two, brief line numbers moved
- 3: description line replaced
