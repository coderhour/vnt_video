# n² Has 45 Divisors: How Many n Up to 400? | AMC 10-Style Level 5

## The question

Which n up to four hundred give n squared forty-five divisors?

More than twenty-five, or fewer? Guess now!

Hi, I'm Vantee.

Today's AMC 10-style puzzle: take a positive integer n, up to four hundred.

For how many of them does n squared have exactly forty-five positive divisors?

Choice A, twenty-four. Choice B, twenty-seven. Choice C, thirty.

Choice D, thirty-three. Or choice E, thirty-six.

We count the divisors of n squared, not of n. And n can be anything from one to four hundred.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## The divisor rule

Welcome back! First, a divisor tool. Take seventy-two: two cubed times three squared.

A divisor picks a power of two, from zero to three, and a power of three, from zero to two.

That's four times three: twelve divisors. Add one to each exponent, then multiply.

Now square it. Seventy-two squared is two to the sixth times three to the fourth.

Squaring doubles every exponent. So every exponent of n squared is even.

Then each factor, the exponent plus one, is an even number plus one. Always odd!

Check: seven times five gives thirty-five divisors for seventy-two squared.

## Solution 1: shapes from 45

So we write forty-five as a product of odd numbers, each bigger than one.

Forty-five alone. Fifteen times three. Nine times five. And five times three times three.

Each factor is two times an exponent of n, plus one. To undo it, subtract one, then halve.

Forty-five gives exponent twenty-two: n is p to the twenty-second, for a prime p.

Fifteen times three gives p to the seventh times q, with p and q different primes.

Nine times five gives p to the fourth times q squared.

Five times three times three gives p squared times q times r: three different primes.

Now count each shape up to four hundred. Two to the twenty-second is over four million: none.

Two to the seventh is one hundred twenty-eight. Times three is three hundred eighty-four. Times five is too big.

And three to the seventh is way too big. So that shape gives one number.

Next, p to the fourth times q squared. Sixteen times nine is one hundred forty-four, and sixteen times twenty-five is four hundred.

Eighty-one times four is three hundred twenty-four. Anything bigger passes four hundred. That's three numbers.

## Solution 1: the big shape

The last shape has the most. Sort it by the squared prime, starting with two squared, which is four.

Then q times r is at most one hundred, and q and r are odd primes, since two is taken.

Three times five, seven, eleven, thirteen, seventeen, nineteen, twenty-three, twenty-nine or thirty-one: nine.

Five times seven, eleven, thirteen, seventeen or nineteen gives five numbers. Seven times eleven or thirteen gives two.

Nine plus five plus two: sixteen numbers with two squared.

Three squared is nine. Then q times r is at most forty-four, and now q can be two!

Two times five, seven, eleven, thirteen, seventeen or nineteen gives six. Plus five times seven. That's seven.

Five squared is twenty-five, so q times r is at most sixteen: two times three, and two times seven. Two more.

Seven squared is forty-nine, so q times r is at most eight. Only two times three. One more.

Eleven squared, one hundred twenty-one, leaves no room. Total: sixteen plus seven plus two plus one, twenty-six.

Add up the shapes: zero plus one plus three plus twenty-six is thirty. That's choice C!

## Solution 2: three primes, times one

Let's check the twenty-six another way. p squared times q times r is p times q times r, times p again.

So each number is a product of three different primes, times one of its own primes.

Thirty is two times three times five. Times two, three or five: sixty, ninety, one hundred fifty. Three numbers.

Forty-two works the same way: eighty-four, one hundred twenty-six, two hundred ninety-four. Three more.

We multiply by at least two, so p q r is at most two hundred. List every product of three different primes up to two hundred.

Sixty-six, seventy, seventy-eight, one hundred two and one hundred fourteen fit two ways each. That's ten.

Ten more fit just one way, from one hundred five up to one hundred ninety. The rest fit no way at all.

Six plus ten plus ten is twenty-six again! When a count is big, a second sort catches slips.

## Common traps

Choice B, twenty-seven, is what you'd get if you missed the split nine times five. Twenty-six plus one.

Stopping the squared prime at three also gives twenty-seven: sixteen plus seven, plus three, plus one.

Choice A, twenty-four, is what you'd get if you forgot q can be two when three is squared. Thirty minus six.

Choice D, thirty-three, is what you'd get if you counted nine times five and five times nine separately. Three extra.

Choice E, thirty-six, is just too many. Both of our sorts landed on thirty.

## Your turn: 27 divisors

Your turn! For how many n up to one hundred does n squared have exactly twenty-seven divisors?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Variant: the answer

Twenty-seven splits into odd factors as twenty-seven, nine times three, or three times three times three.

So n is p to the thirteenth, p to the fourth times q, or three different primes multiplied.

Two to the thirteenth is far too big. Sixteen times three and sixteen times five fit, but sixteen times seven doesn't, and eighty-one times two is too big.

Three primes: thirty, forty-two, sixty-six, seventy, seventy-eight. That's five more. Seven in all!

## Recap

Squaring doubles every exponent, so the divisor count of a square is a product of odd numbers.

Split the count into odd factors, turn each split into a shape, then count each shape.

Now go try the variant again without me!
