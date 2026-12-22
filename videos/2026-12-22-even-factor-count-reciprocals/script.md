# Even vs Odd Prime Count: Which Sum Wins? | AMC 10 Series

## The question

Even count of prime factors, or odd count: whose reciprocals add up to more?

Guess now, before we start.

Take the positive integers whose only prime factors are two, three and five.

Keep the ones with an even number of prime factors, counted with repetition.

So one, four, six, ten, nine, fifteen, twenty-five and sixteen are all in.

What is the sum of the reciprocals of all these numbers?

Choice A, five over twelve. Choice B, five over three. Choice C, fifteen over eight.

Choice D, twenty-five over twelve. Choice E, fifteen over four.

Hi, I'm Vantee.

Counted with repetition means twelve is two times two times three: three factors, so it's out.

One has zero prime factors. Zero is even, so one is in.

Goal: one over one, plus one over four, plus one over six, and so on, forever.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split each prime

First, a tool. One plus one over two plus one over four, and so on forever, adds up to two.

It's a geometric series: the first term, divided by one minus the ratio.

Now split the powers of two into even powers and odd powers.

Even powers: one, plus one over four, plus one over sixteen, and so on. That's four over three.

Odd powers: one over two, plus one over eight, and so on. That's half as much: two over three.

Same for three: the even powers give nine over eight, the odd powers three over eight.

And for five: the even powers give twenty-five over twenty-four, the odd powers five over twenty-four.

Every number here is a power of two, times a power of three, times a power of five.

Its factor count is the three exponents added up.

That total is even when none of the exponents are odd, or exactly two of them are.

So there are four cases: all three even, or exactly two odd ones.

Multiplying three sums picks one term from each, in every possible way.

Each pick builds one number: one over four, times one, times one over twenty-five, is one over one hundred.

Prime factorizations are unique, so each number shows up exactly once.

All even: four over three, times nine over eight, times twenty-five over twenty-four, is twenty-five over sixteen.

Odd threes and fives: four over three, times three over eight, times five over twenty-four, is five over forty-eight.

Odd twos and fives: two over three, times nine over eight, times five over twenty-four, is five over thirty-two.

Odd twos and threes: two over three, times three over eight, times twenty-five over twenty-four, is twenty-five over ninety-six.

Over five hundred seventy-six, they are nine hundred, sixty, ninety and one hundred fifty.

That's twelve hundred over five hundred seventy-six, which simplifies to twenty-five over twelve.

The answer is D, twenty-five over twelve.

## Solution 2: the plus-minus trick

Now a faster way. Multiply the three full series: two, times three over two, times five over four.

That's fifteen over four: the even pile and the odd pile together.

Now make each ratio negative: minus one over two, minus one over three, minus one over five.

Each prime factor now brings a minus sign. An odd count ends negative, an even count positive.

The three sums become two over three, three over four and five over six.

Their product is five over twelve: the even pile MINUS the odd pile.

Even plus odd is fifteen over four. Even minus odd is five over twelve.

Add the two lines: the odd pile cancels, leaving two times the even pile.

Fifteen over four plus five over twelve is fifty over twelve. Half of that is twenty-five over twelve.

So the even pile wins the guess: twenty-five over twelve, against five over three for the odd pile.

When would you pick this one? Whenever a question keeps only the even terms, or only the odd ones.

## Common traps

Choice A, five over twelve, is the signed product alone: even minus odd. Don't stop there.

Choice B, five over three, is the odd pile. Right method, wrong pile.

Choice C, fifteen over eight, halves the full sum, as if both piles were equal.

They aren't. The even pile even starts with a whole one, from the number one.

Choice E, fifteen over four, adds every number and forgets the even rule.

## Your turn: a variant

Your turn. This time, use only the primes two and three.

What is the sum of the reciprocals of the numbers with an ODD number of prime factors?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Full sum: two, times three over two, is three.

Signed product: two over three, times three over four, is one over two.

This time subtract, so the even pile cancels: three minus one over two is five over two.

Half of that is five over four. Did you get it?

## Recap

To keep only the even counts, add the plain product to the signed product, then halve.

For the odd counts, subtract instead, then halve.

Keep exploring, and I'll see you next time!
