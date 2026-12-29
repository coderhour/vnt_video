# Proper Divisors Adding to n − 1 | AMC 8-Style Level 4

## The question

Add up a number's smaller divisors. Can you land exactly one short?

Hi, I'm Vantee.

Here's an AMC 8-style question. Take every whole number n from two to fifty.

Add up the proper divisors of n. Those are all its positive divisors, except n itself.

For how many n is that total exactly n minus one?

Is it three, four, five, six, or fifteen?

Let's try fourteen. Its proper divisors are one, two, and seven, and they add up to ten.

We'd need thirteen, one less than fourteen. So fourteen is out.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort, then check

Welcome back! Let's sort the numbers into groups, and check one group at a time.

First, primes. A prime's only proper divisor is one. So n minus one must be one, and only two works.

Next, the odd numbers that aren't prime. Nine gives one plus three, just four. Fifteen gives nine.

Nine comes closest, four short of eight. We checked the rest, up to forty-nine: they miss by even more.

Now the evens. In a multiple of six, a half, a third, and a sixth of n already add up to all of n.

That's more than we want. So every multiple of six is out.

Then two times a prime above three, like ten: one plus two plus five is eight. We need nine. So close!

Fourteen misses by three, and after that the gap keeps growing. So they're all out.

Then a few evens fit no group: twenty gives twenty-two, twenty-eight gives twenty-eight, and forty gives fifty. All too big.

Forty-four gives forty, and fifty gives forty-three. Both too small.

What's left? Four, eight, sixteen, and thirty-two: the powers of two.

One plus two is three. Add four: seven. Add eight: fifteen. Add sixteen: thirty-one.

Each total is one short of the next power of two, so all of these work. And two works as well. That's…

Five numbers! Choice C.

## Solution 2: add the number back

Here's a way to see why. Put n back in with its proper divisors.

Now the total must be n more: two n minus one. That's one less than double.

Take sixteen. Its divisors are one, two, four, eight, and sixteen. Each one is double the one before.

Slip in one extra one. One and one make two. Two and two make four. It keeps doubling, up to thirty-two.

Take the extra one away: thirty-one. That's one less than double sixteen.

Every power of two works this way. Up to fifty, that's two, four, eight, sixteen, and thirty-two.

Use this to spot the winners fast. The sorting makes sure nothing else sneaks in.

## Common traps

Choice A, three, stops the list at eight. Sixteen and thirty-two fit too.

Choice B, four, leaves out thirty-two. The next power of two is sixty-four, so thirty-two is the last one in range.

Choice D, six, counts the number one as well. But our range starts at two.

Choice E, fifteen, is what you'd get if you counted the primes up to fifty.

But a prime's total is always one. That's one short of n only when n is two.

## Your turn: a perfect landing

Your turn! For how many numbers n from two to forty do the proper divisors add up to exactly n?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## A perfect landing: the answer

Use the same groups. Primes and other odd numbers are too small, and powers of two land one short.

Six has one, two, and three. They add up to six. A match!

In bigger multiples of six, a half, a third, and a sixth make n, and the divisor one pushes it over.

Two times a bigger prime falls short. Twenty and forty go over. But twenty-eight gives twenty-eight. A match!

So six and twenty-eight match. That's…

Two numbers!

## Recap

The big idea: put n back in, and look for a total one less than double.

Powers of two land there every time. Then sort the rest into groups, and check them.

Try your own age: is its total too big, too small, or just right? Happy adding!
