# Divisors Add Up to 72: How Many n? | AMC 10-Style Level 5

## The question

The divisors of twenty-eight add up to fifty-six.

Which numbers land exactly on seventy-two?

Hi, I'm Vantee.

For how many positive integers n do the positive divisors of n add up to seventy-two?

Choice A: three. Choice B: four. Choice C: five. Choice D: six. Choice E: seven.

For example, the divisors of six are one, two, three and six. They add up to twelve.

So six has divisor sum twelve. We want every n with divisor sum seventy-two.

Both one and n divide n, so n is below seventy-two. But testing them all is slow!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: building blocks

Let's start with one example. Twelve is four times three.

Make one bracket per prime power: one plus two plus four, and one plus three.

Multiply the brackets out, and you get every divisor of twelve exactly once.

So the divisor sum is seven times four. That's twenty-eight!

So each bracket is a building block: one plus p, or one plus p plus p squared, and so on.

Our blocks must multiply to seventy-two, so each block divides it. Let's test its divisors.

Three is one plus two. Four, six and eight are one plus three, five and seven.

Twelve, eighteen and twenty-four are one plus eleven, seventeen and twenty-three. Primes again!

Seventy-two is one plus seventy-one, and seventy-one is prime too.

Nine and thirty-six fail: eight and thirty-five aren't prime.

And two is one plus one, but one is not a prime.

Longer blocks? One plus two plus four is seven. Then come thirteen, fifteen, thirty-one and a few more.

None of them divide seventy-two. So every prime in n is used just once.

Last rule: one prime, one block. So we can't use the same block twice.

One block: seventy-two itself. So n is seventy-one.

Two blocks: three times twenty-four. That's n equals two times twenty-three, forty-six.

Four times eighteen gives three times seventeen, fifty-one.

Six times twelve gives five times eleven, fifty-five.

Eight times nine is out, because nine is not a block.

Three blocks: three times four times six gives two times three times five, thirty.

Three times three times eight is out: it uses the block three twice.

Four blocks? The smallest choice, three times four times six times eight, is already five hundred seventy-six.

So five numbers in all. The answer is C, five!

## Solution 2: sort by shape

Second way: sort the numbers by their shape, and check each shape.

A prime p has divisor sum p plus one. Seventy-one is prime, so that's one.

For p times q, we need two factors of seventy-two, each one more than a prime.

Skip one and two. Of the other four pairs, only eight and nine fails: nine minus one is eight, not a prime.

The other three pairs give forty-six, fifty-one and fifty-five.

Three different primes: only three, four and six works. That gives thirty.

And a repeated prime needs a longer block. We saw that none of those fit.

Same five numbers! When would you pick this way? To double-check that no shape is missed.

## Common traps

Choice A, three, is what you'd get if you found only forty-six, fifty-one and fifty-five.

Those all use two blocks. One block and three blocks count too!

Choice B, four, is what you'd get if you left out seventy-one.

But a prime has two divisors, one and itself. One plus seventy-one is seventy-two!

Choice D, six, is what you'd get if you allowed eight times nine.

Nine looks like one plus eight, but eight is not a prime.

Choice E, seven, also lets in three times three times eight, so n is two times two times seven.

But that's twenty-eight, and its divisors add up to fifty-six, not seventy-two!

## Your turn: sixty

Your turn! For how many positive integers n do the positive divisors of n add up to sixty?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Sixty: the answer

The blocks that divide sixty are three, four, six, twelve, fifteen, twenty, thirty and sixty.

Fifteen is a longer one: one plus two plus four plus eight.

Sixty alone gives fifty-nine. Three times twenty gives two times nineteen, thirty-eight.

Four times fifteen gives three times eight, twenty-four. No other blocks make sixty.

So the answer is three numbers: twenty-four, thirty-eight and fifty-nine!

## Recap

To undo a divisor sum, find the blocks, one plus p plus p squared and so on, that divide the target.

Then multiply blocks to make the target, using each prime only once.

Happy solving!
