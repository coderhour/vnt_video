# AMC 10 Core Formula: The AM-GM Inequality

## The formula

Twenty meters of fence. A six by four pen, or a five by five?

Does the shape even matter?

Hi, I'm Vantee.

Today's formula cracks lots of "largest possible" and "smallest possible" problems on the AMC 10.

## What it says

Take two numbers, a and b, that aren't negative.

Their average, a plus b over two, is the arithmetic mean. A M for short.

The square root of a times b is the geometric mean. G M for short.

The A M G M inequality says: the arithmetic mean is always at least the geometric mean.

And the two are equal only when a equals b.

Check with four and nine: the average is six and a half, and the geometric mean is the root of thirty-six, six.

Back to the fence. Twenty meters around, so the two sides add up to ten. Their average is five.

So the root of the area is at most five. The area is at most twenty-five.

Only the five by five square gets there. Six by four is just twenty-four.

## Why it's true

Why is it true? Take a rectangle, a wide and b tall.

Make four copies, and lay them around in a pinwheel. They make a big square.

The big square's side is a plus b. So its area is a plus b, squared.

In the middle is a hole. Its side is a minus b: the long side, minus the short one.

So the big square is four rectangles plus the hole: a plus b, squared, is four a b plus the hole.

The hole's area can't be negative. So a plus b, squared, is at least four a b.

Both sides are positive, so take square roots. a plus b is at least two root a b.

Divide by two, and there it is: the A M is at least the G M!

When are they equal? Slide a and b together. The hole shrinks, and at a equals b, it's gone.

So the formula isn't magic. It's four rectangles and a hole.

Here's how you'll use it. A fixed product? The sum is smallest when the two numbers are equal.

A fixed sum? The product is largest when they're equal. Then check that the equal case can happen.

## Example 1: the tangent line

Example one is AMC 10-style.

A line touches the circle x squared plus y squared equals one, at one point in the first quadrant.

It meets the x-axis at A and the y-axis at B. What's the smallest possible length of A B?

Choices: one, root two, two, two root two, or four.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Call the touching point T. The radius O T is one, and it's perpendicular to the line.

So O T is the height of right triangle A O B, and it splits the longest side, A B, into A T and T B.

Both small triangles have a right angle at T, and share an angle with the big one: similar!

So A T over one equals one over T B. Cross-multiply: A T times T B is one. A fixed product!

A M G M: A T plus T B is at least two times root one. So A B is at least two.

Equal when A T and T B are both one. Then T sits at forty-five degrees, and A B is exactly two!

One is just the radius. Root two is O A in that best case, and two root two is O A plus O B.

And four is what you'd get from the diameter, two, taken as the height.

## Example 2: forced to be equal

Example two is a challenge. How many ordered triples of real numbers x, y, z make this true?

x squared plus one, times y squared plus nine, times z squared plus four, equals forty-eight x y z.

Choices: one, four, six, eight, or twelve.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Use A M G M on x squared and one. x squared plus one is at least two times the absolute value of x.

Same for the others: y squared plus nine is at least six times the absolute value of y, and z squared plus four is at least four times the absolute value of z.

Nothing here is negative, so multiply them. The left side is at least forty-eight times the absolute value of x y z.

And the absolute value of x y z is at least x y z itself. So the left side is at least the right side!

But the equation says they're EQUAL. So every step must be an equal case.

A M G M is equal only when the two parts match. So x squared is one, y squared is nine, and z squared is four.

So x is plus or minus one, y is plus or minus three, and z is plus or minus two.

The last step needs x y z to be positive. So the number of minus signs must be even.

No minus signs: one triple. Two minus signs: pick which two, three ways. That's four triples!

One counts only the all-positive triple. Eight allows every sign, even when x y z is negative.

Six and twelve can't happen: only the signs can change. That's eight choices, and exactly half work.

## Common traps

First trap: negative numbers.

The sum x plus one over x is at least two, but only for positive x. At x equals negative one, it's negative two!

Second trap: t plus four over t reaches four only at t equals two. If t must be at least three, it never does!

## Summary

To sum up: for numbers that aren't negative, the arithmetic mean is at least the geometric mean.

They're equal only when the numbers are equal. Picture the pinwheel: four rectangles around a hole.

We found the five by five pen, a tangent line of length two, and four triples.

Smallest sum or largest product? Make the numbers equal, and you'll find it. See you next time!
