# 27 Dots, How Many Equilateral Triangles?

## The question

Twenty-seven dots. Equilateral triangles hide inside.

Guess first: more tiny ones, or more big ones?

Hi, I'm Vantee.

Here's the AMC 10-style question. Twenty-seven points are marked.

Each point is x, y, z, and each of x, y and z is zero, one or two.

How many equilateral triangles have all three corners among the marked points?

Choice A: sixty-four. B: seventy-two. C: eighty. D: eighty-eight. E: ninety-six.

Equilateral means all three sides are equal, and the triangle may tilt any way it likes.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: cut off corners

Welcome back! Let's start small: one little cube from the grid, with eight corners.

Pick one corner. Its three neighbors along the edges are each one step away.

Join those three neighbors. Each side is a face diagonal, root two, so the sides match!

It cuts off the corner. Each of the eight corners gets one, so each little cube holds eight.

The grid has two by two by two little cubes. Eight cubes times eight is sixty-four.

Now the whole grid is one big cube, two units wide. Cut off its eight corners too.

Those big triangles have side two root two. Sixty-four plus eight is seventy-two.

But wait. Could a tilted triangle hide, one that cuts off no corner at all?

Slice the big cube through its center, at right angles to a long diagonal.

The slice hits six dots around the center. They make a regular hexagon!

Join every other dot: an equilateral triangle. The other three dots make a second one.

Each side is root six. That's a brand new size, between root two and two root two.

The cube has four long diagonals, so four slices, with two triangles each. That's eight.

Sixty-four plus eight plus eight: the answer is C, eighty!

And our guess? Sixty-four tiny ones, but only sixteen big ones. Tiny wins!

## Solution 2: check every side length

Let's prove nothing else hides, by checking every possible side length.

Between two dots, each coordinate changes by zero, one or two. Squared: zero, one or four.

Adding three of those gives one, two, three, four, five, six, eight, nine or twelve.

Now color the dots like a three-D checkerboard: x plus y plus z is even, or odd.

Odd numbers have odd squares, so the distance squared is odd exactly when the colors differ.

A triangle has three corners but only two colors, so two corners match.

That side squared is even, and all sides are equal. So it's two, four, six, eight or twelve.

Twelve means every coordinate changes by two, on every side.

But three x values can't all be two apart. We only have zero, one and two. Out!

Four means two steps along one line. Two such steps from one corner land root eight apart. So four is out!

Two means each coordinate changes by zero or one. So the triangle fits in one little cube.

Its sides are face diagonals, so it's one of our sixty-four corner cuts.

Eight means each coordinate changes by zero or two. So if a corner has a one, all three corners share it.

Then the others hit the twelve problem. So no ones at all: the big cube's eight corner cuts.

Last, six. Each side changes the coordinates by one, one and two, in some order.

So every coordinate changes on every side. The three x values must be zero, one and two.

The same goes for y and z. Could one corner hold two ones?

Then both its sides jump by two in the third coordinate, so the others match there. Impossible!

So each corner has a single one: it's the midpoint of an edge of the big cube.

Pick the corner with x equal to one: four choices.

For the corner with y equal to one, z must jump by two, and x is free: two choices.

The last corner is forced. Four times two is eight: the same eight tilted triangles!

When would you pick this way? When you must be sure that nothing else hides.

## Common traps

Choice A, sixty-four, counts only the tiny root-two triangles.

Choice B, seventy-two, leaves out one of the two big kinds, like the tilted ones.

Choice D, eighty-eight, counts one big kind twice: sixty-four plus eight plus sixteen.

Choice E, ninety-six, counts both big kinds twice: sixty-four plus sixteen plus sixteen.

## Your turn: remove the corners

Your turn! Remove the big cube's eight corner dots. How many equilateral triangles are left?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## No corners: the answer

The eight big triangles use the big cube's corners, so all eight are gone.

Each big corner is in one little cube, on three of its corner cuts: twenty-four tiny ones lost.

The tilted ones use only edge midpoints, so all eight stay.

Sixty-four minus twenty-four is forty. Plus eight makes forty-eight!

## Recap

The big idea: sort the triangles by side length, then count each kind.

Corner cuts in every cube, plus the tilted ones in the hexagon slices.

Now go try the variant again without me!
