# The Coach's Cookies: When Does n + 1 Divide n² + k?

## The question

A team bakes cookies, and the coach brings a few more.

Can the kids and the coach share them all equally?

For how many integers k, from one to one thousand, are there EXACTLY four positive integers n

that make n squared plus k, over n plus one, an integer?

Hi, I'm Vantee.

Here's the cookie story. A team has n kids, and each kid bakes n cookies. That's n squared.

The coach brings k more. Then n kids plus one coach, so n plus one people, share them all.

We want every number k for which exactly four team sizes share with nothing left over.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Share the cookies

Let's start with the baked cookies. Say three kids bake three each. That's three rows of three.

But four people share. So each kid hands the coach one cookie.

Now each kid holds two, and the coach holds three. So everyone gets two, with one left over.

Does that work for any team? With n kids, each kid hands over one, and keeps n minus one.

The coach gets n cookies. That's n minus one, plus one extra. So there's always ONE left over!

Put that extra cookie with the coach's k cookies. Now k plus one cookies still need sharing.

They go to n plus one people, so n plus one must be a divisor of k plus one.

Test it with k equals seven. Then k plus one is eight, with divisors one, two, four, and eight.

A group of one means zero kids, but n must be positive. So cross out the one.

Groups of two, four, and eight work. That's one, three, or seven kids: only three team sizes.

Eight has four divisors, but the one never counts. So for four team sizes, we need FIVE divisors.

Which numbers have exactly five divisors? Divisors come in pairs that multiply to the number.

Five is odd, so one divisor must pair with itself. Call it m. Then the number is m squared.

Line up the five divisors: one, p, m, q, and m squared. Only p sits between one and m.

Every divisor of m is on this list too. If m were prime, m squared would have only three divisors.

So m does have a divisor in between, and it must be p. It pairs with itself, so m is p times p.

And p is prime, because nothing on the list is between one and p. So the number is p to the fourth!

So k plus one is a prime to the fourth power, and it's at most one thousand one.

Two to the fourth is sixteen. Three to the fourth is eighty-one. Five to the fourth is six hundred twenty-five.

Seven to the fourth is two thousand four hundred one. Too big!

Take away one: k is fifteen, eighty, or six hundred twenty-four. Three values, so the answer is B!

## Solution 2: Algebra and exponents

Now a faster way, with algebra. n squared minus one is n plus one, times n minus one.

So split the top. n squared plus k is n squared minus one, plus k plus one.

Divide both parts by n plus one. We get n minus one, plus a fraction: k plus one, over n plus one.

n minus one is already an integer. So n plus one must divide k plus one. Same rule, no cookies!

We still need five divisors. To count divisors, add one to each prime's exponent, then multiply.

Why add one? In a divisor, the exponent of p can be zero, one, and so on, up to its full power, t.

The product must be five. Five is prime, so there's only one bracket: t plus one equals five.

So t is four. One prime, to the fourth power. That's the same three numbers again!

Let's check k equals fifteen. Use one, three, seven, and fifteen for n.

We get eight, six, eight, and fifteen. All integers!

Pick algebra when you want speed. Pick the cookies when you want to see WHY it works.

## Common traps

The sneaky trap is to look for four divisors. The divisor one never counts, so we need five.

Choice D, five, is what you'd get if you counted every fourth power up to one thousand one.

But one to the fourth makes k zero, and that's out of range.

And four isn't prime. Four to the fourth is two hundred fifty-six, which has nine divisors, not five.

Choice C, four, is what you'd get if you dropped the one, but kept two hundred fifty-six.

Choice A, two, is what you'd get if you forgot that two is prime.

Choice E, six, is too many. Even six to the fourth is one thousand two hundred ninety-six, past the limit.

## Your turn

Your turn! It's the same fraction, but now k goes from one to two hundred.

For how many values of k do exactly TWO positive integers n make it an integer?

Pause the video and work it out!

*(Pause and try it: 5 s countdown)*

Two values of n, plus the divisor one that never counts. So k plus one needs three divisors.

Three is odd, so k plus one is a square. Its one middle divisor is prime, just like p was.

So we want squares of primes, up to two hundred one: four, nine, twenty-five, and forty-nine,

then one hundred twenty-one, and one hundred sixty-nine. Seventeen squared is too big.

So there are six values of k!

## Recap

Is a fraction an integer? Pull out the part that divides evenly, and look at what's left.

The bottom must divide that leftover. Then count its divisors, but only the ones you can use.

Happy solving!
