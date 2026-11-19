# Palindromes and 11: No Digit Fits 16?61 | AMC 8 Number Theory

## The question

One, six, blank, six, one. Eleven never divides it!

Here's the AMC 8-style question. A palindrome reads the same forward and backward.

How many five-digit palindromes are divisible by eleven?

Choice A is seventy-four, B is eighty-one, C is eighty-two, D is eighty-six, and E is ninety.

Hi, I'm Vantee.

A five-digit palindrome looks like a, b, c, b, a. For example, one, two, three, two, one.

The first digit can't be zero, or the number isn't five digits long.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the eleven rule

Welcome back! Here's the test for eleven: add and subtract the digits in turn.

If you land on zero, eleven, negative eleven, or any multiple of eleven, then eleven divides the number.

Try one, two, two, two, one. One minus two, plus two, minus two, plus one is zero.

Now use it on a, b, c, b, a. That's a minus b, plus c, minus b, plus a.

Gather the letters: two a, minus two b, plus c. Let's call that the score.

Two a minus two b is two times the difference, a minus b. So the score is twice the difference, plus c.

Let's make a table. The difference runs from one minus nine, negative eight, up to nine minus zero, nine.

When the difference is zero, the score is just c. So c is zero.

Difference one: the score is two plus c. To reach eleven, c is nine.

Each step adds two to twice the difference, so c drops by two. Seven, five, three, one.

Difference six: twelve plus c. Eleven is too small, and twenty-two needs c to be ten. No digit works!

Differences seven, eight and nine reach twenty-two with c equal to eight, six and four.

Going down, minus one to minus four reach zero with c equal to two, four, six and eight.

Difference minus five: minus ten plus c. Zero needs c to be ten, and minus eleven is too low. Stuck again!

Minus six, minus seven and minus eight reach minus eleven with c equal to one, three and five.

## Solution 1: count the pairs

Now count. Digit a runs from one to nine, and digit b from zero to nine. Nine times ten is ninety pairs.

The difference is six for six zero, seven one, eight two and nine three. Four stuck pairs.

It's minus five for one six, two seven, three eight and four nine. There's our one, six!

Four plus four is eight. Every other pair gets one middle digit, so ninety minus eight is eighty-two! Choice C.

## Solution 2: hunt for the ten

Here's a faster way. Fix a and b, and raise c by one. The score goes up by one too.

Ten digits give ten scores in a row. Multiples of eleven are eleven apart, so at most one c works.

Pretend c could be ten. That makes eleven scores in a row, so exactly one is a multiple of eleven.

A pair is stuck only when that one needs c to be ten. That score is twice the difference, plus ten.

The difference runs from minus eight to nine, so that score runs from minus six to twenty-eight.

It's always even, so it can't be eleven. Only zero or twenty-two work: a difference of negative five, or six.

Same eight stuck pairs, with no big table! Pick this way when only the few failing cases matter.

## Common traps

Choice E, ninety, is what you'd get if you counted every pair and skipped the middle-digit check.

Choice D, eighty-six, is what you'd get if you only tried a bigger than b, and missed the negative differences. Ninety minus four.

Choice B, eighty-one, is what you'd get if b couldn't be zero: nine times nine pairs, with no check.

Choice A, seventy-four, is what you'd get with that slip AND the check. Six zero drops out, leaving seven stuck pairs.

Eighty-one minus seven is seventy-four. But b CAN be zero, like one, zero, nine, zero, one.

Here's the habit: a middle digit only goes up to nine. Always check that the digit you need exists.

## Your turn: even palindromes

Your turn! How many five-digit palindromes are EVEN, and divisible by eleven?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

The last digit is even, and it matches the first. So digit a is two, four, six or eight.

Four choices for a, times ten for b. That's forty pairs.

The score is the same, so the same differences are stuck. Six gives six zero and eight two.

Minus five gives two seven and four nine. Forty minus four is thirty-six!

## Recap

The big idea: the eleven rule gives every palindrome a score. Then count the pairs where some middle digit fits.

Next time you spot a palindrome, give it the eleven test. Happy palindrome hunting!
