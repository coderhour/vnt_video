# Polygon Corners Without Fractions

## The question

How many regular shapes have corners with no fraction of a degree?

Hi, I'm Vantee.

Here's the AMC 8-style question. A regular polygon has n sides, and n is at least three.

For how many values of n is each interior angle a whole number of degrees?

Twenty, twenty-one, twenty-two, twenty-three, or twenty-four?

Regular means all sides are equal and all angles are equal. Interior angles are inside.

A square works: each angle is ninety degrees. We want to count every n that works.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: walk around it

Welcome back! Imagine walking all the way around the polygon. At every corner, you turn.

One full lap turns you three hundred sixty degrees. That's shared equally by n corners.

So each turn is three hundred sixty divided by n.

At each corner, the turn and the interior angle make a straight line: one hundred eighty degrees.

So the interior angle is whole exactly when the turn is whole.

That means n must divide three hundred sixty with nothing left over. Seven doesn't, so seven sides gets messy.

Let's list the divisors in pairs. One and three hundred sixty. Two and one hundred eighty.

Three and one hundred twenty. Four and ninety. Five and seventy-two. Six and sixty.

Eight and forty-five. Nine and forty. Ten and thirty-six.

Twelve and thirty. Fifteen and twenty-four. Eighteen and twenty.

The numbers we skipped, like seven and nineteen, don't divide it. From twenty on, the pairs repeat.

So twelve pairs make twenty-four divisors.

But a polygon needs at least three sides, so one and two are out. That leaves…

Twenty-two polygons!

## Solution 2: count with primes

Here's a faster way to count the divisors. Break three hundred sixty into primes.

It's two times two times two, times three times three, times five.

A divisor can use zero, one, two or three twos. That's four choices.

It can use zero, one or two threes: three choices. And zero fives or one five: two choices.

Four times three times two is twenty-four divisors. Take out one and two: twenty-two again.

When would you pick this one? When the number is big, and it's easy to miss a pair.

## Common traps

Twenty-four counts every divisor. But no polygon has just one side or two sides.

Twenty-three throws out the one, but keeps the two. Two straight sides can't close up a shape.

Twenty-one is what you'd get if you also threw out three hundred sixty, because it sounds like too many sides.

But it counts! Each turn is one degree, so each interior angle is one hundred seventy-nine degrees.

Twenty is what you'd get if you missed one pair in the list, like fifteen and twenty-four.

## Your turn: even angles

Your turn! Now each interior angle of a regular polygon must be an even number of degrees.

How many different numbers of sides are possible?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Even angles: the answer

One hundred eighty is even. So the interior angle is even exactly when the turn is even.

Three hundred sixty is one hundred eighty twos. All n corners get the same whole number of twos.

So n divides one hundred eighty. That's two times two, times three times three, times five.

Three choices for the twos, three for the threes, and two for the five. That's eighteen divisors.

One and two are too small to be polygons, so we're left with…

Sixteen numbers of sides!

## Recap

The big idea: walk around any regular polygon, and n equal turns share three hundred sixty degrees.

So a whole angle means n divides three hundred sixty. Count the divisors, then drop one and two.

Next time you see a stop sign, work out its corner. See you soon!
