# Divisors That Sum to a Power of 2? | AMC 10 Number Theory

## The question

Four, eight or sixteen players fit a knockout perfectly.

Which divisor sums are a perfect fit?

Sigma of n means the sum of all the positive divisors of n.

For example, sigma of six is one plus two plus three plus six. That's twelve.

For how many whole numbers n from two to one hundred is sigma of n a power of two?

Choice A, three. Choice B, four. Choice C, five.

Choice D, six. Choice E, eight.

Hi, I'm Vantee.

Start at one and keep doubling: one, two, four, eight, sixteen. Those are the powers of two.

Six gives twelve, and twelve is not on that list. So six is out.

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

Three primes plus two products makes five numbers. The answer is C!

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

Choice A, three, counts only the primes three, seven and thirty-one. It misses the products.

Choice B, four, is what you'd get if you missed ninety-three. Always try every pair.

Choice D, six, is what you'd get if you counted n equals one. Its sum is one, but n starts at two.

Choice E, eight, is what you'd get if you also counted one, fifteen and sixty-three.

But fifteen gives twenty-four, and sixty-three gives one hundred four. Neither is a power of two.

## Your turn

Your turn! For how many whole numbers n from one hundred to four hundred is sigma of n a power of two?

Pause the video, and look for a new prime first.

*(Pause and try it: 5 s countdown)*

Repeated primes still fail. Squares give odd sums, and these cubes and fifth power fail too.

The next candidate is one hundred twenty-seven. It's prime, so it works alone!

Two hundred fifty-five is five times fifty-one, so it's not prime. The candidate after that is too big.

Seven times thirty-one is two hundred seventeen. Three times one hundred twenty-seven is three hundred eighty-one.

Every other product is out of range. So the answer is three numbers!

## Recap

If a product is a power of two, every whole-number piece is one too. So test one prime at a time.

Great work today! See you at the next one!
