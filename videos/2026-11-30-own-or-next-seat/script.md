# Round Table: No Own Seat, No Next Seat | AMC 10-Style Level 5

## The question

Twelve banned guest-and-seat pairs here form one single loop, and that loop is the key.

Hi, I'm Vantee.

Today's AMC 10-style puzzle: six guests sit around a round table, in seats one to six.

Guest one's card is at seat one, guest two's at seat two, and so on. Seat six touches seat one.

No guest may sit in their own seat, or in the next seat clockwise. In how many ways can they sit?

The choices: seventy-six, seventy-eight, eighty, ninety-six, or two hundred sixty-five.

So guest one can't take seat one or seat two. Guest two can't take seat two or seat three.

Guest six can't take seat six, or seat one, because the table wraps around.

That's two forbidden seats per guest: twelve forbidden guest-and-seat pairs in all.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Count all, remove the bad

Welcome back! Our strategy: count all the ways, then remove the bad ones.

Six guests in six seats: six times five times four, all the way down to one. Seven hundred twenty.

A seating is bad if it uses at least one banned pair. But a bad seating can use several.

Here's the plan: force some banned pairs to happen, and let everyone else sit anywhere.

Force guest one into seat one. The other five guests can sit in one hundred twenty ways.

There are twelve forbidden pairs, so subtract twelve times one hundred twenty.

But a seating with two banned pairs got subtracted twice. So add back every forced set of two pairs, and the other four guests sit in twenty-four ways.

Then subtract sets of three, add sets of four, and keep switching signs, all the way to six.

This is inclusion-exclusion. In the end, every bad seating is removed exactly once.

## The loop of banned pairs

Which banned pairs can we force together? Two pairs can't share a guest, or share a seat.

So let's build the loop. Seat one, guest one, seat two, guest two, and so on, around a ring.

Each link joins a guest to a banned seat. Guest six links back to seat one, closing the loop.

Two pairs clash exactly when their links touch. So we pick links with no two touching.

## Counting the picks

One link: twelve ways.

Two links: pick one in twelve ways. The second can't be it or its two neighbors, so nine ways.

Each pair got picked in both orders, so twelve times nine, over two. That's fifty-four.

Six links means every other link. Start on the first link or the second: just two ways.

For three, four or five links, let's use a domino trick.

Glue each picked link to the next link clockwise. That gap keeps any two picks from touching.

With three picks, that's three dominoes and six single links around the loop.

Put one domino down first: twelve places. The rest is a row of two dominoes and six singles.

That's eight pieces. Choose which two are dominoes: eight choose two, twenty-eight ways.

Any domino could have gone first, so twelve times twenty-eight, over three: one hundred twelve.

Four links leave seven pieces: twelve times thirty-five, over four, is one hundred five.

Five links leave six pieces: twelve times fifteen, over five, is thirty-six.

Now multiply each count of picks by the seatings left for everyone else.

Seven hundred twenty, minus twelve times one hundred twenty, plus fifty-four times twenty-four,

minus one hundred twelve times six, plus one hundred five times two, minus thirty-six, plus two.

Add it all up, and we get eighty! The answer is C, eighty.

## Common traps

Choice B, seventy-eight, is what you'd get by forgetting the last term, plus two.

Those two put all six guests in banned seats: all in their own seat, or all one seat clockwise.

Choice A, seventy-six, is what you'd get by subtracting that two instead of adding it.

Choice D, ninety-six, is what you'd get if seat six weren't next to seat one: the loop becomes a line.

Choice E, two hundred sixty-five, bans only each guest's own seat, not the next one.

## Your turn: a variant

Now you try. Five guests at a round table, same rules: not your own seat, not the next one.

In how many ways can they sit?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Five guests make one hundred twenty seatings, and a loop of ten links.

One link: ten ways. Two links: ten times seven, over two, is thirty-five.

With three links, ten times fifteen, over three, is fifty.

Four links: ten times ten, over four, is twenty-five. Five links: two.

One hundred twenty, minus ten times twenty-four, plus thirty-five times six,

minus fifty times two, plus twenty-five, minus two. That's thirteen!

## Recap

Count every seating, then force banned pairs, switching signs as you go.

The pairs you can force together are links on a loop, with no two touching.

See you at the next one!
