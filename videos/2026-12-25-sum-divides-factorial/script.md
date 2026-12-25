# Does the Sum Divide the Factorial?

## The question

Can the sum of one to n divide the product?

Up to fifty: mostly yes, or mostly no? Guess now!

Hi, I'm Vantee.

For how many integers n, from one to fifty, does one plus two, all the way up to n, divide n factorial?

Is it thirty-four, thirty-five, thirty-six, thirty-seven, or all fifty?

n factorial is the product: one times two times three, all the way up to n.

Divide means it goes in evenly, with nothing left over.

So we test every n from one to fifty, and count the ones that pass.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Test small cases

Let's start small and make a list.

When n is three, the sum is six, and the product is six too. That's a pass!

When n is four, the sum is ten, but the product is twenty-four. That's a fail.

When n is five, fifteen goes into one hundred twenty exactly eight times. Pass!

When n is six, the sum is twenty-one. Seven hundred twenty isn't a multiple of twenty-one, so that's a fail.

Here's every n from one to ten. The fails are two, four, six, and ten.

Now add one to each fail: three, five, seven, eleven. Those are all odd primes!

Why would that break it? Let's write the sum twice, the second time backwards.

Every column adds to n plus one, and there are n columns.

So the sum is n times n plus one, divided by two.

When n is ten, that's ten times eleven, divided by two. Fifty-five! It has a factor of eleven.

But ten factorial only multiplies numbers up to ten. None of them has a factor of eleven.

And a prime can't divide a product unless it divides one of the numbers in it.

Any other odd prime does the same thing. Dividing by two can't remove it from the sum.

So let's count. n goes from one to fifty, so n plus one goes from two to fifty-one.

The odd primes there start with three, five, seven, eleven, thirteen, seventeen, and nineteen.

Then come twenty-three, twenty-nine, thirty-one, thirty-seven, forty-one, forty-three, and forty-seven.

That's fourteen fails. If all the others pass, we get fifty minus fourteen, which is thirty-six.

But our list only went up to ten. How do we know all the others pass?

## Solution 2: Cancel first

Let's prove it. Put n factorial over the sum, and cancel.

The sum has a divided by two in it, so that two flips up to the top.

Then n factorial is n minus one factorial, times n. So the letter n cancels.

Now the sum divides n factorial exactly when n plus one divides what's left on top.

Say n plus one is not a prime, like fifteen. That's three times five.

Then n is fourteen, and thirteen factorial has both three and five in it. Pass!

Any two different factors work like that, as long as neither one is just one.

Each factor is then at most half of n plus one, so both numbers show up on top.

What about a prime times itself? Twenty-five needs two fives.

Twenty-three factorial has them, in five and in ten. Nine and forty-nine work the same way.

Four is the tight one. The top is two times two factorial, which is four. Just enough!

Last, n plus one can be two. Then n is one, and one divides one. Pass!

So only the fourteen odd primes fail. It's mostly yes: thirty-six, choice C!

Use small cases to find a pattern. Use canceling to prove it.

## Common traps

Now the traps. Choice E, fifty, counts every n without checking.

Choice B, thirty-five, is what you'd get if you threw out two with the other primes.

But two isn't odd. It means n is one, and we saw that pass.

Choice A, thirty-four, is what you'd get if you lost the two on top.

Without it, n equals one and n equals three both look like fails.

Choice D, thirty-seven, is what you'd get if you missed one prime, like forty-seven.

## Your turn: a variant

Your turn! This time, n only goes from one to thirty.

For how many of these does one plus two, all the way up to n, divide n factorial?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Now n plus one goes from two to thirty-one.

The odd primes there are three, five, seven, eleven, thirteen, seventeen, nineteen, twenty-three, twenty-nine, and thirty-one.

Don't miss thirty-one! It counts, because n can be thirty.

That's ten fails. Thirty minus ten is twenty!

## Recap

Cancel what you can, then ask if the number left below divides what's on top.

Here, the sum fails exactly when n plus one is an odd prime.

Now go try the variant again without me!
