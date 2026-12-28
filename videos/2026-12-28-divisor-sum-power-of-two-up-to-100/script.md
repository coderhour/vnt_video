# Can Divisors Add Up to a Power of 2? | AMC 10 Number Theory

## The question

Four, eight or sixteen players fit a knockout perfectly.

Which divisor sums are a perfect fit?

Take a positive integer n up to one hundred, and add up all its positive divisors.

For how many n is that sum a power of two greater than one?

Choice A, two. Choice B, three. Choice C, four.

Choice D, five. Choice E, six.

Hi, I'm Vantee.

Start at one and keep doubling: one, two, four, eight, sixteen. Those are the powers of two.

Six has divisors one, two, three and six. They add up to twelve, so six is out.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: One prime at a time

Adding up divisors for every number is slow. Let's find a shortcut with twenty-one.

Twenty-one is three times seven. Its divisors are one, three, seven and twenty-one.

Put them in a grid. The top row is one plus three. The bottom row is seven times that.

So the sum is one plus three, times one plus seven. Four times eight is thirty-two!

Every number works this way: one bracket for each prime, all multiplied.

Now the key idea. A power of two is built from twos and nothing else.

So every bracket must be a power of two as well. One bad bracket spoils the whole number.

Let's test the prime two. With a single two, the bracket is one plus two, which is three.

More twos only add even numbers, so that bracket is always odd.

But every power of two above one is even. So no even n works!

What about n equals one? Its sum is one, but we need more than one. So it's out too.

What about a repeated odd prime? Nine gives one plus three plus nine. That's thirteen.

Twenty-five, forty-nine and eighty-one give odd sums too. An odd count of odd numbers adds up to odd.

Twenty-seven gives forty, and that's not a power of two. So no prime can repeat.

So each prime is used only once, and its bracket is one plus the prime.

We need primes that are one less than a power of two. Let's list the candidates.

Three, seven, fifteen, thirty-one, sixty-three. The next candidate is over one hundred.

Fifteen and sixty-three aren't prime. That leaves three, seven and thirty-one.

Each of those works alone. Now multiply different ones together.

Three times seven is twenty-one. Three times thirty-one is ninety-three. Both fit!

Seven times thirty-one is two hundred seventeen. Too big, and all three together is even bigger.

Three primes plus two products makes five numbers. The answer is D!

## Solution 2: Start from the sum

Here's a second way. Start from the sum, and work backwards.

We still know that n is odd, with no repeated prime. Three times five times seven is already too big.

So n has at most two primes. That means at most two brackets.

The smallest prime we can use is three. So each bracket is at most four thirds of its prime.

Two brackets give at most sixteen ninths of n. That's less than double, so the sum is under two hundred.

The smallest bracket is four. That leaves six targets, from four up to one hundred twenty-eight.

Take one away from a bracket to get its prime. Four gives three, and eight gives seven.

Sixteen would need fifteen, or three used twice. Neither is allowed.

Thirty-two gives thirty-one. It's also four times eight, and that gives twenty-one.

Sixty-four would need sixty-three, or fifteen, or seven used twice. Nothing works.

One hundred twenty-eight alone needs a prime over one hundred. Eight times sixteen needs fifteen again.

But four times thirty-two gives three times thirty-one. That's ninety-three.

Five numbers again! Use this way to check that no product is missing.

## Common traps

Choice A, two, is what you'd get if you counted only the products, twenty-one and ninety-three.

Choice B, three, counts only the primes three, seven and thirty-one. It misses the products.

Choice C, four, is what you'd get if you missed ninety-three. Always try every pair.

Choice E, six, is what you'd get if you counted n equals one. But its sum isn't greater than one.

## Your turn

Your turn! How many positive integers have divisors that add up to exactly one thousand twenty-four?

Pause the video, and list the brackets you can use first.

*(Pause and try it: 5 s countdown)*

Repeated primes still fail. Squares give odd sums, and these cubes and fifth power fail too.

One less than a bracket must be prime. That leaves four, eight, thirty-two and one hundred twenty-eight.

Our target is ten twos multiplied. These brackets hold two, three, five and seven twos.

Two plus three plus five makes ten, and so does three plus seven. No other mix works.

So n is three times seven times thirty-one, or seven times one hundred twenty-seven. Two numbers!

## Recap

If a product is a power of two, every whole-number piece is one too. So test one prime at a time.

Great work today! See you at the next one!
