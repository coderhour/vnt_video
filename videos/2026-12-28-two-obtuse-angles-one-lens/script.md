# Both Angles Obtuse at Once? | AMC 10 Geometric Probability

## The question

The tempting answer is pi over eight. It's wrong.

That's the chance for one obtuse angle. We need two.

Hi, I'm Vantee.

Today's AMC 10-style puzzle: square A B C D has side length two.

A point P is chosen at random inside it.

What is the probability that angle A P B and angle B P C are BOTH obtuse?

Choice A: pi over eight, minus one over four. Choice B: pi over sixteen.

Choice C: pi over four, minus one over two. Choice D: pi over eight.

Choice E: pi over two, minus one.

Join P to the corners A, B and C. We care about two of the angles at P.

Obtuse means bigger than ninety degrees. We want both angles obtuse at the same time.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: hidden half-circles

Welcome back! P is random, so the chance is the good area over the square's area, four.

Where is angle A P B exactly ninety degrees?

On the circle with A B as its diameter. That's the theorem of Thales.

Move P inside that circle, and the angle opens wider than ninety. Obtuse!

Move P outside it, and the angle closes below ninety.

Only the half inside the square matters: a half circle on side A B, with radius one.

Angle B P C works the same way, with a half circle on side B C.

For both angles to be obtuse, P must be inside both half circles.

So the good area is their overlap. It's shaped like a lens.

Let's measure the lens, starting with its two circles.

Their centers are the midpoints of A B and B C. Call them M and N.

Both circles pass through corner B, where their diameters end.

Both also pass through O, the center of the square, one away from M and from N.

So M, B, N and O make a little square with side one.

Cut the lens along B O. Each half is a quarter-disk minus a right triangle.

The quarter-disk has area pi over four. The triangle has area one over two.

So a whole lens is twice pi over four minus one over two. That's pi over two, minus one.

Now divide the overlap by the square's area, four. Divide both parts.

The probability is pi over eight, minus one over four. Choice A!

## Solution 2: overlap in a little square

Here's a slicker way that never cuts the lens apart.

Look only at the little square M B N O. The whole lens sits inside it.

Each circle fills a quarter-disk of the little square, one centered at M, one at N.

Each quarter-disk covers its own side of the line B O, so there are no gaps.

Add the two quarter-disks: pi over four plus pi over four is pi over two.

That covers the little square, but it counts the lens twice.

The little square has area one. The extra, pi over two minus one, is the lens. Same as before!

When would you pick this one? When two overlapping shapes fill a simple shape.

Quick check: the lens fits in the little square, which is one fourth of the big square.

So the answer must be less than one over four. Choices C, D and E are all too big!

## Common traps

Choice D, pi over eight, is our tempting answer.

It's the chance that one chosen angle, like A P B, is obtuse. We need both at once.

Choice B, pi over sixteen, is what you'd get using one quarter-disk instead of the lens.

Choice C is what you'd get dividing the overlap by two, the side, instead of four, the area.

Choice E, pi over two minus one, is the lens area itself. It still needs dividing by four.

And don't multiply the two chances. When A P B is obtuse, the chance for B P C changes.

## Your turn: at least one

Your turn! Same square, same random point P.

What is the probability that AT LEAST one of the angles A P B and B P C is obtuse?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## The variant: the answer

At least one obtuse means P is inside one half circle, or the other, or both.

Each half circle has area pi over two. Add them, and you get pi.

That counts the lens twice, so take it away once: pi, minus the lens.

The lens is pi over two, minus one. So we're left with pi over two, plus one.

Divide by four. The probability is pi over eight, plus one over four.

## Recap

The big idea: angle A P B is obtuse exactly when P is inside the circle on diameter A B.

So turn angle questions into regions, then find the overlap.

Happy solving!
