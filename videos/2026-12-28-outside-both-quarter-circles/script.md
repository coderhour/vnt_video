# Random Point P: Do Both Sides Work? | AMC 10 Probability

## The question

One random point, and two sides that both have to work.

Is that likely, or rare? Guess now.

Square A B C D has side length one.

A point P is chosen at random inside the square.

What is the probability that side B C contains a point equally far from A and P,

and side C D contains a point equally far from B and P?

Hi, I'm Vantee.

Look at side B C. We need a spot on it whose distance to A equals its distance to P.

Side C D has the same job, but with B and P. And both sides must work.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Test the corners

Points equally far from A and P make one straight line, the perpendicular bisector of A P.

So the line cuts the square into two parts: points nearer A, and points nearer P.

Here's the key test. A side gets crossed exactly when its two ends land on different sides.

One end is nearer A, and the other end is nearer P.

Start with corner C. Its distance to A is root two, the long diagonal.

No two points in the square are farther apart than that. So C P is less than root two.

That means C is never nearer A than P. C always belongs with P.

Now side B C. It's crossed exactly when B is on A's side.

B is nearer A when B P is more than B A, which is one.

So P must be outside the circle of radius one around B.

Next, side C D, with the points B and P. Same test, new corners.

Corner D is root two away from B, so D always belongs with P.

C is nearer B when C P is more than one. So P must also be outside the circle around C.

So P has to stay outside BOTH circles. That's this thin piece along side A D.

Each quarter circle has area pi over four. But they overlap, so let's find that overlap.

The arcs cross at a point E. E B and E C are both one, and so is B C.

So triangle E B C is equilateral, and each of its angles is sixty degrees.

The slice at B, from C to E, is one sixth of a circle: pi over six. The slice at C matches it.

Together they cover the overlap, but they count the triangle twice.

The triangle has base one and height root three over two. Its area is root three over four.

So the overlap is pi over three, minus root three over four.

Now put it together. Two quarter circles make pi over two.

Take away the overlap once. The circles cover pi over six, plus root three over four.

The whole square has area one. We want the part that's left.

The answer is A, one minus pi over six, minus root three over four.

That's about four percent. Pretty rare!

## Solution 2: Three pieces, no overlap

Here's a way with no overlap at all. Cut the covered part into three pieces.

The middle piece is triangle E B C. Its area is root three over four.

The corner at B is ninety degrees, and the triangle uses sixty. That leaves thirty.

Thirty degrees is one twelfth of a circle: pi over twelve. The slice at C matches it.

Two slices make pi over six. Add the triangle, take it all from one: same answer.

Pick this way when you spot an equilateral triangle hiding between two circles.

## Common traps

Now the traps. Choice B, one minus pi over four, uses only side B C and forgets side C D.

Choice C is what you'd get by taking away the full lens. Half of it is outside the square.

Choice D is what you'd get by adding the triangle to the two slices, not taking it away.

Choice E is the part the circles cover. There, at least one side fails.

## Your turn: a variant

Your turn. Same square, same random point P, but each test moves to a new side.

What is the probability that side A B contains a point equally far from A and P,

and side B C contains a point equally far from B and P?

Comment your answer, then pause and give it a go!

*(Pause and try it: 5 s countdown)*

On side A B, corner A is nearer A. So B must be nearer P. That puts P inside B's circle.

On side B C, corner B is nearer B. So C must be nearer P. That puts P inside C's circle.

Inside BOTH circles? That's the overlap we already found.

So the answer is pi over three, minus root three over four.

## Recap

Here's the big idea. Test a side by its two ends. They must be nearer to different points.

Check the corners, draw the circles, and the probability is just an area.

You have got this!
