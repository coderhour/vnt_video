# LCM Is 12 Times the GCD: How Many Pairs?

## The question

Look! Seventy-five and one hundred pass the same secret test as one and twelve!

Hi, I'm Vantee.

Pick two positive integers, a and b, each at most one hundred.

How many ordered pairs have an LCM exactly twelve times their GCD?

GCD means greatest common divisor, and LCM means least common multiple.

Check seventy-five and one hundred. Their GCD is twenty-five, and their LCM is three hundred.

Twenty-five times twelve is three hundred, so this pair passes.

Ordered means one hundred, then seventy-five, counts as a separate pair.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: pull out the GCD

Welcome back! Let's take our pair apart by pulling out the GCD.

Seventy-five is twenty-five times three. One hundred is twenty-five times four.

Call three and four the leftovers. They share no factor bigger than one.

They never can! If they did, we'd pull that factor out too, and the GCD would be bigger.

Now build the LCM. The leftovers don't overlap, so it needs both: twenty-five times three times four.

So for ANY pair, the LCM is the GCD times the two leftovers.

We want the LCM to be twelve times the GCD. So the leftovers must multiply to twelve.

Let's list the ways: one times twelve, two times six, and three times four.

But careful! Two and six share a two, so they can't be leftovers.

Look: the numbers two and six have GCD two and LCM six. That's only three times as big.

So just two families are left: one and twelve, and three and four.

Now we scale each family up. Any GCD works, as long as both numbers stay within one hundred.

In the first family, the bigger number is twelve times the GCD.

Twelve times eight is ninety-six. Twelve times nine is one hundred eight, too big. So eight pairs.

In the second family, the bigger number is four times the GCD.

Four times twenty-five is exactly one hundred. So twenty-five pairs.

Eight plus twenty-five is thirty-three. Are we done? Not yet!

Every pair can be swapped, and the two numbers are never equal. So we double.

Two times thirty-three is sixty-six. That's choice D!

Here they all are on a grid: four straight lines of dots, fanning out from the corner.

## Solution 2: watch the bigger number

Here's another way, using primes. Twelve is two times two times three.

For each prime, the GCD takes the smaller amount, and the LCM takes the bigger amount.

So one number has two extra twos, one number has one extra three, and all other primes tie.

What if the same number gets all the extras? Then it's twelve times the other number.

What if they split up? One gets the extra four, and its partner gets the extra three.

Then the smaller number is three fourths of the bigger one.

So just count the bigger numbers. In the first case, it's any multiple of twelve: eight of them.

In the second case, it's any multiple of four: twenty-five of them.

Twelve is in both lists, but its partners are different: one and nine.

That's thirty-three again, and swapping doubles it to sixty-six. It matches!

Pulling out the GCD is a great first move. Use primes when the multiplier is easy to factor.

## Common traps

Choice A, thirty-three, counts each pair in only one order.

Choice B, fifty, uses only three and four. It forgets one and twelve.

Choice C, fifty-eight, is what you'd get if you swapped three and four, but not one and twelve.

Choice E, one hundred, is what you'd get by using twenty-five GCDs for both families.

But with one and twelve, a GCD of nine already takes us to one hundred eight.

## Your turn: a variant

Your turn! Now a and b are each at most ninety.

How many ordered pairs have an LCM exactly eighteen times their GCD?

Pause the video here and give it a go!

*(Pause and try it: 5 s countdown)*

The leftovers multiply to eighteen: one and eighteen, two and nine, or three and six.

Three and six share a three, so they're out.

Eighteen times five is ninety, so the first family has five pairs.

Nine times ten is ninety, so there are ten pairs in the second family.

Five plus ten is fifteen. Swap each pair, and the answer is thirty!

## Recap

Pull out the GCD, and the leftovers share no factor bigger than one.

Multiply the leftovers, and you get how many times bigger the LCM is.

Then scale up, stay within the limit, and count both orders.

Keep that pencil moving!
