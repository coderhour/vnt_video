# Six Flags, No Matching Neighbors | AMC 8-Style Level 5

## The question

Red, blue, green: can you keep the matching flags apart?

Hi, I'm Vantee.

Here's an AMC 8-style puzzle: six flags hang in a row. Two are red, two are blue and two are green.

Flags of the same color look the same.

No two flags of the same color may hang next to each other. How many different rows are possible?

Choice A, six. Choice B, twenty-four. Choice C, thirty. Choice D, thirty-six. Or choice E, ninety.

Red, blue, red, green, blue, green works. But red, blue, blue is out: the blues touch.

Swapping two matching flags gives the SAME row, so we just count color patterns.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5.0 s countdown)*

## Solution 1: one flag at a time

Welcome back! Let's hang the flags from left to right, one at a time.

The first flag can be any of three colors. The second can't match it, so it has two. That's six starts.

Say we start red, blue. Any other start is the same puzzle with the color names swapped.

So let's count the ways to finish red, blue. Then we'll multiply by six.

After red, blue, four flags are left: one red, one blue and two greens.

The third flag can't be blue. So it's red or green.

Case one: red. Now one blue and two greens are left. Only the blue can keep the greens apart.

So it must go green, blue, green. Just one way.

Case two: green. Now one red, one blue and one green are left.

The fourth flag can't be green, so it's red or blue. Two choices.

The last two flags differ from each other and from the fourth. So either order works: two ways.

Two times two is four ways for case two.

One plus four is five ways to finish. Six starts, times five finishes, makes…

Thirty rows! Choice C.

## Solution 2: glue the matching pairs

Here's a second way. Count every row, then take away the bad ones.

If all six flags were different: six times five times four times three times two times one, seven hundred twenty orders.

But each pair can swap without changing a thing. So divide by two, three times: ninety rows.

Now say the two reds touch. Glue them together. That leaves five pieces, with two loose pairs.

Five times four times three times two times one is one hundred twenty. Divide by four: thirty bad rows.

The blues and the greens work the same way. But ninety minus three times thirty is zero! Too much.

Here's the catch: a row where the reds AND the blues touch was taken away twice.

So add those rows back. Glue two pairs: four pieces, with one loose pair.

Twenty-four orders over two is twelve. Three ways to pick the two pairs, so add thirty-six.

A row with all three pairs touching was taken away three times, then added back three times.

So take it away once more. Three glued pairs make three times two times one, six rows. Thirty-six minus six is thirty again!

When would you pick this one? When the row is long, and there are too many cases to follow.

## Common traps

Choice E, ninety, counts every row. It forgets that matching flags can't touch.

Choice D, thirty-six, is ninety, minus ninety, plus thirty-six. It never takes away the last six rows.

Choice B, twenty-four, is what you'd get if you took those six rows away twice.

Choice A, six, is what you'd get if you stopped at the six starts. But each start has five finishes!

## Your turn: a variant

Your turn! Six flags again, but now two are red, two are blue, one is green and one is yellow.

Flags of the same color still can't hang side by side. How many rows are possible?

Comment your answer, then pause and give it a go!

*(Pause and try it: 5.0 s countdown)*

All rows: only two pairs can swap now, so seven hundred twenty over four is one hundred eighty.

Glue the reds: five pieces, one loose pair. One hundred twenty over two is sixty. The blues: sixty more.

Glue both pairs: four different pieces, twenty-four rows. We took those away twice, so add them back.

One hundred eighty, minus one hundred twenty, plus twenty-four. That's…

Eighty-four rows!

## Recap

The big idea: when every start works the same way, count the finishes for one, then multiply.

Or glue the pairs that touch: take away, add back, take away, until each bad row is gone once.

Now go wave a flag for yourself. See you at the next one!
