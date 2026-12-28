# Twelve-Sided Polygon: Obtuse Triangle Odds | AMC 10-Style Level 4

## The question

Pick three corners of this shape at random. Is an obtuse triangle more likely than not?

Hi, I'm Vantee.

Here's an AMC 10-style question about a regular twelve-sided polygon.

Three of its twelve vertices are chosen at random.

What is the probability that they form an obtuse triangle?

Choice A: two over eleven. Choice B: three over eleven. Choice C: six over eleven.

Choice D: eight over eleven. Choice E: nine over eleven.

An obtuse triangle has one angle wider than ninety degrees. Exactly ninety doesn't count.

Every choice of three vertices is equally likely, so we want obtuse triangles over all triangles.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the obtuse ones

Welcome back! First, let's count all the triangles.

Twelve ways to pick a first point, eleven for the second, ten for the third.

That's one thousand three hundred twenty. But each triangle shows up in six orders.

One thousand three hundred twenty over six is two hundred twenty triangles.

The corners of a regular polygon sit on one circle, in equal steps. So let's draw that circle.

Key fact: each corner looks across an arc, the far stretch of circle between the other two corners.

The inscribed angle rule says that corner's angle is half the arc's center angle.

Twelve equal steps make three hundred sixty degrees. So each step is thirty degrees at the center.

Half of that is fifteen. Each step a corner looks across adds fifteen degrees to its angle.

Six steps is half the circle. Six times fifteen is ninety: a right angle, not obtuse.

So obtuse needs seven steps or more. Seven times fifteen is one hundred five degrees.

Walk around the circle: the three gaps between the corners add up to twelve steps.

If one gap is seven or more, the other two add to five or less.

So obtuse means exactly this: all three corners fit among six neighboring points.

Go clockwise past the big gap. Call the first corner you meet the start. It has twelve choices.

The other two come from the next five points: five times four over two, ten ways.

Twelve times ten is one hundred twenty obtuse triangles.

Only one gap can be seven or more, so each triangle has just one start. Nothing counts twice.

One hundred twenty obtuse, out of two hundred twenty. Divide both by twenty, and we get…

Six over eleven! Choice C.

## Solution 2: take away the rest

Let's check it from the other side: count the right and acute triangles, then subtract.

Right means one gap is exactly six steps, so one side is a diameter.

Six diameters, each with ten other points as a third corner: six times ten, sixty right triangles.

Acute means every gap is five or less, and the three gaps still add to twelve.

Only three patterns work: two, five, five, then three, four, five, then four, four, four.

In two, five, five, the short gap can start at any of twelve points. That's twelve triangles.

In three, four, five, the long gap has twelve starts, and the other two go in either order: twenty-four.

Four, four, four has twelve starts too, but that counts each triangle three times. So only four.

Twelve plus twenty-four plus four is forty acute triangles.

Two hundred twenty, minus sixty, minus forty, is one hundred twenty. Six over eleven, again!

When would you pick this one? Use it as a check, or when the question asks about acute triangles.

## Common traps

Two over eleven is forty over two hundred twenty. That's the chance of an acute triangle.

Three over eleven is sixty over two hundred twenty. That's the chance of a right triangle.

Eight over eleven is what you'd get if you took away the sixty right triangles, but forgot the acute ones.

Nine over eleven is what you'd get if you counted right triangles as obtuse too.

But a right triangle's biggest angle is exactly ninety degrees, so it isn't obtuse.

## Your turn: nine sides

Your turn! Now three vertices of a regular nine-sided polygon are chosen at random.

What is the probability that they form an obtuse triangle?

Post your answer in the comments, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Nine sides: the answer

All triangles: nine times eight times seven, over six. That's eighty-four.

Half the circle is now four and a half steps, so obtuse means one gap of five or more.

The other two gaps add to four or less, so all three corners fit among five neighboring points.

That's nine starts, then two of the next four points: four times three over two, six ways.

Nine times six is fifty-four obtuse triangles, out of eighty-four. Divide both by six, and we get…

Nine over fourteen!

## Recap

Remember: a triangle on a circle is obtuse when it fits inside less than half the circle.

Pick the start, then choose the other two from the points just ahead.

Now go try the variant again without me!
