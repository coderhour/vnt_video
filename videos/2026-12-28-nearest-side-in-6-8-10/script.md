# How Often Is the Hypotenuse Nearest? | AMC 10 Probability

## The question

A raindrop lands at random in a triangle-shaped garden with three fences.

What's the chance it lands nearest the longest fence?

Here's the AMC 10-style version. A right triangle has legs six and eight.

A point P is chosen at random inside it.

What is the probability that P is closer to the hypotenuse than to either leg?

Choice A: one over three. Choice B: five over twelve. Choice C: one over two.

Choice D: seven over twelve. Choice E: two over three.

Hi, I'm Vantee.

Every spot in the triangle is equally likely, so we compare areas.

The whole triangle has area six times eight over two, which is twenty-four.

We want the part where the hypotenuse is closer than BOTH legs, over twenty-four.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Fold the corners

Let's name the corners A, B and C, with the right angle at C.

Thirty-six plus sixty-four is one hundred, so the hypotenuse, A B, is ten.

Let's start with just two sides, A B and A C, meeting at corner A.

Fold so side A C lands on side A B. The crease is the angle bisector of A.

Every point on that crease is the same distance from both sides.

Step off the crease toward A B, and now A B is the closer side.

Do the same at corner B. Its crease splits side A B from side C B.

Closer to A B than both other sides means: on the A B side of both creases.

That's triangle A B I, where I is the point where the two creases cross.

I is the same distance from all three sides. It's the incenter, center of the circle inside.

The circle touches A B, so the distance from I to A B is its radius, r. That's the height.

To find r, look at corner C. The circle and the two legs make a little square, r by r.

Two tangent segments from the same point are always equal.

From A, both tangent segments are six minus r. From B, both are eight minus r.

Together they make the hypotenuse: six minus r, plus eight minus r, equals ten.

So fourteen minus two r equals ten, and r equals two.

Triangle A B I has base ten and height two, so its area is ten.

Probability: ten over twenty-four, which is five over twelve.

The answer is B, five over twelve!

## Solution 2: Three slices

Here's a faster way. Draw the crease from all three corners. They all meet at I.

They cut the triangle into three slices, one for each side.

Each slice has its tip at I and one side of the triangle as its base.

Every slice has the same height, r, because I is r from every side.

Same height means the areas compare like the bases: ten, eight and six.

Side A B gets ten parts out of ten plus eight plus six, which is twenty-four.

Ten over twenty-four is five over twelve again, and we never needed r!

This twenty-four is the perimeter. It matches the area only because r happens to be two.

Pick this way when a point must be nearest one side: it's that side over the perimeter.

## Common traps

Choice D, seven over twelve, is the rest of the triangle: the part NOT nearest A B.

Choice A, one over three, is the slice nearest side C B: eight parts out of twenty-four.

You'd also get one over three from lines joining each corner to the opposite side's middle.

They cut three equal slices, but their meeting point isn't equally far from the sides.

You'd get choice E, two over three, if you also counted the slice nearest side C A.

Choice C, one over two, guesses the longest side wins half. Five over twelve is a bit less.

## Your turn: a variant

Your turn! A right triangle has legs eight and fifteen, and hypotenuse seventeen.

What's the chance a random point is closest to the leg of length eight?

Comment your answer, then pause and give it a go!

*(Pause and try it: 5 s countdown)*

Use the slices. The perimeter is eight plus fifteen plus seventeen, which is forty.

The side of length eight gets eight over forty, which is one over five.

Check with r: eight minus r, plus fifteen minus r, equals seventeen. So r is three.

That slice is eight times three over two, which is twelve.

The whole triangle is eight times fifteen over two, which is sixty.

Twelve over sixty is one over five again!

## Recap

Nearest a side? Split the triangle at the incenter, where the angle bisectors meet.

Every slice has height r, so the chance is that side over the perimeter.

Happy solving!
