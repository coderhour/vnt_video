# When Does 2ⁿ + n End in 0? | AMC 8-Style Level 5

## The question

Kendra wears number sixty-six. Two to the sixty-sixth, plus sixty-six, ends in zero!

Hi, I'm Vantee.

Today's AMC 8-style question takes a power of two and adds its own exponent, n.

For how many whole numbers n from one to one hundred is two to the n, plus n, a multiple of ten?

Five, ten, twenty, twenty-five, or fifty?

A multiple of ten is a whole number that ends in zero.

And when you add two whole numbers, the last digit of the sum depends only on their last digits.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: match the last digits

Welcome back! Let's list the last digit of each power of two.

Two, four, eight, sixteen ends in six, and thirty-two ends in two again.

To get the next last digit, double the last one and keep its last digit. It loops: two, four, eight, six.

Two to the n is always even. An even number plus n can end in zero only if n is even too.

An even n leaves remainder two or zero when divided by four. That picks its spot in the loop.

Remainder two, like two, six or ten, lands on the second spot: two to the n ends in four.

Remainder zero, like four, eight or twelve, lands on the fourth spot: two to the n ends in six.

Case one: two to the n ends in four. Then n must end in six, because four plus six makes ten.

Which numbers n ending in six leave remainder two? Six does, since six is four plus two.

Sixteen doesn't: it's a multiple of four. Twenty-six works, thirty-six doesn't, and so on.

That gives six, twenty-six, forty-six, sixty-six and eighty-six. There's Kendra's sixty-six!

Case two: two to the n ends in six. Then n must end in four, and be a multiple of four.

Four, twenty-four, forty-four, sixty-four, eighty-four. Fourteen leaves remainder two, so it's out.

Five from each case. Put both lists together, and the count is…

Ten!

## Solution 2: one block of twenty

Here's a second way. The last digit of two to the n repeats every four steps.

The last digit of n repeats every ten steps. Twenty is the first number that four and ten both divide.

So the whole pattern repeats every twenty. Let's test n from one to twenty, odd ones skipped.

Four: sixteen plus four is twenty. A hit!

Six: sixty-four plus six is seventy. Another hit!

Two, eight, ten, twelve, fourteen, sixteen, eighteen and twenty all miss. Their sums end in six, four, four, eight, eight, two, two, six.

Two hits per block, and one to one hundred is five blocks of twenty. Two times five gives the same count.

When would you pick this one? When two patterns repeat at different speeds: test a shared cycle.

## Common traps

Choice E, fifty, counts every even n. Even is needed, but it's not enough.

Take n equals two: four plus two is six. Even, but no zero at the end.

Choice C, twenty, is the count from one to two hundred. Read the range again: it stops at one hundred.

Choice A, five, is what you'd get if you found only one of the two cases.

Choice D, twenty-five, is what you'd get if you counted every multiple of four, where two to the n ends in six.

But n must also end in four. Only five multiples of four up to one hundred do.

## Your turn: seven to the n

Your turn! For how many whole numbers n from one to sixty is seven to the n, plus n, a multiple of ten?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Seven to the n: the answer

Powers of seven end in seven, nine, three, one, and then the loop starts again.

Seven to the n is always odd, so n must be odd. Then n divided by four leaves one or three.

Remainder one: seven to the n ends in seven, so n ends in three. That's thirteen, thirty-three, fifty-three.

Remainder three: it ends in three, so n ends in seven. That's seven, twenty-seven, forty-seven.

Count both lists. The number of values is…

Six!

## Recap

The big idea: find where every pattern repeats at once, then count the cycles in the range.

For a multiple of ten, the last digits are all you need.

Keep chasing those last digits!
