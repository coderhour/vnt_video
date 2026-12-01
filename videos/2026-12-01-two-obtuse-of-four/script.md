# Exactly Two Obtuse Angles? | AMC 10 Geometric Probability

## The question

The tempting answer is pi minus two, over four. It's wrong.

Four hidden half-circles explain why.

Hi, I'm Vantee.

Today's AMC 10-style puzzle: point P is chosen at random inside square A B C D.

The four angles are A P B, B P C, C P D and D P A.

What is the probability that exactly two of them are obtuse?

Choice A: pi minus two, over four. Choice B: pi over eight.

Choice C: four minus pi, over two. Choice D: pi minus two, over two.

Choice E: pi over four.

Each side of the square makes an angle at P. Four angles, all the way around P.

Obtuse means bigger than ninety degrees. We want the chance that exactly two are obtuse.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: hidden half-circles

Welcome back! Let's make the square two by two. The size doesn't change the probability.

P is random, so the probability is the good area divided by the square's area, four.

Where is angle A P B exactly ninety degrees?

On the circle with A B as its diameter. That's the theorem of Thales.

Move P inside that circle, and the angle opens wider than ninety. Obtuse!

Move P outside it, and the angle closes below ninety.

Only the half inside the square matters: a half circle on side A B, with radius one.

Do the same for every side. Four half circles, one on each side.

The half circle on A B reaches up only one, so it stays in the bottom half.

The one on C D stays in the top half. Opposite half circles only touch at the center.

Three obtuse angles would need an opposite pair, so that never happens.

Exactly two obtuse means P is where two neighbouring half circles overlap: a lens.

There are four lenses, each running from a corner to the center.

Let's measure one lens, the overlap of the half circles on A B and B C.

Their centers are the midpoints of A B and B C. Call them M and N.

Both circles pass through corner B, where their diameters end.

Both also pass through the center O, which is one away from M and from N.

So M, B, N and O make a little square with side one.

Cut the lens along B O. Each half is a quarter-disk minus a right triangle.

The quarter-disk has area pi over four. The triangle has area one over two.

So a whole lens is twice pi over four minus one over two. That's pi over two, minus one.

Four lenses make four times that: two pi minus four.

Divide by the square's area, four. The probability is pi minus two, over two. Choice D!

## Solution 2: count the overlaps

Here's a slicker way that never cuts a lens apart.

The four angles at P add up to three hundred sixty degrees.

If none were obtuse, all four would be exactly ninety. That only happens at the center point.

So every other point has one or two obtuse angles.

Call the area with one obtuse angle x, and the area with two obtuse angles y.

Together they fill the square, so x plus y equals four.

Now add up all four half circles. Each is pi over two, so the total is two pi.

That total counts the x region once, but the y region twice. So x plus two y equals two pi.

Subtract the first equation: y equals two pi minus four. Same as the four lenses!

When would you pick this one? When shapes overlap, adding them counts the overlap twice.

## Common traps

Choice A, pi minus two, over four, is our tempting answer.

It's what you'd get counting only two lenses. Each corner has its own lens, so all four count.

Choice B, pi over eight, is the chance that one chosen angle, like A P B, is obtuse.

Choice C, four minus pi, over two, is the chance of exactly ONE obtuse angle: x over four.

Choice E, pi over four, is what you'd get using the whole circle on A B, not just the half inside.

## Your turn: one but not the other

Your turn! Same square, same random point P.

What is the probability that angle A P B is obtuse, but angle B P C is NOT?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## The variant: the answer

Angle A P B is obtuse inside the half circle on A B. Its area is pi over two.

Take away the lens it shares with the half circle on B C. That lens is pi over two, minus one.

The pi over two parts cancel, and exactly one is left.

Divide by four. The probability is one over four. No pi at all!

## Recap

The big idea: angle A P B is obtuse exactly when P is inside the circle on diameter A B.

So turn angle questions into regions, then find the overlaps.

You have got this!
