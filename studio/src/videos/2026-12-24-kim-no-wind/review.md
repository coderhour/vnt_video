# Review: 2026-12-24-kim-no-wind

Answer 24 (A) and variant 18 agree with `verify.py`. No answer leak; the `asked` arrows are off scale on purpose (220 own, 100 wind both ways) and read as a ruler they miss 24.

1. **MUST** traps L3 (B): the bars show "windy is longer" but never link it to 25, so a kid can't see why the average fails. Fix: labels "2 windy trips: 25 min each on average" and "2 calm trips: each under 25 min".
2. **MUST** recap L1: the red "− wind" arrow points left while the wind blows right, and Kim faces only one way. Fix: two rides, each with own-speed and wind arrows as in `asked`, equal wind arrows, both blowing right.
3. **MUST** sol1-middle L3: "5" lands 6 frames before "five" (starts at 77, checked by cutting the clip; the brief's offset gave 71). Fix: offset +9.
4. **MUST** traps L5 (D): "we want one way" is up for only 43 frames. Fix: show it at frame 160 of the line (60 frames), dim the way back from "we want".
5. **NICE** traps L2: "20 min" and "30 min" show before they are said. Fix: bars first, numbers on their words.
6. **NICE** traps L3: words.json has "Average" 8 frames late (starts at 137). Fix: offset -8.
7. **NICE** try1: Kim's helmet almost touches choice A (2 px). Fix: move the lanes down, closer together.
8. **NICE** sol2: bits of the dashed frame show between the filled trips. Fix: hide the frame once the bar is full.
9. **NICE** variant card: "36 / minutes" breaks over two lines. Fix: no-break space.
10. **NICE** question L5: the E chip lights on "or", 4 frames before "fifty". Fix: offset +4.

## Fixed

1. traps L3: both labels now compare with 25 min.
2. recap: two rides with own-speed and equal wind arrows; the wind blows right in both.
3. sol1-middle L3: "5" at +9, on its word.
4. traps L5: "we want one way" up for 60 frames; the way back dims at "we want".
5. traps L2: "20 min" and "30 min" fade in on their words.
6. traps L3: "average the speeds" lands on "Average".
7. try1: lanes moved down, gap above the helmet.
8. sol2: dashed frame hidden once the bar is full.
9. variant card: "36 minutes" stays on one line.
10. question L5: the E chip lights on "fifty".
