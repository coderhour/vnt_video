# 2, 12, 72 Works. How Many Triples? | AMC 10 Number Theory

## The question

The tempting answer is two hundred eighty. It's wrong!

It forgets one small rule: each number must divide the next.

Here's an AMC 10-style question about ordered triples of positive integers: a, b and c.

Their product is one thousand seven hundred twenty-eight. Also, a divides b, and b divides c.

How many such triples are there? Ten, twenty-one, twenty-eight, eighty-four, or two hundred eighty?

Hi, I'm Vantee.

Divides means it goes in evenly. So each number is a multiple of the one before it.

Two, twelve, seventy-two works. Two goes into twelve, and twelve goes into seventy-two.

Twelve, twelve, twelve works too, because every positive integer divides itself.

But eight, twelve, eighteen fails. The product is right, but eight doesn't divide twelve.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Share out the primes

Welcome back! One thousand seven hundred twenty-eight is twelve times twelve times twelve.

Each twelve is two times two times three. So we have six twos and three threes.

Our three numbers must share out exactly those primes, with none left over.

Twelve has two twos and one three. Seventy-two has at least that many of each, so twelve divides it.

But eight has three twos, and twelve has only two of them. That's why eight failed.

So from a to b to c, the count of twos never goes down. The count of threes never goes down either.

Let's make a list. We share out the six twos, and the counts never go down.

Say a gets zero twos. Then b and c can get zero and six, one and five, two and four, or three and three.

Next would be four and two, but that goes down. So we stop at four ways.

Say a gets one. The other two share five: one and four, or two and three. Two more ways.

Say a gets two. Then it has to be two, two, two. That's one more way.

Could a get three? Then b and c need at least three each. That takes nine twos, and we have six!

Four plus two plus one is seven. So the twos can be shared in seven ways.

Now share the three threes. If a gets zero, the others get zero and three, or one and two.

If a gets one, it has to be one, one, one. So there are three ways to share the threes.

Any way for the twos can go with any way for the threes. So we multiply!

For example, share the twos as one, two, three, and the threes as zero, one, two. That builds two, twelve, seventy-two!

Seven times three is twenty-one. The answer is B!

## Solution 2: Build up from a

Here's a second way. Let's build b and c by multiplying up from a.

Since a divides b, b is a times some whole number m. In the same way, c is b times some n.

Now multiply all three. We see a three times, m twice and n once: a cubed times m squared times n.

So we pick a, then pick m. After that, n is forced: it's whatever is left.

In a cube, primes come in groups of three. We have two groups of twos and one group of threes.

So a can be one, two, three, four, six or twelve.

If a is one, all of the six twos and three threes are left. In a square, primes come in pairs.

Use zero to three pairs of twos, and zero or one pair of threes. Four times two is eight choices for m.

If a is two, two hundred sixteen is left. Then m can be one, two, three or six. Four choices.

If a is three, sixty-four is left. Then m can be one, two, four or eight. Four choices again.

If a is four, twenty-seven is left. If a is six, eight is left. That's two choices each.

If a is twelve, only one is left. So m must be one, and that's one more choice.

Eight plus four plus four plus two plus two plus one is twenty-one again!

When would you pick this one? When only a few cubes fit, so the table stays short.

## Common traps

Now the traps. Choice E, two hundred eighty, ignores the dividing rule.

Without it, we can shuffle every row of our lists. The twos get twenty-eight ways, and the threes get ten.

Twenty-eight times ten is two hundred eighty. But that counts eight, twelve, eighteen too!

Choice D, eighty-four, keeps the rule for the threes but not the twos: twenty-eight times three.

Choice C, twenty-eight, is what you'd get if you shuffled the twos and forgot the threes.

Choice A, ten, is what you'd get if you ADDED seven and three. We need both primes, so we multiply.

## Your turn: a variant

Your turn! Now the product is two thousand, and each number still divides the next.

How many ordered triples are there this time?

Pause the video and share out those primes!

*(Pause and try it: 5 s countdown)*

Two thousand is two times ten times ten times ten. That gives four twos and three fives.

Share the twos. If a gets zero, the others get zero and four, one and three, or two and two.

If a gets one, it has to be one, one, two. So the twos have four ways.

Three fives share just like three threes did, so that's three ways.

Four times three is twelve triples!

## Recap

When each number divides the next, share out one prime at a time, and never let its count go down.

Then multiply the ways for each prime.

Now go try the variant again without me!
