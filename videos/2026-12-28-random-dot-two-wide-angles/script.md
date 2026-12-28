# Two Wide Angles From a Random Dot | AMC 10-Style Level 4

## The question

One random dot, two angles wider than a square corner. Likely, or unlikely?

Hi, I'm Vantee.

Today's AMC 10-style puzzle: rectangle A B C D has side A B equal to four, and side B C equal to two.

A point P is chosen at random inside the rectangle.

What is the probability that angle A P B and angle C P D are both greater than ninety degrees?

Choice A: pi over three, minus root three over two. Choice B: pi over six, minus root three over eight.

Choice C: pi over four, minus root three over eight. Choice D: pi over three, minus root three over four.

Choice E: pi over three, minus root three over eight.

Obtuse means bigger than ninety degrees. So from P, the side A B must look wide open.

Side C D must look wide open too. The probability is the good area over the whole area.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: two circles

Welcome back! First, where is angle A P B exactly ninety degrees?

On the circle with A B as its diameter. That's the theorem of Thales.

Move P inside the circle, closer to A B, and the angle opens wider than ninety. Obtuse!

Move P outside the circle, farther away, and the angle closes below ninety.

So angle A P B is obtuse exactly when P is inside the circle on diameter A B.

The same goes for C D. So P must be inside BOTH circles: we want their overlap.

Each circle has radius two, half of four. The centers are the midpoints of A B and C D.

The centers are two apart, exactly one radius. So each circle passes through the other's center.

The overlap is a wide lens shape. It's as tall as the rectangle, and it fits inside.

Now let's find the area of the lens. Draw the chord where the two circles cross.

By symmetry, the chord sits halfway up, one above the lower center.

Join that center to one end of the chord. That's a radius, length two.

Pythagoras: two squared minus one squared is three. So half the chord is root three.

The two centers and one end of the chord are all two apart. An equilateral triangle!

So that angle is sixty degrees. The other side matches, so the full angle is one hundred twenty.

The lens is two equal pieces, one from each circle. Each piece is a circular segment.

A segment is a pizza slice minus its triangle.

The whole circle is four pi. A slice of one hundred twenty degrees is a third of that: four pi over three.

The triangle has base two root three and height one, so its area is root three.

One segment is four pi over three, minus root three. Two make eight pi over three, minus two root three.

The rectangle's area is four times two: eight. Divide each part by eight. The probability is…

Pi over three, minus root three over four. Choice D!

That's about sixty-one percent. More likely than not!

## Solution 2: slices minus a rhombus

Here's another view. Draw both slices, one from each center.

Together, the two slices fill the lens exactly. Nothing sticks out!

But they overlap in a rhombus. Its corners are the two centers and the two ends of the chord.

Slice plus slice counts that rhombus twice. So the lens is two slices minus one rhombus.

The rhombus is two equilateral triangles with side two. Each has area root three.

Eight pi over three, minus two root three. Divide by eight: same answer!

When would you pick this one?

When two shapes overlap: add them, then take away what they share.

## Common traps

Choice E, pi over three, minus root three over eight, takes away only one triangle. Each slice has its own.

Choice B, pi over six, minus root three over eight, counts one segment. That's only half the lens.

Choice A, pi over three, minus root three over two, is what you'd get without the one half in the triangle's area.

Choice C, pi over four, minus root three over eight, is what you'd get from a half circle minus one triangle.

But a slice here is only a third of its circle, and the lens needs two segments.

## Your turn: at least one

Your turn! Same rectangle, same random point P.

What is the probability that AT LEAST ONE of the angles, A P B or C P D, is obtuse?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## At least one: the answer

Now P can be inside either circle, or both. Each half circle just fits, with area two pi.

Add them: four pi. But that counts the lens twice, so take it away once.

Four pi minus eight pi over three is four pi over three.

The lens also had minus two root three. Taking that away means adding two root three.

Divide by eight. The probability is pi over six, plus root three over four!

## Recap

The big idea: in the rectangle, angle A P B is obtuse exactly inside the circle on diameter A B.

Two obtuse angles mean two circles. Find the overlap, then divide by the whole area.

Keep exploring!
