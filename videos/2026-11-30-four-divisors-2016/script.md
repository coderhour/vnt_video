# Four Divisors That Add Up to 2016 | AMC 10-Style Level 5

## The question

How many numbers have four divisors adding to two thousand sixteen?

Just one? Or more?

Hi, I'm Vantee.

Here's an AMC 10-style puzzle. A positive integer n has exactly four positive divisors.

Those four divisors add up to two thousand sixteen. How many such n are there?

Choice A is three, B is four, C is five, D is six, and E is ten.

So we hunt for numbers with exactly four divisors, no more and no fewer.

One and n both count. All four must total two thousand sixteen, and we count every such n.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Factor pairs

Welcome back! First, what does a number with four divisors look like?

Take fifteen, which is three times five. Its divisors are one, three, five and fifteen. Exactly four.

Two different primes, p times q, always give four: one, p, q, and p times q.

The only other shape is a prime cubed, like eight: one, two, four, eight.

Other mixes give other counts. Nine has three divisors, and twelve has six.

Try the cube first. The divisors of eleven cubed add up to one thousand four hundred sixty-four.

Thirteen cubed jumps to two thousand three hundred eighty. Our target falls in the gap.

Smaller primes give even smaller totals. So no cube works.

Now p times q. Draw a rectangle, one plus p tall and one plus q wide.

Cut it into four pieces: one, p, q, and p times q. Those are exactly the four divisors!

So the divisors add up to one plus p, times one plus q. That's the rectangle's area.

Check it on fifteen: four times six is twenty-four. And one plus three plus five plus fifteen is twenty-four too!

So we need one plus p, times one plus q, to equal two thousand sixteen.

Every prime except two is odd. And an odd number plus one is even.

If p is two, then one plus p is three. So one plus q is six hundred seventy-two.

That makes q six hundred seventy-one. But that's eleven times sixty-one, so it isn't prime.

So both primes are odd, and both factors are even. We need even times even.

Two thousand sixteen is two to the fifth, times three squared, times seven.

List the even pairs, smaller factor first. Stop at forty-four, because forty-five squared is too big.

That's twelve pairs, from two times one thousand eight up to forty-two times forty-eight.

Subtract one from each small factor. Cross out two, sixteen, twenty-eight and thirty-six.

One, fifteen, twenty-seven and thirty-five aren't prime. Eight pairs are left.

Now subtract one from each big factor. Three hundred thirty-five ends in five. Out!

One hundred forty-three is eleven times thirteen. One hundred eleven is three times thirty-seven. Both go.

Is five hundred three prime? No prime up to twenty-two divides it, and twenty-three squared is past it.

The same check works for two hundred fifty-one, one hundred sixty-seven, eighty-three and forty-seven.

So the number of such n is… five!

## Solution 2: Prime ladder

Here's another search. Climb the odd primes, and let p be the smaller prime.

Then one plus p is at most forty-four, so p is at most forty-three.

For each prime, ask: does one plus p divide two thousand sixteen?

Nineteen fails, since twenty doesn't divide it. Twenty-nine, thirty-seven and forty-three fail too.

Nine primes pass. Each one gives a partner q. Quick tests knock out the fakes.

Sixty-two is even. Three hundred thirty-five ends in five. The digits of one hundred eleven add to three.

One hundred forty-three is the sneaky one: eleven times thirteen. Five primes survive, same as before!

When would you pick this one? When the target has lots of factors: check primes, not pairs.

## Common traps

Ten is the double-count trap. Three times five hundred three is the same number as five hundred three times three.

Count each pair once, smaller prime first, and the ten shrinks back to five.

Six is what you'd get if one hundred forty-three slipped through. It looks prime, but it's eleven times thirteen.

Four is what you'd get if you stopped too early and missed forty-two times forty-eight, just below the stop line.

Three is what you'd get if you dropped five hundred three and two hundred fifty-one as too big to check.

## Your turn: a variant

Your turn! A number has exactly four divisors, and they add up to one thousand four hundred sixty-four.

How many such numbers are there?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Sound familiar? The divisors of eleven cubed add up to exactly one thousand four hundred sixty-four. That's one!

Now let p be two. Then one plus q is one thousand four hundred sixty-four over three, which is four hundred eighty-eight.

So q is four hundred eighty-seven, and no prime up to twenty-two divides it. Prime! That's two.

The even pairs all fail: three hundred sixty-five, two hundred forty-three and one hundred twenty-one aren't prime.

So the answer is two: one thousand three hundred thirty-one, and nine hundred seventy-four.

## Recap

The big idea: four divisors means two different primes multiplied, or a prime cubed.

For p times q, the divisors add up to one plus p, times one plus q. Then hunt the factor pairs!

Now go try the variant again without me!
