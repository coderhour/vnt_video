# Largest Square Tile Has Side 4 | AMC 8-Style Level 5

## The question

Asha's rectangle has both sides multiples of four, yet its biggest tile isn't four!

Hi, I'm Vantee.

Today's AMC 8-style puzzle: pick whole numbers a and b, with a at most b, and b at most twenty.

The largest whole-number square tile that covers an a by b rectangle exactly has side four.

How many pairs work? Nine, ten, fifteen, nineteen, or twenty-five?

A square tile covers the rectangle exactly when its side divides both a and b.

So the largest tile is the greatest common factor of a and b. We need it to be exactly four.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: shrink by four

Welcome back! Four must divide both sides, so a and b are multiples of four.

Multiples of four up to twenty: four, eight, twelve, sixteen and twenty. Just five of them.

So write a as four times x, and b as four times y, with x at most y, both from one to five.

Here's the catch. If x and y share a factor, a bigger tile fits.

Take eight by sixteen. Here x is two and y is four, and both are even.

So a tile of side eight fits, and two of them cover it. Four isn't the largest.

We need x and y to share no factor except one. Let's make a list, row by row.

When x is one, y can be one, two, three, four or five. One shares nothing. Five pairs.

When x is two, y can't be two or four: they share a two. Three and five work. Two pairs.

When x is three, y can't be three. Four and five work. Two more pairs.

When x is four, only y equals five works. One pair.

When x is five, y is five too, and they share a five. No pairs.

Five plus two plus two plus one. So the number of pairs is…

Ten!

In real sizes, that's four by four, four by eight, and so on, up to sixteen by twenty.

## Solution 2: count by the bigger number

Here's a faster count. Fix the bigger number y, and count each x that shares no factor with y.

When y is one or two, only x equals one works. One pair each.

When y is three, one and two both work. Two pairs.

When y is four, only the odd ones work: one and three. Two pairs.

When y is five, a prime, one through four all work. Four pairs.

One plus one plus two plus two plus four. Again, the count is…

Ten!

Pick this way when the limit gets bigger. Each column is quick to count on its own.

## Common traps

Now the traps. Fifteen counts every pair with x at most y, and skips the shared factor check.

But pairs like eight by sixteen have a bigger tile, so they don't belong.

Twenty-five counts all five times five pairs, in either order. But a must be at most b.

Nineteen is what you'd get if you did the factor check, but counted both orders.

Each mixed pair counts twice, and four by four once. Nine times two, plus one.

And nine is what you'd get if you left out four by four. But a can equal b: squares count.

## Your turn: a variant

Your turn! Now the largest tile has side three, with a at most b, and b at most eighteen.

How many pairs work this time?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Divide by three. Now x is at most y, and y is at most six.

Counting by the letter y gives one, one, two, two, four. For six, only one and five work, so two.

One plus one plus two plus two plus four plus two. The number of pairs is…

Twelve!

## Recap

Here's the big idea. The largest tile is the greatest common factor of the two sides.

Divide both sides by it. What's left must share no factor, so count those pairs.

Cut a few rectangles from graph paper, and find their biggest tiles. Happy tiling!
