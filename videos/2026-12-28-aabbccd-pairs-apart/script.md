# AABBCCD: Can You Keep Every Pair Apart? | AMC 10-Style Level 4

## The question

Shuffle these seven letter tiles. Do most rows keep every matching pair apart?

Guess now!

Hi, I'm Vantee.

Today's AMC 10-style puzzle: we arrange the letters A, A, B, B, C, C, D.

How many distinct arrangements have no two identical letters next to each other?

Choice A, ninety. Choice B, two hundred twenty-two.

Choice C, two hundred forty-six. Choice D, two hundred seventy.

Or choice E, four hundred fifty.

Letters that match are twins. Twins must never touch. The letter D has no twin.

Swapping two twins gives the SAME row, because they look alike.

So A, B, A, C, B, D, C is one good row.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: glue the twins

Welcome back! Our strategy: count every row, then take away the bad ones.

If all seven tiles were different, there'd be seven factorial orders: five thousand forty.

But each pair of twins can swap without changing the row. So divide by two, three times.

Five thousand forty over eight is six hundred thirty rows.

Now the bad rows. Say the two A tiles touch. Glue them into one wide tile.

That leaves six tiles: the glued A pair, then B, B, C, C, D.

Six factorial is seven hundred twenty. Divide by two for each loose pair: by four.

That's one hundred eighty rows where the A twins touch.

The B pair and the C pair work the same way: one hundred eighty each.

Six hundred thirty minus three times one hundred eighty leaves ninety. But we're not done!

Here's the catch: a row where the A pair AND the B pair touch was taken away more than once.

So add those rows back. Glue two pairs: five tiles, with one loose pair.

Five factorial over two is sixty, with three ways to pick the two pairs. Add one hundred eighty.

A row with three touching pairs was taken away three times, then added back three times.

So take it away once more. Glue all three pairs: four tiles, four factorial, twenty-four rows.

Six hundred thirty, minus five hundred forty, plus one hundred eighty, minus twenty-four.

That's two hundred forty-six, fewer than half of all the rows!

## Solution 2: drop in the D

Here's a second way. Lay out the three pairs first, and drop in the letter D last.

The D can split just one touching pair. So those six tiles may have one touch at most.

Start with exactly one touch. Say it's the A pair, glued into one wide tile.

B, C, B, C and C, B, C, B are already fine. The glued tile fits any of five gaps: ten rows.

B, C, C, B and C, B, B, C need the glued tile right in the middle: two more rows.

B, B, C, C and C, C, B, B have two touches, too many for one glued tile to split.

That's twelve rows. Any of the three pairs could be the glued one, so thirty-six.

Now for no touch at all. This time the two A tiles drop into different gaps.

B, C, B, C and C, B, C, B: pick any two of five gaps. Ten ways each, so twenty rows.

B, C, C, B and C, B, B, C: one A splits the middle, the other picks from four gaps. Eight rows.

B, B, C, C and C, C, B, B: each A splits one pair. Two rows. That makes thirty in all.

Now drop in the D. No touch: any of seven gaps works. Thirty times seven is two hundred ten.

One touch: the D must split that pair, just one way. That's thirty-six.

Two hundred ten plus thirty-six: two hundred forty-six again!

When would you pick this one? When the last tile is easy to drop into a smaller row.

## Common traps

Watch the running totals: six hundred thirty, ninety, two hundred seventy, two hundred forty-six.

Choice A, ninety, stops after the first take-away. It never adds the overlaps back.

Choice D, two hundred seventy, stops one step early. It forgets to take away the twenty-four.

Choice B, two hundred twenty-two, is what you'd get if you took away the twenty-four twice.

Choice E, four hundred fifty, is what you'd get if you took away only the rows where the A twins touch.

## Your turn: a variant

Your turn! Take the word ballad: B, A, L, L, A, D.

How many distinct arrangements have no two identical letters next to each other?

Comment your answer, then pause and give it a go!

*(Pause and try it: 5 s countdown)*

Six letters, two pairs of twins. All rows: six factorial over four, one hundred eighty.

Glue just one pair: five factorial over two is sixty, for each of two pairs. Glue both pairs: four factorial is twenty-four.

One hundred eighty, minus one hundred twenty, plus twenty-four: eighty-four!

## Recap

To keep twins apart, glue the twins that touch, and count those rows.

Then take away, add back, take away: the signs flip with every extra glued pair.

Now try the variant again on your own. See you at the next one!
