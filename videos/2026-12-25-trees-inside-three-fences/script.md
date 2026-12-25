# Trees Inside Three Fences

## The question

Three straight fences close off a park.

A tree stands on every grid dot inside. How many trees?

The fences are the lines y equals two x, x equals three y, and x plus y equals thirty-six.

This AMC 10-style question asks: how many points with integer coordinates lie strictly inside?

Two hundred thirty-four, two hundred thirty-five, two hundred fifty-two, two hundred fifty-three, or two hundred seventy?

Hi, I'm Vantee.

Points with integer coordinates are grid dots, like five, six.

Strictly inside means a dot right on a fence doesn't count.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: slice off the extras

Welcome back! This triangle is messy to count. So let's start with a bigger, friendlier one.

Two fences climb right from zero, zero, with the park between them. So x and y are at least one.

The third fence keeps x plus y below thirty-six. So the sum is at most thirty-five.

Column one holds thirty-four dots, column two has thirty-three, all the way down to one dot.

Add one up to thirty-four: thirty-four times thirty-five, over two. That's five hundred ninety-five dots.

Now slice off what's outside the park. First, the dots on or above the line y equals two x.

In column one, y runs from two to thirty-four: thirty-three dots. In column two, from four to thirty-three: thirty dots.

Each new column starts two higher and ends one lower. So it loses three dots every time.

Thirty-three, thirty, twenty-seven, down to three dots in column eleven. Column twelve has none.

These are all multiples of three. One up to eleven adds to sixty-six. Times three is one hundred ninety-eight.

Next, the dots on or below the line x equals three y. This time, go row by row.

In row one, x runs from three to thirty-four: thirty-two dots. In row two, from six to thirty-three: twenty-eight dots.

Each new row starts three later and ends one sooner. So it loses four dots every time.

Thirty-two, twenty-eight, twenty-four, down to four dots in row eight. Row nine has none.

One up to eight adds to thirty-six. Times four is one hundred forty-four.

No dot got sliced twice: the first slice has y bigger than x, the second has x bigger than y.

Five hundred ninety-five, minus one hundred ninety-eight, minus one hundred forty-four. The park holds…

Two hundred fifty-three trees!

## Solution 2: Pick's theorem

There's a faster way: Pick's theorem. It needs the corners, so let's see where the lines meet.

Put y equals two x into x plus y equals thirty-six. Three x is thirty-six, so x is twelve and y is twenty-four.

Put x equals three y into that same line. Four y is thirty-six, so y is nine and x is twenty-seven.

The other corner is zero, zero. All three sit on grid dots, and Pick's theorem needs that.

Now the area. The big triangle has two legs of thirty-six. Its area is six hundred forty-eight.

The left slice has base thirty-six on the y-axis and height twelve. Its area is two hundred sixteen.

The bottom slice has base thirty-six on the x-axis and height nine. Its area is one hundred sixty-two.

Take both slices away, and the park has an area of two hundred seventy.

Next, the edge dots. Up the left fence, hop one across, two up. That's twelve hops.

Down the next fence, hop one across, one down. Fifteen hops.

Back along the bottom fence, hop three left, one down. Nine hops.

Each hop ends on a new dot. Twelve plus fifteen plus nine is thirty-six edge dots.

Pick's theorem says: inside dots equal the area, minus half the edge dots, plus one.

Two hundred seventy minus eighteen is two hundred fifty-two. Plus one: two hundred fifty-three again!

Pick this one when every corner sits on a grid dot. If a corner misses the dots, slice and count.

## Common traps

Choice E: two hundred seventy is the park's area. But area counts squares, not dots.

Choice C: two hundred fifty-two is what you'd get if you forgot the plus one at the end.

Choice B: two hundred thirty-five is what you'd get if you took away all thirty-six edge dots, not half.

Choice A: two hundred thirty-four makes both slips. All the edge dots, and no plus one.

## Your turn: a smaller park

Your turn! The new fences are y equals three x, x equals two y, and x plus y equals twelve.

How many grid dots lie strictly inside this triangle?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Smaller park: the answer

This time, x plus y is at most eleven. Ten plus nine, all the way down to one, is fifty-five dots.

On or above y equals three x: column one has eight dots, column two has four. That's twelve dots.

On or below x equals two y: rows of nine, six and three dots. That's eighteen dots.

Fifty-five, minus twelve, minus eighteen, leaves…

Twenty-five dots!

Pick's theorem agrees: area thirty, minus half of the twelve edge dots, plus one.

## Recap

If a shape is awkward to count, start with a friendlier one, and slice off the extras.

And if the corners sit on dots: inside dots equal the area, minus half the edge dots, plus one.

Keep that pencil moving!
