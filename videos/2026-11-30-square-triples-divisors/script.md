# 144² Has 3× the Divisors. Who Else? | AMC 10 Number Theory

## The question

One hundred forty-four squared: fifteen divisors become forty-five.

Who else?

For each positive integer m, let d of m be the number of positive divisors of m.

What is the sum of all positive integers n, up to one thousand, for which d of n squared equals three times d of n?

Hi, I'm Vantee.

So squaring n must multiply its divisor count by exactly three.

We find every such n up to one thousand, then add them up.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: a growth table

First, how do we count divisors? Let's use the prime factorization.

Take seventy-two, which is two cubed times three squared.

A divisor picks a power of two, from zero to three. That's four options.

And a power of three, from zero to two: three options. Four times three is twelve divisors.

So each exponent e gives a factor of e plus one.

Squaring n doubles every exponent. So that factor becomes two e plus one.

Each prime multiplies the count by its own growth factor: two e plus one, over e plus one.

Let's make a table. Exponent one: two becomes three, a factor of three over two.

Exponent two: three becomes five. Exponent three: four becomes seven. Exponent four: five becomes nine.

The factors grow, but stay below two, since two e plus one is less than two e plus two.

One prime alone gives less than two, and n equals one gives just one. Neither reaches three.

Three or more primes give at least three over two, cubed. That's twenty-seven over eight, more than three.

So n has exactly two different primes.

Now find two growth factors that multiply to exactly three.

Call the smaller factor A. Its partner is at least A, so A times A is at most three.

Three over two and five over three pass. Seven over four squared is forty-nine over sixteen, more than three.

With three over two, the partner must be exactly two. No factor ever reaches two.

With five over three, the partner is nine over five. That's exponent four!

So n is one prime to the fourth, times a different prime squared.

Let's make a list. Two to the fourth is sixteen, so the other prime squared is at most sixty-two. Eleven squared, one hundred twenty-one, is too big.

Sixteen times nine, twenty-five and forty-nine gives one hundred forty-four, four hundred and seven hundred eighty-four.

Three to the fourth is eighty-one. Times four is three hundred twenty-four. Times twenty-five is too big.

Five to the fourth is six hundred twenty-five. Times four is already two thousand five hundred.

Add them up: one hundred forty-four, three hundred twenty-four, four hundred and seven hundred eighty-four.

That's one thousand six hundred fifty-two. The answer is A!

## Solution 2: factor the equation

Here's an algebra way for the two-prime step. Call the exponents a and b.

We need two a plus one, times two b plus one, to equal three times a plus one, times b plus one.

Multiply out both sides.

Move everything to one side: a b, minus a, minus b, equals two.

Add one to both sides. Now the left side factors: a minus one, times b minus one, equals three.

Both pieces are zero or more. So they must be one and three.

So the exponents are two and four, the same as before.

Pick this way when a table feels slow. Factoring finds every pair at once.

## Common traps

Each wrong choice adds one extra number to the true sum, one thousand six hundred fifty-two.

Choice B adds eighty-one, which is three to the fourth. One prime only: five divisors become nine.

Choice D adds six hundred twenty-five, five to the fourth. Same story: nine over five, not three.

Choice C adds five hundred seventy-six, which is two to the sixth times three squared.

Twenty-one divisors turn into sixty-five. Three times twenty-one is sixty-three. So close, but no!

Choice E adds nine hundred: two squared, three squared, five squared. That's three primes.

Twenty-seven divisors become one hundred twenty-five, far more than eighty-one.

One more trap: forgetting the flipped pair, three to the fourth times two squared.

## Your turn: a variant

Your turn. How many n up to one hundred have d of n cubed equal to five times d of n?

Comment your count, then pause and build the growth table!

*(Pause and try it: 5 s countdown)*

Cubing turns e plus one into three e plus one. The factors run two, seven over three, five over two, and so on.

They stay below three. One prime is too small, and three primes give at least eight.

Two primes: seven over three, squared, is more than five. So the smaller factor is two.

Its partner is five over two, which is exponent three. So n is a prime cubed times another prime.

Eight times three, five, seven and eleven: twenty-four, forty, fifty-six and eighty-eight. Eight times thirteen is already one hundred four.

And twenty-seven times two is fifty-four. That's five numbers!

## Recap

Raise n to a power, and each prime multiplies the divisor count by its own growth factor.

Count how many primes can fit, then match the factors.

See you at the next one!
