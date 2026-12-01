# 6x+10y+15z=1000: How Many Solutions? | AMC 10 Number Theory

## The question

Does this equation have more than five hundred positive solutions, or fewer?

Guess now!

How many ordered triples x, y, z of positive whole numbers solve six x plus ten y plus fifteen z equals one thousand?

Hi, I'm Vantee.

Positive means x, y and z are each at least one. No zeros allowed.

One example: x equals five, y equals one, z equals sixty-four.

Check it: thirty plus ten plus nine hundred sixty is one thousand.

Our goal: count every triple that works.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: A pattern for each letter

Trying every value would take ages. Let's find a pattern for each letter first.

Six x, ten y and one thousand are all even. So fifteen z must be even too.

Fifteen is odd, so z must be even: two, four, six, and so on.

Next, ten y, fifteen z and one thousand are all multiples of five.

So six x is a multiple of five. Six isn't, so x must be: five, ten, fifteen, and so on.

Last, threes. Six x and fifteen z are multiples of three.

One thousand is nine hundred ninety-nine plus one. It leaves remainder one when divided by three.

So ten y must leave remainder one too.

Ten y is nine y plus y. So y leaves remainder one.

That means y is one, four, seven, and so on.

Now watch what happens to each term.

x is five times a, so six x is thirty a.

z is two times c, so fifteen z is thirty c.

y is three b plus one, so ten y is thirty b plus ten.

Together: thirty a plus thirty b plus thirty c plus ten equals one thousand.

Take away ten, then divide by thirty: a plus b plus c equals thirty-three.

Careful with the limits. Since x and z are positive, a and c are at least one.

But b can be zero, because y equals one is allowed.

Let's make a list by a. Pick a and c, and b fills the gap.

If a is one, c can be one up to thirty-two. That's thirty-two choices.

If a is two, c goes up to thirty-one. That's thirty-one choices.

Each row has one fewer, down to a equals thirty-two, with just one choice.

Pair the ends: thirty-two plus one is thirty-three. There are sixteen such pairs.

Sixteen times thirty-three is five hundred twenty-eight.

Remember your guess? It's more than five hundred. The answer is C!

## Solution 2: Blocks and dividers

Here's a faster count. Picture thirty-three blocks for a, b and c to share.

b may get zero blocks. So lend b one extra block to start.

Now there are thirty-four blocks, and every letter gets at least one.

Line them up. There are thirty-three gaps between neighbors.

Drop two dividers into two different gaps. That splits the row into three parts.

Thirty-three choices for one divider, thirty-two for the other.

Swapping the two dividers gives the same split, so divide by two.

That's five hundred twenty-eight again!

Pick this way when whole numbers share a fixed total.

## Common traps

Choice B, four hundred ninety-six, is what you'd get if b had to be at least one.

That throws away all thirty-two triples with y equal to one.

Choice D, five hundred sixty-one, is what you'd get if x or z could be zero.

Choice E, five hundred ninety-five, lets both be zero. But zero isn't positive!

Choice A, four hundred sixty-five, is one plus two, up to thirty.

That's what you'd get if the list started at thirty instead of thirty-two.

## Your turn: a variant

Your turn! Same left side, but now it equals five hundred.

Comment your answer, then pause and give it a go!

*(Pause and try it: 5 s countdown)*

z is still even, and x is still a multiple of five.

Five hundred divided by three has remainder two. So y is two, five, eight, and so on.

So ten y is thirty b plus twenty. Five hundred minus twenty is four hundred eighty.

Divide by thirty: a plus b plus c equals sixteen.

The list is fifteen plus fourteen, down to one. That's one hundred twenty!

## Recap

Test each letter with twos, threes and fives to find its pattern.

Then turn the equation into blocks to share, and count the ways.

You have got this!
