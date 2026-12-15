# Divisor Product a Perfect Tenth Power | AMC 10-Style Level 5

## The question

The tempting answer is one thousand eight. It's wrong!

Three sneaky numbers slip past the obvious rule.

Here's an AMC 10-style question. Take a whole number n, at most five hundred.

Multiply ALL of its positive divisors. When is that product a perfect tenth power?

What is the sum of every such n?

Choice A: six hundred seventy-four. B: one thousand eight. C: one thousand nine.

Choice D: one thousand one hundred five. Choice E: one thousand one hundred six.

Hi, I'm Vantee.

A perfect tenth power is a whole number to the tenth, like two to the tenth.

We find every n that works, then add up the numbers n, not their products.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Follow the prime exponents

Welcome back! First, pair up the divisors. Take twelve: one and twelve, two and six, three and four.

Every pair multiplies to twelve. Three pairs, so the product is twelve cubed.

If n has d divisors, that's d over two pairs. The product is n to the d over two.

A perfect square has a lonely middle divisor. Sixteen: one and sixteen, two and eight, and four alone. The lonely four is the square root of sixteen: four times four is sixteen, so it's half a pair.

Their product is one thousand twenty-four: sixteen to the five over two, and also two to the tenth. Sixteen works!

Now look at one prime p. Say it appears e times in n.

In the product, the exponent of p is e times d over two.

Tenth powers need every exponent a multiple of ten. So e times d must be a multiple of twenty.

Check sixteen: it's two to the fourth, so e is four and d is five. Four times five is twenty.

Twenty needs a factor of five. Where can the five come from: from d, or from e?

If five doesn't divide d, it must divide every exponent. Up to five hundred, that's only thirty-two and two hundred forty-three.

Both have six divisors, and five times six is thirty. Not a multiple of twenty, so both fail.

So five divides d, and some exponent plus one is a multiple of five. Exponent nine needs five hundred twelve: too big.

So n contains two to the fourth or three to the fourth. Five to the fourth is six hundred twenty-five, too big.

Last, n equals one has no primes. Its only divisor is one, and one is one to the tenth. It counts!

Write n as p to the fourth times a leftover m. Then d is five times the divisor count of m.

The prime p is always fine: four times five, times the divisor count of m, is a multiple of twenty.

For a prime in m with exponent f, we need f times the divisor count of m to be a multiple of four.

Leftover one: n is sixteen or eighty-one. Both work.

Leftover one prime, like sixteen times three: one times two is two. A prime squared: two times three is six. Both fail.

Leftover two different primes: one times four is four. Sixteen times fifteen, and sixteen times twenty-one, both work!

Leftover a prime cubed: three times four is twelve. Sixteen times twenty-seven works!

With sixteen, m is odd and at most thirty-one, so those are all the shapes. With eighty-one, m is two, four or five: all fail.

So n is one, sixteen, eighty-one, two hundred forty, three hundred thirty-six, or four hundred thirty-two.

Their sum is one thousand one hundred six. Choice E!

## Solution 2: The twenty-divisor shortcut

Strategy two, a shortcut. If d is a multiple of twenty, then d over two is a multiple of ten.

Then n to the d over two is a tenth power automatically, whatever n is.

Twenty divisors: the exponents plus one multiply to twenty, like five times two times two.

Two to the fourth times three times five is two hundred forty. Times seven instead: three hundred thirty-six.

Times eleven gives five hundred twenty-eight, too big. Five times four: two to the fourth times three cubed, four hundred thirty-two.

Other twenty-divisor shapes go past five hundred, and nothing that small has forty divisors.

Then add the exceptions where d is NOT a multiple of twenty: one, sixteen and eighty-one.

Pick this when you can list divisor shapes fast. It's only safe if you remember the exceptions.

## Common traps

Choice B, one thousand eight, adds only the twenty-divisor numbers. It misses one, sixteen and eighty-one.

Choice C, one thousand nine, remembers one but still misses sixteen and eighty-one.

Choice D, one thousand one hundred five, finds everything except one. But one IS one to the tenth.

Choice A, six hundred seventy-four, is what you'd get if you skipped four hundred thirty-two, the shape with a prime to the third power.

## Your turn: a variant

Your turn! Now n is at most seventy-five, and the product must be a perfect sixth power.

What is the sum of all such n?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Now e times d over two must be a multiple of six. So e times d is a multiple of twelve.

Shortcut first: twelve divisors. Sixty is two squared times three times five. Seventy-two is two cubed times three squared.

Exceptions: one, and the cubes eight and twenty-seven. Exponent three times four divisors is twelve.

Careful with sixty-four. It's two to the sixth, but it has seven divisors. Six times seven is forty-two: it fails.

One plus eight plus twenty-seven plus sixty plus seventy-two is one hundred sixty-eight.

## Recap

The big idea: the product of the divisors of n is n to the d over two.

It's a tenth power when every prime exponent times d is a multiple of twenty.

So watch for the sneaky ones: one, and the fourth powers.

Now go try the variant again without me!
