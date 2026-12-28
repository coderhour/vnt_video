# Dots Inside Mirror Lines

## The question

Three straight fences close off a park.

A tree stands on every grid dot inside. How many trees?

The fences are the lines y equals two x, y equals x over two, and x plus y equals thirty.

This AMC 10-style question asks: how many points with integer coordinates lie strictly inside?

One hundred twenty-one, one hundred thirty, one hundred thirty-six, one hundred fifty, or one hundred sixty-six?

Hi, I'm Vantee.

Points with integer coordinates are grid dots, like five, six.

Strictly inside means a dot right on a fence doesn't count.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: slice off the extras

Welcome back! This triangle is messy to count. So let's start with a bigger, friendlier one.

Two fences climb right from zero, zero, with the park between them. So x and y are at least one.

The third fence keeps x plus y below thirty. So the sum is at most twenty-nine.

Column one holds twenty-eight dots, column two has twenty-seven, all the way down to one dot.

Add one up to twenty-eight: twenty-eight times twenty-nine, over two. That's four hundred six dots.

Now slice off what's outside the park. First, the dots on or above the line y equals two x.

In column one, y runs from two to twenty-eight: twenty-seven dots. In column two, from four to twenty-seven: twenty-four dots.

Each new column starts two higher and ends one lower. So it loses three dots every time.

Twenty-seven, twenty-four, twenty-one, down to three dots in column nine. Column ten has none.

These are all multiples of three. One up to nine adds to forty-five. Times three is one hundred thirty-five.

Next, the dots on or below the line y equals x over two. Double both sides: x equals two y.

That's just y equals two x, with x and y swapped! And swapping doesn't change x plus y equals thirty.

So this slice is the mirror twin of the first one. Every column there is a row here.

Check row one: x runs from two to twenty-eight. That's twenty-seven dots, just like column one.

So there's no new counting to do. The twin slice has one hundred thirty-five dots too.

No dot got sliced twice: the first slice has y bigger than x, the second has x bigger than y.

Four hundred six, minus one hundred thirty-five, minus one hundred thirty-five again. The park holds…

One hundred thirty-six trees!

## Solution 2: Pick's theorem

There's a faster way: Pick's theorem. It needs the corners, so let's see where the lines meet.

Put y equals two x into x plus y equals thirty. Three x is thirty, so x is ten and y is twenty.

Swap x and y to get the twin corner. There, x is twenty and y is ten.

The other corner is zero, zero. All three sit on grid dots, and Pick's theorem needs that.

Now the area. The big triangle has two legs of thirty. Its area is four hundred fifty.

The left slice has base thirty on the y-axis and height ten. Its area is one hundred fifty.

The bottom slice is its twin. So its area is one hundred fifty too.

Take both slices away, and the park has an area of one hundred fifty. Three equal areas!

Next, the edge dots. Up the left fence, hop one across, two up. That's ten hops.

Down the next fence, hop one across, one down. Ten hops.

Back along the bottom fence, hop two left, one down. Ten hops again.

Each hop ends on a new dot. Ten plus ten plus ten is thirty edge dots.

Pick's theorem says: inside dots equal the area, minus half the edge dots, plus one.

One hundred fifty minus fifteen is one hundred thirty-five. Plus one: one hundred thirty-six again!

Pick this one when every corner sits on a grid dot. If a corner misses the dots, slice and count.

## Common traps

Choice D: one hundred fifty is the park's area. But area counts squares, not dots.

Choice E: one hundred sixty-six is what you'd get if you added half the edge dots instead of taking them away.

Choice A: one hundred twenty-one is what you'd get if you took away all thirty edge dots, not half.

Choice B: one hundred thirty is what you'd get if you took away ten dots for only two fences, then stopped.

## Your turn: a smaller park

Your turn! The new fences are y equals three x, y equals x over three, and x plus y equals sixteen.

How many grid dots lie strictly inside this triangle?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Smaller park: the answer

This time, x plus y is at most fifteen. Fourteen plus thirteen, all the way down to one, is one hundred five dots.

On or above y equals three x: columns of twelve, eight and four dots. That's twenty-four dots.

The slice on or below y equals x over three is its twin. That's another twenty-four dots.

One hundred five, minus twenty-four, minus twenty-four, leaves…

Fifty-seven dots!

Pick's theorem agrees: area sixty-four, minus half of the sixteen edge dots, plus one.

## Recap

If a shape is awkward to count, start with a friendlier one, and slice off the extras.

And if the corners sit on dots: inside dots equal the area, minus half the edge dots, plus one.

Happy solving!
