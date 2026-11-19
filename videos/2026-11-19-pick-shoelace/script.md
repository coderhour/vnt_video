# AMC 10 Core Formula: Pick's Theorem and the Shoelace Formula

## The formula

Thirteen dots inside, five on the edge. So its area is fourteen and a half.

Hi, I'm Vantee.

Today, two formulas turn grid dots and corner points into area. No heights needed!

## What it says

First, Pick's theorem. It works for a shape whose corners all sit on grid points.

Count the dots strictly inside: that's I. Count the dots on the edge, corners included: that's B.

The area A equals I, plus B over two, minus one.

Here, I is thirteen and B is five. Thirteen, plus two and a half, minus one, is fourteen and a half.

The sides must be straight and must not cross, and the shape can't have holes.

Second, the shoelace formula. It only needs the coordinates of the corners.

Write the corners in a column, in order around the shape. Repeat the first one at the bottom.

Multiply down each diagonal, to the right, and add: zero, twelve, twenty-five, two. That's thirty-nine.

Now multiply up each diagonal, to the right: four, zero, six, zero. That's ten.

Subtract: thirty-nine minus ten is twenty-nine. Half of that is fourteen and a half. Same area!

Go around in order, either way. If the difference is negative, just drop the minus sign.

One more tool, for B. This side goes two across and four up. It hops between dots in equal steps.

The number of hops is the greatest common factor of two and four: two. So one dot sits in between.

Each hop ends on one edge dot. Add up the hops: one, one, one, and two. That's five, so B is five.

## Why it's true

Why does the shoelace formula work? Start with a triangle that has one corner at the origin, O.

The other corners are P at a, b and Q at c, d. Draw the box around it: a wide and d tall.

The triangle is the box, minus three right triangles in the corners.

The box is a times d. The bottom triangle is half of a b, and the left one is half of c d.

The top right one has legs a minus c and d minus b. Expanded: a d, minus a b, minus c d, plus b c.

Take away all three, and almost everything cancels. What's left is a d minus b c, over two.

That's one crisscross: a times d, minus c times b. A shoelace pair!

For a bigger shape, slice it into triangles from the origin. Each slice gives one pair. Add them up!

If the origin is outside, some slices count as negative and cancel the extra. It still works!

Now Pick. Take a five by three rectangle: eight dots inside, and sixteen on the edge.

Eight, plus half of sixteen, minus one, is fifteen. Five times three is fifteen! The same algebra works for any rectangle.

Next, glue two shapes along an edge. Edge dots are worth a half, so a seam dot counted a half on each side. Now it's one inside dot.

The two end dots lose a half each, but the two minus ones become one. So the counts still add up!

Cut a rectangle on its diagonal: two matching halves. Their counts add to its area. Each gets half!

Any grid triangle is a box with corner pieces cut off, and any grid shape is glued from triangles.

So the theorem isn't magic. It's just gluing and cutting rectangles.

## Example 1: the triangle

Example one. Find the area of the triangle with corners one, one; seven, three; and three, six.

Which formula? We know the corners, so shoelace. Stack them, and repeat one, one at the bottom.

Down: one times three, seven times six, three times one. Three plus forty-two plus three is forty-eight.

Going up: seven times one, three times three, one times six. Seven plus nine plus six is twenty-two.

Forty-eight minus twenty-two is twenty-six. Half of that: the area is thirteen!

Check with Pick: twelve dots inside, and four on the edge. Twelve, plus two, minus one, is thirteen!

## Example 2: dots inside

Example two is AMC 10-style. A triangle has corners zero, zero; nine, three; and three, eight.

How many grid points lie strictly inside it?

Choices: twenty-nine, thirty, thirty-one, thirty-two, or thirty-five.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Counting dots one by one is slow. Turn Pick around: I equals A, minus B over two, plus one.

Area first, by shoelace. Down: nine times eight is seventy-two. Up: three times three is nine. The rest are zero.

Seventy-two minus nine is sixty-three, so the area is sixty-three over two.

Edge dots: the side going nine across and three up hops three times. The other two hop once each. So B is five.

I is sixty-three over two, minus five over two, plus one. That's twenty-nine plus one: thirty!

Twenty-nine forgets the plus one. Thirty-one counts only the three corners as edge dots.

Thirty-two and thirty-five are bigger than the area. B over two, minus one, is always positive, so I is always less than A.

## Example 3: find n

Example three is a challenge. A triangle has corners zero, zero; n, one; and one, n.

Here n is a whole number bigger than one, and exactly one hundred ninety grid points lie strictly inside.

What is n? Choices: nineteen, twenty, twenty-one, twenty-eight, or thirty-eight.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Shoelace first. Down: n times n. Up: one times one. So the area is n squared minus one, all over two.

Edges next. Each short side hops once: the greatest common factor of n and one is one.

The long side goes n minus one to the left, and n minus one up. Their greatest common factor is n minus one: that many hops!

So B is one, plus one, plus n minus one. That makes n plus one.

Pick: I is n squared minus one, all over two, minus n plus one, all over two, plus one.

Tidy it up: n squared minus n, over two. That's n times n minus one, all over two.

Set it equal to one hundred ninety: n times n minus one is three hundred eighty. Twenty times nineteen! So n is twenty.

Nineteen is what you'd get from n times n plus one, all over two: the wrong neighbor!

Twenty-one gives two hundred ten dots. Twenty-eight and thirty-eight give three hundred seventy-eight and seven hundred three.

## Common traps

Now the traps. Trap one: corners out of order. This four-sided shape has area forty.

Swap the last two corners: the path crosses itself, and the shoelace gives nine. Go around in order!

Trap two: Pick needs the corners ON grid points. This square has area four, and four dots inside.

Its edges miss every dot. So Pick would say four, plus zero, minus one: three. Wrong!

## Summary

To sum up: Pick's theorem says the area is I, plus B over two, minus one. Corners on grid points!

The shoelace formula: down products minus up products, then take half. Corners in order!

We found an area of thirteen, thirty dots inside, and n equals twenty.

Got corners on a grid? Lace them up, or count the dots. Happy dot counting!
