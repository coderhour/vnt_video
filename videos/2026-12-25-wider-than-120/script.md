# Random Point in a Triangle: Why Pi?

## The question

There isn't a single curve in this triangle.

But pick a random point inside, and the answer has pi in it!

Here's the AMC 10-style question. Equilateral triangle A B C has side length two.

A point P is chosen at random inside the triangle.

What is the probability that angle A P B is greater than one hundred twenty degrees?

Hi, I'm Vantee.

Angle A P B is how wide side A B looks from P. High up, it's narrow. Low down in the middle, it's wide.

Let's color every point where it's wide enough. What fraction of the triangle is colored?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Find the border

Welcome back! First, the border. Where is the angle exactly one hundred twenty degrees?

Check the center of the triangle, point M. Three matching angles around it make a full turn.

Three hundred sixty divided by three is one hundred twenty. So M is on the border!

Pi is a hint that a circle is hiding here. Let's test a circle through A, M, and B.

Where is its center? Flip the triangle over side A B. Point M lands on a new point, K.

Triangle M A B is one third of the area. So M is one third of the way up the height.

So K to M is two thirds, one below and one above. M to C is two thirds as well.

M is that far from all three corners, and the flip keeps lengths. So K A and K B match too.

K is equally far from A, M, and B. That's the center of our circle!

Now take ANY point P on this arc. Is its angle one hundred twenty degrees too?

K A, K P, and K B are all radii. So both triangles are isosceles, with two equal angles each.

Two triangles have three hundred sixty degrees in total. K uses one hundred twenty: M's angle, flipped.

That leaves two hundred forty. P gets one angle from each equal pair, so P gets half.

Half is one hundred twenty. So the whole arc is on the border!

Below the arc, the angle is bigger. To see why, stretch A P until it hits the arc at Q.

The angle at P is an outside angle of triangle P Q B. So it's bigger than the angle at Q.

Above the arc, P and Q trade places, so the angle is smaller. We want the cap under the arc!

Does the cap fit? At A, thirty plus sixty makes a right angle, so side A C just touches the circle.

The cap is a slice of the circle, minus triangle K A B.

The big triangle's height is root three. The radius is two thirds of that. Its square is four over three.

The slice is one third of the circle. That's four pi over nine.

The big triangle's area is root three. Triangle K A B is a third of it, just like M A B.

So the cap is four pi over nine, minus root three over three.

Now divide by the big triangle, root three. The second part becomes one third, or nine over twenty-seven.

The first part is four pi over nine root three. Multiply top and bottom by root three.

That makes four pi root three, over twenty-seven.

Together: four pi root three, minus nine, all over twenty-seven. That's choice D!

It's about forty-seven percent. Almost half, just like the picture!

## Solution 2: Use the whole circle

Here's a faster way to get the cap. Look at the flipped triangle. K is its center.

So the circle passes through all three corners. That makes three matching caps, and one is ours!

The circle is four pi over three. Take away the triangle, root three, and three caps are left.

Divide by three: four pi over nine, minus root three over three. The same area!

Pick this way when matching caps fit evenly around the circle.

## Common traps

Choice A is what you'd get with a slice of sixty degrees. The angle at K is twice that.

Choice B is half the answer. You'd get it if you forgot the one half in the big triangle's area.

Choice C is what you'd get if you divided the leftover by four. There are only three caps.

Choice E is the part above the arc, where the angle is too small. It's one minus our answer.

## Your turn: a variant

Your turn! This triangle has a right angle at C, and both legs are two.

P is a random point inside. How likely is angle A P B to be greater than one hundred thirty-five degrees?

Pause the video, and start by flipping the triangle!

*(Pause and try it: 5 s countdown)*

Flip it over A B to get a square. C lands on K. Draw the arc around K with radius two.

The angle at K is ninety. Three hundred sixty minus ninety is two hundred seventy.

Half of that is one hundred thirty-five. So this arc is the border!

The quarter circle is pi. Triangle K A B is two. So the cap is pi minus two.

Divide by the triangle's area, two. The probability is pi over two, minus one. Great job!

Did you get pi over four? That's the quarter circle divided by the whole square.

## Recap

When a point must see a segment at a fixed angle, look for an arc through the segment's ends.

Find the center of the arc. Then the cap is the slice minus the triangle.

Happy solving!
