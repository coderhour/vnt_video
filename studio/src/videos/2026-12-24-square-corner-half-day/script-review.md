# Script review: 2026-12-24-square-corner-half-day

Blind solve (own code) agrees: 22 (C); variant 118. All spoken numbers, traps and captions checked.

1. MUST · intro + title: nearly the same as the sibling `square-corners-by-midnight` ("…make a square corner. How many times before midnight?", title "Noon to Midnight: Count the Right Angles"). Fix: new hook and title.
2. MUST · traps L4: "just before nine o'clock" sounds like a time just before 9:00; the right angle is at about 8:27 and the other one exactly at 9:00. Fix: "The hour from eight to nine is the same."
3. NICE · sol2 L2 caption: "30" without the degree sign.

4. NICE · brief Thumb: hook "How Many Corners?" is also used by `clock-every-minute-hands`. Fix: "When Do They Square Up?".
5. NICE · title and thumb hook must share no word and not repeat a sibling's "Square Corners". Fix: title "Clock Hands at 90°: Count Them All", hook "…make an L?".

## Fixed

1. new hook; new title in narration, brief and meta
2. traps L4 reworded, 8 o'clock hour asserted in verify.py
3. caption 30°
4. thumb hook changed
5. final intro and title set in narration, brief and meta
