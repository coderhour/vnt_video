# Dots Between Mirror Fences

## The question

Three straight fences close off a park.

A tree stands on every grid dot inside. How many trees?

The fences are the lines y equals one third x, y equals three x, and x plus y equals twenty-four.

This AMC 10-style question asks: how many points with integer coordinates lie strictly inside?

One hundred twenty-one, one hundred thirty-two, one hundred thirty-three, one hundred forty-five, or one hundred fifty-seven?

Hi, I'm Vantee.

Points with integer coordinates are grid dots, like five, six.

Strictly inside means a dot right on a fence doesn't count.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: slice off the extras

Welcome back! This triangle is messy to count. So let's start with a bigger, friendlier one.

Two fences climb right from zero, zero, with the park between them. So x and y are at least one.

The third fence keeps x plus y below twenty-four. So the sum is at most twenty-three.

Column one holds twenty-two dots, column two has twenty-one, all the way down to one dot.

Add one up to twenty-two: twenty-two times twenty-three, over two. That's two hundred fifty-three dots.

Now slice off what's outside the park. First, the dots on or above the line y equals three x.

In column one, y runs from three to twenty-two: twenty dots. In column two, from six to twenty-one: sixteen dots.

Each new column starts three higher and ends one lower. So it loses four dots every time.

Twenty, sixteen, twelve, eight, four. Column six has none.

Twenty plus sixteen plus twelve plus eight plus four is sixty dots.

Next, the dots on or below the line y equals one third x. That's the same as x equals three y.

Swap x and y, and it turns into y equals three x, the first line! The third fence stays the same.

So this slice is a mirror image. Its rows hold twenty, sixteen, twelve, eight and four dots.

That's sixty more dots to take away.

No dot got sliced twice: the first slice has y bigger than x, the second has x bigger than y.

Two hundred fifty-three, minus sixty, minus sixty. The park holds…

One hundred thirty-three trees!

## Solution 2: Pick's theorem

There's a faster way: Pick's theorem. It needs the corners, so let's see where the lines meet.

Put y equals three x into x plus y equals twenty-four. Four x is twenty-four, so x is six and y is eighteen.

The next corner is its mirror image. Swap the numbers: x is eighteen and y is six.

The other corner is zero, zero. All three sit on grid dots, and Pick's theorem needs that.

Now the area. The big triangle has two legs of twenty-four. Its area is two hundred eighty-eight.

The left slice has base twenty-four on the y-axis and height six. Its area is seventy-two.

The bottom slice is the mirror image, so its area is seventy-two as well.

Take both slices away, and the park has an area of one hundred forty-four.

Next, the edge dots. Up the left fence, hop one across, three up. That's six hops.

Down the next fence, hop one across, one down. Twelve hops.

Back along the bottom fence, hop three left, one down. Six hops.

Each hop ends on a new dot. Six plus twelve plus six is twenty-four edge dots.

Pick's theorem says: inside dots equal the area, minus half the edge dots, plus one.

One hundred forty-four minus twelve is one hundred thirty-two. Plus one: one hundred thirty-three again!

Pick this one when every corner sits on a grid dot. If a corner misses the dots, slice and count.

## Common traps

Choice B: one hundred thirty-two is what you'd get if you forgot the plus one at the end.

Choice A: one hundred twenty-one is what you'd get if you took away all twenty-four edge dots, not half.

Choice D: one hundred forty-five is what you'd get if you never took away any edge dots.

Choice E: one hundred fifty-seven is what you'd get if you added half the edge dots instead of taking them away.

## Your turn: a smaller park

Your turn! The new fences are y equals one half x, y equals two x, and x plus y equals twelve.

How many grid dots lie strictly inside this triangle?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Smaller park: the answer

This time, x plus y is at most eleven. Ten plus nine, all the way down to one, is fifty-five dots.

On or above y equals two x: columns of nine, six and three dots. That's eighteen dots.

The bottom slice is a mirror image, so that's eighteen more.

Fifty-five, minus eighteen, minus eighteen, leaves…

Nineteen dots!

Pick's theorem agrees: area twenty-four, minus half of the twelve edge dots, plus one.

## Recap

If a shape is awkward to count, start with a friendlier one, and slice off the extras.

And if the corners sit on dots: inside dots equal the area, minus half the edge dots, plus one.

You have got this!
