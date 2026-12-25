# What Comes After 3-4-5?

## The question

In the three, four, five triangle, the two legs are neighbors.

Are there dozens more like it, or just a few? Guess now!

Here's the full puzzle. The legs of a right triangle are consecutive positive integers.

Its hypotenuse is also an integer, less than one thousand.

How many such triangles are there?

Hi, I'm Vantee.

Consecutive means one apart, like three and four. We need every such triangle, with none missed.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Overlapping squares

Testing hundreds of legs would take all day. Let's draw a big square on the hypotenuse instead.

Put a square on the short leg in one corner, and a square on the long leg in the opposite corner.

By the Pythagorean theorem, the two leg squares together have exactly the big square's area.

But they overlap in the middle, and they leave two corners empty.

The area counted twice must balance the area missed. So the overlap equals the two empty corners.

Each empty corner is a rectangle. Call its short side p.

The legs differ by one, so its long side is p plus one.

The overlap has side k. Then k squared equals two of those rectangles.

Let's test three, four, five. The rectangles are one by two, and the overlap is two by two.

Four equals two plus two. It works!

Now, k squared is two times something, so k is even. Write k as two times m.

Divide both sides by two. Now p times p plus one equals two times m squared.

Here's the key: neighbor numbers never share a prime factor.

In m squared, each prime appears an even number of times. All its copies go to the same neighbor.

So one neighbor is a perfect square. The other gets the extra two: it's double a perfect square.

Look at eight and nine. Eight is double four, and nine is three squared.

So let's hunt! Which doubled squares sit right next to a perfect square?

How far do we go? The hypotenuse is p, plus k, plus p plus one.

And k is bigger than p. So the hypotenuse is over three p, and p is at most three hundred thirty-three.

Double thirteen squared is three hundred thirty-eight. That's already too big.

That leaves twelve doubled squares to check. Two sits next to one, and eight sits next to nine.

Eighteen and thirty-two both miss. Fifty sits next to forty-nine.

The next six all miss. Then two hundred eighty-eight sits next to two hundred eighty-nine!

Four hits! Now turn each one into a triangle. The short leg is p plus k.

One and two give k equals two. That's our three, four, five.

Eight and nine give k equals twelve. That's twenty, twenty-one, twenty-nine.

Forty-nine and fifty give one hundred nineteen, one hundred twenty, one hundred sixty-nine.

The last hit gives six hundred ninety-six, six hundred ninety-seven, nine hundred eighty-five.

All four stay under one thousand. The answer is four, choice C.

## Solution 2: Climb the ladder

The four hits hide a pattern. Write each one as x squared, next to two y squared.

To get the next y, add x and y. Seven plus five is twelve.

To get the next x, add y twice. Seven plus five plus five is seventeen.

Why? Multiply it out: the new gap is the old gap with its sign flipped. One apart stays one apart.

Step backward, and the numbers shrink but stay positive. So every hit walks down to one and one.

So the ladder skips nothing. After seventeen and twelve come forty-one and twenty-nine.

Its hypotenuse is five thousand seven hundred forty-one, far too big. Four triangles again!

Pick the ladder method when the limit is huge, because each step up takes just two quick sums.

## Common traps

Choice B: three. You'd get that by stopping early, before nine hundred eighty-five.

Choice A: two. You'd get that by finding only the two smallest triangles.

Choice D: five. You'd get that by counting zero, one, one. It fits the equation, but it's flat!

Choice E: six. You'd get that by counting the flat one AND the one past the limit.

## Your turn

Your turn! Add one plus two plus three, and keep going, all the way up to p.

For how many positive integers p, less than two thousand, is that sum a perfect square?

Pause here and look for the neighbors!

*(Pause and try it: 5 s countdown)*

The sum is half of p times p plus one. So p times p plus one is double a square.

It's our neighbor puzzle again! So p can be one, eight, forty-nine or two hundred eighty-eight.

Next up the ladder is one thousand six hundred eighty-one, beside one thousand six hundred eighty-two.

The step after that is past nine thousand. So the answer is five.

## Recap

When each solution leads to the next, start at the smallest, climb past the limit, then count.

And always ask: could one be hiding off the ladder?

Keep exploring, and I'll see you next time!
