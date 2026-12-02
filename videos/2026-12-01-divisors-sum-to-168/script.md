# Sum of Divisors = 168: Find Every n | AMC 10-Style Level 5

## The question

Guess first: how many numbers have divisors that add up to exactly one hundred sixty-eight?

More than five, or fewer? Guess now!

Hi, I'm Vantee.

Today's AMC 10-style puzzle: sigma of n is the sum of all the positive divisors of n.

How many positive integers n have sigma of n equal to one hundred sixty-eight?

Choice A: six. Choice B: seven. Choice C: eight. Choice D: nine. Choice E: ten.

For example, the divisors of six are one, two, three and six. They add up to twelve.

So sigma of six is twelve. We want every n with sigma of n equal to one hundred sixty-eight.

Since n is one of its own divisors, n is below one hundred sixty-eight. Trying them all is slow!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: building blocks

Let's start with one example. Sixty is four times three times five.

Make one bracket per prime power: one plus two plus four, one plus three, one plus five.

Multiply the brackets out, and you get every divisor of sixty exactly once.

So the divisor sum is seven times four times six. That's one hundred sixty-eight! Sixty works.

So each bracket is a building block: one plus p, or one plus p plus p squared, and so on.

Our blocks must multiply to one hundred sixty-eight, so each block divides it.

One hundred sixty-eight is two cubed times three times seven. Let's test its divisors.

Three is one plus two. Four, six and eight are one plus three, five and seven.

Twelve, fourteen and twenty-four are one plus eleven, thirteen and twenty-three. Primes again!

Forty-two, eighty-four and one hundred sixty-eight are one plus forty-one, eighty-three and one hundred sixty-seven. All prime!

Longer blocks? One plus two plus four is seven, and it divides! Thirteen, fifteen, thirty-one, forty and the rest don't.

Twenty-one, twenty-eight and fifty-six fail: twenty, twenty-seven and fifty-five aren't prime.

And two is one plus one, but one is not a prime.

Last rule: one prime, one block. Three and seven both belong to the prime two.

One block: one hundred sixty-eight itself. So n is one hundred sixty-seven.

Two blocks: twelve times fourteen. That's n equals eleven times thirteen, one hundred forty-three.

Four times forty-two gives three times forty-one, one hundred twenty-three.

Seven times twenty-four gives two squared times twenty-three, ninety-two.

Three blocks: three times four times fourteen gives two times three times thirteen, seventy-eight.

Four times six times seven gives three times five times two squared. That's sixty, our old friend!

Three times seven times eight is out: three and seven both use the prime two.

Four blocks? The smallest choice, three times four times six times eight, is already five hundred seventy-six.

So six numbers in all. The answer is A, six!

## Solution 2: sort by shape

Second way: sort the numbers by their shape, and check each shape.

A prime p has divisor sum p plus one. One hundred sixty-seven is prime, so that's one.

For p times q, we need two factors of one hundred sixty-eight, each one more than a prime.

Of the six factor pairs, only four and forty-two, and twelve and fourteen, work.

With a square, one plus p plus p squared must divide one hundred sixty-eight. Only seven does, from two squared.

Then twenty-four is left: one plus twenty-three, or four times six. That gives ninety-two and sixty.

Three times eight is out. That three uses the prime two a second time.

Three different primes: only three, four and fourteen works. That gives seventy-eight.

Same six numbers! When would you pick this way? To double-check that no shape is missed.

## Common traps

Choice B, seven, is what you'd get if you allowed three times seven times eight.

But three and seven are both blocks of the prime two. One prime, one block!

Choice C, eight, is what you'd get if you also counted six times twenty-eight, and eight times twenty-one.

Twenty-eight looks like one plus twenty-seven. Twenty-one looks like one plus four plus sixteen.

But twenty-seven and four aren't prime, so neither one is a block.

Choice D, nine, also lets in three times fifty-six. But fifty-six is one plus fifty-five, not a prime.

Choice E, ten, also counts two times eighty-four, as if two were a block.

But two would need the prime one. And the divisor sum of one is just one.

## Your turn: forty-two

Your turn! How many positive integers n have sigma of n equal to forty-two?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Forty-two: the answer

The blocks that divide forty-two are three, six, seven, fourteen and forty-two. Twenty-one is the trap again.

Forty-two alone gives forty-one. Three times fourteen gives two times thirteen, twenty-six.

Six times seven gives five times two squared, twenty.

So the answer is three numbers: twenty, twenty-six and forty-one!

## Recap

To undo a divisor sum, find the blocks, one plus p plus p squared and so on, that divide the target.

Then multiply blocks to make the target, using each prime only once.

You have got this!
