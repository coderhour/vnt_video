# Bisector of AP: Hit BC or CD? | AMC 10 Probability

## The question

This line can cut B C or C D, but NEVER both.

So how often does it cut one of them?

Square A B C D has side length one.

A point P is chosen at random inside the square.

What is the probability that the perpendicular bisector of A P crosses side B C or side C D?

Hi, I'm Vantee.

The perpendicular bisector goes through the middle of A P, at a right angle to it.

As P moves, the line swings. We want the share of spots where it hits B C or C D.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Nearer A or nearer P?

Every point on this line is as far from A as it is from P.

So the line cuts the square into two parts: points nearer A, and points nearer P.

Here's the key test. A side gets crossed exactly when its two ends land on different sides.

One end is nearer A, and the other end is nearer P.

Start with corner C. Its distance to A is root two, the long diagonal.

No two points in the square are farther apart than that. So C P is less than root two.

That means C is never nearer A than P. C always belongs with P.

Now side B C. It's crossed exactly when B is on A's side.

B is nearer A when B P is more than B A, which is one.

So P must be outside the circle of radius one around B.

Same story for side C D. It's crossed when D P is more than one.

When does the line cross neither side? When P is within one of B, AND within one of D.

That's this lens, where the two quarter circles overlap.

The diagonal A C cuts the lens into two equal slices.

One slice is B's quarter circle, pi over four, minus triangle A B C, one over two.

Two slices make pi over two, minus one.

That's the area where the line misses both sides. The whole square has area one.

So the probability we want is one minus that, which is two minus pi over two.

That's about forty-three percent.

The answer is B, two minus pi over two.

## Solution 2: Add two corners

Now a faster way. Same test, but look at each side on its own.

Side C D is crossed when P is outside D's quarter circle.

That's this corner piece: one minus pi over four.

Side B C is crossed when P is outside B's quarter circle: another one minus pi over four.

Can we just add them? Only if the two pieces never overlap.

Here's why they can't. The line always passes through the midpoint of A P.

That midpoint stays in this small square near A, below the diagonal B D.

A line that cuts both B C and C D only clips corner C. It stays on C's side of B D.

So it can never cut both sides. That's the surprise from the start!

Add the two corners: two minus pi over two. Same answer.

Pick this way when the pieces can't overlap. Then you just add.

## Common traps

Now the traps. Choice A says one minus pi over four.

That counts only side C D, and forgets side B C.

Choice C is pi over two, minus one. That's the lens itself. It misses BOTH sides, the exact opposite.

Choice D is three over two, minus pi over four.

That's what you'd get if you took away only one slice of the lens, not two.

Choice E is pi over four. That's where P is inside D's quarter circle, so the line misses C D.

## Your turn: a variant

Your turn. Same square, same random point P.

What's the probability that the bisector of A P crosses side A B or side C D?

Comment your answer, then pause and give it a go!

*(Pause and try it: 5 s countdown)*

Use the test. A is always nearer A, so A B is crossed when B is nearer P.

That means P is inside B's quarter circle.

And C D is crossed when P is outside D's quarter circle, like before.

The line misses both when P is inside D's circle but outside B's.

That is the quarter circle around D, minus the lens.

Pi over four, take away the lens, pi over two minus one. That gives one minus pi over four.

So the answer is one minus that, which is pi over four.

## Recap

Here's the big idea. The bisector of A P crosses a side exactly when its two ends split up.

One end is nearer A, and the other end is nearer P.

Test the corners, shade the regions, and the probability is just an area.

Happy solving!
