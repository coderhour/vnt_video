# 1, 3, 9, 27, 81, 243… Then? | AMC 10 Polynomial Problem

## The question

The tempting answer is seven hundred twenty-nine. It's wrong.

Six perfect matches don't promise a seventh match.

A polynomial P of x has degree at most five.

P of k equals three to the k, for k equals zero, one, two, three, four and five.

What is P of six?

Choice A: six hundred sixty-four. Choice B: six hundred sixty-five.

Choice C: six hundred ninety-seven. Choice D: seven hundred twenty-eight. Choice E: seven hundred twenty-nine.

Hi, I'm Vantee.

So P hits one, three, nine, twenty-seven, eighty-one and two hundred forty-three.

But three to the x is not a polynomial. At six, P may split away from it.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: a difference table

Let's use a tool built for polynomials: a difference table.

Write the six values in a row. Under each pair, write the next value minus the one before.

Each new row lowers the degree by one.

So for degree at most five, row five of the differences is a constant.

Row one: two, six, eighteen, fifty-four, one hundred sixty-two.

Row two: four, twelve, thirty-six, one hundred eight.

Notice that each row is the row above it, times two.

Row three: eight, twenty-four, seventy-two. Row four: sixteen and forty-eight.

Row five: just thirty-two. That's our constant.

Put another thirty-two in row five, then build back up by adding.

Forty-eight plus thirty-two is eighty. Seventy-two plus eighty is one hundred fifty-two.

One hundred eight plus one hundred fifty-two is two hundred sixty.

One hundred sixty-two plus two hundred sixty is four hundred twenty-two.

Two hundred forty-three plus four hundred twenty-two is six hundred sixty-five.

So P of six is six hundred sixty-five. The answer is B!

Why not seven hundred twenty-nine? Look at the real three to the k.

The real row five keeps growing. The next entry would be ninety-six, not thirty-two.

That gap of sixty-four climbs straight up the table.

So three to the sixth sits exactly sixty-four above P of six.

## Solution 2: three is one plus two

Here's a faster way. Write three as one plus two.

Three to the k is one plus two, multiplied k times.

Expand it: from each bracket, take the one or the two.

Take the two from j brackets. That's k choose j ways, each worth two to the j.

For k equals six, Pascal's row is one, six, fifteen, twenty, fifteen, six, one.

So the terms are one, twelve, sixty, one hundred sixty, two hundred forty, one hundred ninety-two and sixty-four.

They add up to seven hundred twenty-nine. The last term is two to the sixth.

Now the key fact: k choose j is a polynomial in k, of degree j.

For example, k choose two is k times k minus one, all divided by two.

Keep only the terms up to j equals five. That's a polynomial of degree five.

For k up to five, the dropped j equals six term is zero. You can't choose six from fewer than six!

So it matches three to the k at all six points.

Only one polynomial of degree at most five fits six points, so it must be P.

At six, the one missing term is sixty-four. Seven hundred twenty-nine minus sixty-four is six hundred sixty-five.

Same answer! Pick this way when the base splits as one plus something.

## Common traps

Choice E, seven hundred twenty-nine, is what you'd get by trusting the pattern. At six, P and three to the k split.

Choice D, seven hundred twenty-eight, is what you'd get if the missing term were one, not sixty-four.

Choice C, six hundred ninety-seven, is what you'd get by subtracting two to the fifth, thirty-two.

Choice A, six hundred sixty-four, is what you'd get if you also drop the first term, the one.

## Your turn

Your turn! Now Q of x has degree at most three.

Q of k equals four to the k, for k equals zero, one, two and three. Find Q of four.

Pause the video and try it. What does four split into?

*(Pause and try it: 5 s countdown)*

Four is one plus three, so the missing term is three to the fourth: eighty-one.

Four to the fourth is two hundred fifty-six. So Q of four is one hundred seventy-five.

Check with a table: rows of three, twelve, forty-eight, then nine, thirty-six, then twenty-seven.

Build back up: sixty-three, one hundred eleven, one hundred seventy-five. It matches!

## Recap

When a polynomial matches a power, split the base as one plus something.

Matched at zero up to five, P keeps every term but the top one at six. Subtract it!

You've got this. See you at the next one!
