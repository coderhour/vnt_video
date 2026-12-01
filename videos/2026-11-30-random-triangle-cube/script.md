# Random Triangle, Perimeter at Most Two | AMC 10-Style Level 5

## The question

Three random numbers from zero to one make a triangle exactly half the time.

Hi, I'm Vantee.

Today's AMC 10-style question: x, y and z are picked at random from zero to one.

Each number is chosen on its own, independently.

What's the probability they are the sides of a triangle with perimeter at most two?

Choice A: one over six. Choice B: one over four. Choice C: one over three.

Choice D: one over two. Choice E: two over three.

So we need two things at once: a real triangle, and x plus y plus z at most two.

Here's the trick: three numbers make one point inside a cube with side one.

The probability is the volume of the good part, because the whole cube has volume one.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Opposite, then cut

First, when do three lengths make a triangle?

Each side must be shorter than the other two added together.

It fails if one side is at least as long as the other two together.

Let's use the opposite: find when it fails, then take that away.

Look at z at least x plus y. In the cube, that's a corner piece.

Its top is a triangle with legs one and one, so its area is one over two.

It shrinks to a single point at the bottom corner, so it's a pyramid with height one.

Pyramid volume is one over three, times base, times height. That's one over six.

The same goes for x at least y plus z, and y at least x plus z. One over six each.

Two failures at once would force a number to be zero. That's a flat sheet with no volume.

So it fails with probability three over six, which is one over two.

And it's a triangle with probability one minus one over two, also one over two.

Now the perimeter. Which points have x plus y plus z bigger than two?

That's another corner, around the top point one, one, one.

Three edges of length one meet there, just like before. So its volume is one over six too.

Is every point in that corner a triangle? Let's check.

Suppose z is at least x plus y. Then the sum is at most z plus z, which is two z.

And two z is at most two, since z is at most one. So the sum can't pass two.

So every point with a sum over two is a triangle. We remove that whole corner.

One over two minus one over six is three over six minus one over six, which is two over six.

That's one over three. The answer is C!

## Solution 2: Cut four corners

Now let's see the whole picture at once.

The cube has eight corners. We cut off four of them, every other corner.

Three corners are the not-a-triangle pieces. The fourth is the sum-over-two piece.

All four are the same pyramid, one over six each, and they don't overlap.

What's left is one minus four over six, which is one over three.

Look at the shape that's left. Every edge is a diagonal of a square face.

Pick this way when every rule is a flat cut: draw the cube, then chop the corners.

## Common traps

Choice A, one over six, is the top corner, where x plus y plus z is over two. That's the piece we threw away.

Choice D, one over two, is the triangle chance with the perimeter rule left out.

Choice E, two over three, is what you'd get by adding one over six instead of subtracting it.

Choice B, one over four, is the famous broken-stick answer.

There, one stick is cut in two places, so the three pieces always add up to one.

Here each number is picked on its own. That's a different shape, and a different answer.

## Your turn: a variant

Your turn! Pick two numbers, x and y, at random from zero to one.

What's the probability that one, x and y make a triangle,

with perimeter at most five over two?

Pause the video and try it now!

*(Pause and try it: 5 s countdown)*

Now x and y make a point in a square with side one.

Both are under one, so the only thing to check is x plus y bigger than one.

That's the half of the square above the diagonal. Its area is one over two.

Perimeter at most five over two means x plus y at most three over two.

That cuts off a corner triangle with legs one over two. Its area is one over eight.

So the answer is one over two minus one over eight, which is three over eight.

## Recap

Random numbers from zero to one are points in a square or a cube.

Each rule cuts off a corner. Find its volume, then take it away.

Happy solving, and see you at the next one!
