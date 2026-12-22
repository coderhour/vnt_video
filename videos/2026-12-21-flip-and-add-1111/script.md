# 2817 + 7182 = 9999. How Many More? | AMC 10 Number Theory

## The question

Twenty-eight seventeen plus its flip: nine nine nine nine!

Nine times eleven eleven! Which others do this?

Hi, I'm Vantee.

A four-digit number N has a units digit that is not zero.

R is the four-digit number made by writing the digits of N in reverse order.

For how many such N is N plus R divisible by one thousand one hundred eleven?

Picture the digits of N as four tiles. R is the same tiles, read right to left.

Neither end can be zero: N needs four digits, and so does R.

So the two outer digits run from one to nine. The two inner digits run from zero to nine.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## The key rule

Add by place value. Each outer digit is worth one thousand in one number and one in the other: one thousand one.

Each inner digit is worth one hundred in one number and ten in the other: one hundred ten.

So N plus R is one thousand one times the outer sum, plus one hundred ten times the inner sum.

Check twenty-eight seventeen: both sums are nine. Nine thousand nine, plus nine hundred ninety, is nine nine nine nine.

Now a trick: one thousand one is eleven eleven minus one hundred ten.

Swap that in. N plus R becomes eleven eleven times the outer sum,

plus one hundred ten times the gap: inner sum minus outer sum.

The first part is always a multiple of one thousand one hundred eleven. So the leftover part must be one too.

Each sum is at most eighteen, so the leftover lies between minus one thousand nine hundred eighty and one thousand nine hundred eighty.

The only multiples of one thousand one hundred eleven in there are minus one thousand one hundred eleven, zero, and one thousand one hundred eleven.

But one hundred ten times a whole number ends in zero. One thousand one hundred eleven ends in one.

So the leftover is zero. The outer sum must EQUAL the inner sum!

And when they're equal, N plus R is exactly eleven eleven times that sum. It always works.

## Solution 1: A table of sums

Now we count. Pick a common sum, then count the outer pairs and inner pairs that make it.

Say the sum is five. Outer digits from one to nine: one and four, two and three, three and two, four and one.

Inner digits may use zero, so add zero and five, and five and zero. That's six pairs.

Any outer pair can go with any inner pair: four times six, twenty-four numbers.

For sums from two to nine, there's one outer pair fewer than the sum, and one inner pair more.

Three, eight, fifteen, and on up to eighty. Those add to two hundred seventy-six.

From sum ten up, a zero can't help, so outer and inner counts match.

Sum ten has nine pairs each, down to sum eighteen with just one: nine and nine.

So we add the squares, eighty-one down to one: two hundred eighty-five.

Two hundred seventy-six plus two hundred eighty-five is five hundred sixty-one. The answer is C!

## Solution 2: Count all, then remove

Here's a slicker count. First, let all four digits run from zero to nine.

Then both pairs count the same way: one, two, three, up to ten, then back down to one.

Square each count and add. One squared up to ten squared makes three hundred eighty-five.

Nine squared back down to one squared makes two hundred eighty-five. Total: six hundred seventy.

Now remove the bad ones. If the first digit is zero, the last digit must equal the inner sum.

That works when the inner digits add to nine or less: one plus two, up to ten. Fifty-five ways.

A zero last digit removes fifty-five more, the same way.

Zero at both ends forces zero in the middle too. That one number was removed twice, so add it back.

Six hundred seventy, minus fifty-five, minus fifty-five, plus one: five hundred sixty-one again!

Pick this one when you know the sum of squares. It skips the long table.

## Common traps

Choice E, six hundred seventy, lets both end digits be zero. It's our count before removing anything.

Choice D, six hundred fifteen, only removes a zero first digit. It lets the units digit be zero.

Choice A, four hundred eighty-nine, also bans zeros in the two middle spots.

But middle zeros are fine: one thousand three hundred two plus its reverse is three thousand three hundred thirty-three.

Choice B, five hundred twenty-five, is what you'd get if you banned zero in just one middle spot.

One more trap: stopping at sums up to nine. That gives two hundred seventy-six, not even a choice.

Sums past nine count too: four thousand seven hundred thirty-six plus six thousand three hundred seventy-four is eleven thousand one hundred ten, ten times eleven eleven.

## Your turn

Your turn. Same question, but now every digit of N must be odd.

How many such N make N plus R divisible by one thousand one hundred eleven?

Pause the video and try it with a table of sums!

*(Pause and try it: 5 s countdown)*

The rule doesn't change: the outer sum must equal the inner sum.

Two odd digits make an even sum, from two up to eighteen.

The pair counts go one, two, three, four, five, then back down to one.

No zeros here, so outer and inner counts match. Square and add: eighty-five!

## Recap

Split each place value into a multiple of the divisor, plus a leftover.

That left one simple rule, outer sum equals inner sum, and a table of sums did the rest.

Keep that pencil moving!
