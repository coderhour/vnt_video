# How Many n Make n³ + 2025 Divisible by n² + 1? | AMC 10-Style Level 4

## The question

Guess first: is the biggest n that works under fifty, or over two thousand?

Here's the question. Take a positive whole number n.

For how many of them is n cubed plus two thousand twenty-five divisible by n squared plus one?

Choice A: zero. B: one. C: two. D: three. E: four.

Hi, I'm Vantee.

Divisible means n squared plus one goes in evenly, with no remainder.

We need EVERY n that works, then we count them. Missing even one breaks the answer.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: take out copies

Welcome back! Big idea: taking away copies of the divisor doesn't change the remainder.

Think of twenty-three divided by five. Take away four fives, and three is left.

So how many copies of n squared plus one fit inside n cubed?

n copies! n times n squared plus one is n cubed plus n.

Take that away from n cubed plus two thousand twenty-five.

What's left is two thousand twenty-five minus n.

So n squared plus one must divide two thousand twenty-five minus n.

First, a special case: the leftover could be zero.

Zero is a multiple of every number. So n equals two thousand twenty-five works!

Check: then the top is exactly n times n squared plus one.

Now say the leftover is not zero. A nonzero multiple of a number is at least as big as it.

If n were bigger than two thousand twenty-five, the leftover would be negative.

Its size, n minus two thousand twenty-five, is smaller than n squared plus one. So that fails.

So n is smaller, and n squared plus one is at most two thousand twenty-five minus n.

Fun fact: forty-five squared is exactly two thousand twenty-five. So forty-five is too big.

Forty-four still fits: one thousand nine hundred thirty-seven is below one thousand nine hundred eighty-one.

So n is at most forty-four. Only forty-four numbers to test!

Speed tip: if n ends in two, three, seven, or eight, n squared plus one ends in five or zero.

Then it's a multiple of five, but two thousand twenty-five minus n is not. Cross those out.

Divide for the rest. Only two give whole numbers.

n equals one: two thousand twenty-four over two is one thousand twelve.

n equals twenty: two thousand five over four hundred one is exactly five.

So n can be one, twenty, or two thousand twenty-five.

Count them: three values of n. Choice D!

## Solution 2: swap n² for minus one

Here's a faster way to find that leftover.

We divide by n squared plus one, so n squared plus one leaves remainder zero.

That means n squared leaves the same remainder as minus one.

n cubed is n times n squared, so it leaves the same remainder as n times minus one: minus n.

So n cubed plus two thousand twenty-five leaves the same remainder as two thousand twenty-five minus n.

Same leftover in two quick moves. Then finish with the same limit on n.

When would you pick this one? When the divisor is short and the power is high.

## Common traps

Choice A, zero, is what you'd get if you see a leftover and decide that nothing works.

Choice B, one, is what you'd get if you keep only the zero case and stop there.

Choice C, two, leaves out n equals two thousand twenty-five, the zero leftover.

Choice E, four, also counts n equals zero. One does divide two thousand twenty-five.

But zero is not positive, so it's not allowed here.

So remember: a zero leftover counts, but n itself must be positive.

## Your turn: a variant

Your turn! For how many positive n does n squared plus one divide n cubed plus thirty-eight?

Pause the video and try it!

*(Pause and try it: 5 s countdown)*

Take out n copies. Now n squared plus one must divide thirty-eight minus n.

Zero case: n equals thirty-eight works.

Otherwise n squared plus one is at most thirty-eight minus n, so n is at most five.

Test them. Two into thirty-seven, no. Five into thirty-six, no. Ten into thirty-five, no.

Seventeen into thirty-four, yes! Twenty-six into thirty-three, no.

So n is four or thirty-eight. That's two values of n.

## Recap

So, was your guess right? The biggest one was two thousand twenty-five!

Key idea: take out copies of the divisor to find the leftover.

A nonzero leftover is at least as big as the divisor. And a zero leftover always counts.

Now go try the variant again without me!
