# Three Random Lengths: Triangle or Not? | AMC 10-Style Level 4

## The question

Three random lengths, each from zero to one. Will they close up into a triangle?

Hi, I'm Vantee.

Today's AMC 10-style question: three real numbers are picked at random from zero to one.

Each number is chosen on its own, independently.

What's the probability that they are the side lengths of a triangle?

Choice A: one over four. Choice B: one over three. Choice C: one over two.

Choice D: two over three. Choice E: five over six.

Let's call the numbers x, y and z. How often do they work as three sides?

Here's the trick: three numbers make one point inside a cube with side one.

The probability is the volume of the good part, because the whole cube has volume one.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Cut the corners

First, when do three lengths make a triangle?

Each side must be shorter than the other two added together.

It fails if one side is at least as long as the other two together.

Let's use the opposite: find when it fails, then take that away.

Look at z at least x plus y. In the cube, that's a corner piece.

Its top is a triangle with legs one and one, so its area is one over two.

It shrinks to a single point at the bottom corner, so it's a pyramid with height one.

Pyramid volume is one over three, times base, times height. That's one over six.

The same goes for x at least y plus z, and y at least x plus z. One over six each.

Do the corners overlap? Say z is at least x plus y, and x is at least y plus z.

Swap y plus z in for x. Now z is at least z plus two y.

That only works if y is zero. So the corners can touch, but they share no volume.

The other pairs work the same way.

So it fails with probability three over six, which is one over two.

Take that away from the whole cube. One minus one over two is…

It's one over two. That's choice C!

## Solution 2: Watch the biggest number

Here's a second way, with a flat square instead of a cube.

Only the biggest number can be too long. The other two are never longer than it is.

Say z is the biggest. Then x and y can each land anywhere from zero up to z.

So x and y make a random point in a square with side z.

We need x plus y bigger than z. The line where they're equal is the square's diagonal.

Above the diagonal works, below it fails. So the chance is one over two.

That's true for every z, and also when x or y is the biggest. One over two again!

Pick this way when only the biggest number can break the rule.

## Common traps

Choice E, five over six, is what you'd get if you cut off only one corner.

Choice D, two over three, is what you'd get by cutting off only two.

But any of the three numbers could be the long one, so we need all three corners.

Choice B, one over three, is what you'd get if you cut off a fourth corner, at one, one, one.

In that corner, the sum is more than two, and no side is longer than one.

So any two sides add up to more than one. Those are all triangles, and we keep them.

Choice A, one over four, is the famous broken-stick answer.

There, one stick is cut in two places, so the three pieces always add up to one.

Here each number is picked on its own. That's a different shape, and a different answer.

## Your turn: a variant

Your turn! This time, one side is fixed. Its length is exactly one over two.

The other two sides, x and y, are picked at random from zero to one.

What's the probability that the three sides make a triangle?

Pause the video and try it now!

*(Pause and try it: 5 s countdown)*

Now x and y make a point in a square with side one.

It fails when x plus y is at most one over two. That's a corner with legs one over two.

Its area is one over two, times one over two, times one over two. That's one over eight.

It also fails when x is at least y plus one over two. That's a corner of the same size.

And when y is at least x plus one over two. The three corners only touch at single points.

So three over eight fails, and one minus three over eight is five over eight. Nice work!

## Recap

Two random numbers make a point in a square. Three make a point in a cube.

Find the corners that break the rule, check that they don't overlap, and take them away.

See you at the next one!
