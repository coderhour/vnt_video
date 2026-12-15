# x² − x Divisible by n: Why Exactly 4?

## The question

For n equals thirty, eight values of x work. For thirty-two, only two! Bigger number, fewer answers. Why?

For how many whole numbers n, from two to one hundred,

are there exactly four whole numbers x, from zero to n minus one,

with x squared minus x divisible by n?

Is it thirty, thirty-two, thirty-four, fifty-six, or sixty-four?

Hi, I'm Vantee.

Let's call x good when x squared minus x is a multiple of n.

We want every n that has exactly four good x values.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Spot the pattern

Let's make a list for small n, and look for a pattern.

First, x squared minus x is x times x minus one: two neighbors multiplied.

Zero and one are always good, because the product is zero.

Try n equals six. Three works, since three times two is six.

Four works too: four times three is twelve. So six has four good x values.

For n equals eight, only zero and one work.

For n equals twelve: zero, one, four, and nine. Four again!

Six and twelve each use two different primes. Eight uses only the prime two.

## Why it doubles

Here's the key fact: neighbors never share a factor bigger than one.

A shared factor would also divide their difference, and that's just one.

Split twelve into prime blocks: four and three.

Two can't divide both neighbors, so one of them takes the whole block of four.

The same goes for the three. Each block picks a side: x or x minus one.

Two blocks, two sides each: two times two makes four choices.

Four into x, three into x minus one, gives x equals four.

Three into x, four into x minus one, gives x equals nine.

Both into x gives zero. Both into x minus one gives one.

Why exactly one x each time? Sort zero to eleven by remainders, in this grid.

Two numbers in one cell would differ by a multiple of twelve. Impossible here!

So every new prime doubles the count. Thirty has three primes: eight good x values.

Thirty-two uses only the prime two, so it gets just two.

So exactly four good x values means exactly two different primes.

## Solution 1: List the pairs

Now count every n up to one hundred with exactly two different primes.

Start with prime two. Two and three give nine numbers, from six up to ninety-six.

Two and five give six numbers, two and seven give four, two and eleven give three.

Thirteen up to twenty-three give two each, and six bigger primes one each: thirty-six in all.

Smallest prime three: three and five give three numbers, then ten more. Thirteen in all.

Smallest prime five gives five numbers, and seven gives two: seventy-seven and ninety-one.

Thirty-six plus thirteen plus five plus two is fifty-six. The answer is D!

## Solution 2: Count the leftovers

Here's a faster check: count the numbers that DON'T fit, then subtract.

From two to one hundred, there are ninety-nine numbers.

One prime only: twenty-five primes and ten powers, like sixty-four. That's thirty-five.

Three primes start at thirty, with eight up to one hundred. Four primes need two hundred ten.

Ninety-nine minus thirty-five minus eight is fifty-six. It matches!

Pick this way when the leftover groups are small and easy to list.

## Common traps

Choice A, thirty, is what you'd get counting two different primes, each used only once.

But twelve counts too: two squared times three still has two different primes.

Choice B, thirty-two, is what you'd get counting numbers with exactly four divisors.

That sneaks in eight and twenty-seven, which have one prime and only two good x values.

Choice C, thirty-four, is what you'd get counting two prime factors with repeats, like nine.

Nine is three times three: one different prime, so just two good x values.

Choice E, sixty-four, is what you'd get counting at least two different primes.

That adds the eight three-prime numbers, like thirty, which have eight good x values.

## Your turn: a variant

Your turn! Same question, but n only goes from two to fifty.

Comment your answer, then pause and give it a go!

*(Pause and try it: 5 s countdown)*

That's forty-nine numbers. One prime only: fifteen primes and eight powers, twenty-three.

Three primes: just thirty and forty-two. Forty-nine minus twenty-three minus two is twenty-four.

## Recap

Neighbors share no factor, so each prime block picks a side.

Every new prime doubles the count: two, four, eight.

Keep that pencil moving!
