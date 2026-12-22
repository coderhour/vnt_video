# Think It's 85? Count the Real Dots | AMC 10 Absolute Value

## The question

Three, three passes this test, but two, minus two fails, though it's closer to the middle. Strange!

How many ordered pairs of integers x, y make this true?

The absolute value of x minus two y, plus the absolute value of two x minus y, is at most six.

Is it twenty-five, twenty-nine, thirty-three, thirty-seven, or eighty-five?

Hi, I'm Vantee.

So x and y are integers: positive, negative, or zero.

Each pair is a dot on the grid. Like the pair one, zero: it scores one plus two, which is three.

We count the dots that score six or less.

At most six means a score of exactly six counts too.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: New letters

Let's give the two insides new names.

Call x minus two y the letter u, and two x minus y the letter v.

Now the test is short: the absolute value of u plus the absolute value of v is at most six.

On a u, v grid, that's a diamond with its corners six steps from the middle.

Count it row by row: one, three, five, up to thirteen in the middle, then back down.

All together that's eighty-five dots.

But careful. Does every dot on the u and v grid come from integers x and y?

Undo the swap: x is two v minus u, over three. And y is v minus two u, over three.

Take u equals one and v equals zero. Then x is minus one third. That dot is a fake!

Add them: u plus v equals three x minus three y.

That's three times x minus y, so a real dot always has u plus v a multiple of three.

And if u plus v is a multiple of three, both tops are too. So x and y come out as integers.

Each real dot matches exactly one pair x, y. So we just count the real dots.

They sit on the lines u plus v equals minus six, minus three, zero, three, and six.

The line u plus v equals zero holds seven dots. The lines three and minus three hold six each.

The lines six and minus six run along the diamond's edges: seven dots each.

Seven plus six plus seven plus six plus seven is thirty-three.

So the answer is thirty-three, choice C!

## Solution 2: The bigger-one rule

Here's a faster way, using one handy fact about absolute values.

Take two numbers, A and B. If they have the same sign, their sizes add up to the absolute value of A plus B.

Like five and one: five plus one is six, and A plus B is six too. A minus B is only four.

If the signs differ, it's the absolute value of A minus B. Five and minus one: A minus B is six. And A plus B is only four.

Either way, the sum is the bigger of the absolute value of A plus B and the absolute value of A minus B.

Here A is x minus two y and B is two x minus y. So A plus B is three x minus three y.

And A minus B is minus x minus y.

The bigger one is at most six exactly when both are at most six.

Three times the absolute value of x minus y, at most six, means x minus y is between minus two and two.

And x plus y must be between minus six and six.

On the grid, that's a slanted rectangle: five diagonals, cut off at both ends.

On the middle diagonal, x equals y, so x runs from minus three to three: seven dots.

Next to it, x is one more than y: from minus two, minus three up to three, two. Six dots.

So the diagonals hold seven, six, seven, six, seven: thirty-three again!

And the hook? Three, three has x minus y equal to zero. Two, minus two has four: off the strip.

When would you pick this one? When two absolute values add up, it turns them into two simple strips.

## Common traps

Now the traps. Choice E, eighty-five, counts every diamond dot, fakes like u equals one, v equals zero included.

Choice D, thirty-seven, is what you'd get if every diagonal ran out to x plus y equals seven.

That gives seven, eight, seven, eight, seven. But the pair with x four and y three scores two plus five, which is seven. Too big.

Choice B, twenty-nine, is what you'd get if you drop the four corner dots, like the pair with x four and y two.

The diagonals now hold five, six, seven, six, five: twenty-nine.

But the pair with x four and y two scores zero plus six. A score of six is allowed: at MOST six includes six.

Choice A, twenty-five, is what you'd get from the plain diamond: absolute x plus absolute y at most three.

But three, three passes our test, and it sits outside that diamond.

## Your turn: a variant

Your turn! The absolute value of x minus three y, plus the absolute value of three x minus y, is at most eight.

How many integer pairs x, y work?

Pause the video and try it with either method!

*(Pause and try it: 5 s countdown)*

A plus B is four x minus four y. A minus B is minus two x minus two y.

So x minus y is between minus two and two, and x plus y is between minus four and four.

The diagonals hold five, four, five, four, five. That's twenty-three!

## Recap

New letters can turn a slanted shape into a simple one.

Just check which new dots come from real integer points.

See you at the next one!
