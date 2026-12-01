# Two Remainder Clues, One Hidden Polynomial | AMC 10-Style Level 5

## The question

Maya hides a polynomial. You get two clues.

Can you find a third remainder?

Hi, I'm Vantee.

A polynomial P of x leaves remainder one when divided by x squared plus one.

It leaves remainder x when divided by x squared plus x plus one.

R of x is the remainder when P is divided by their product. What is R of two?

Choice A, negative twenty-nine. B, negative nineteen. C, negative eleven. D, five. E, twenty-one.

We never learn P itself. We only get two remainders.

The product has degree four, so R has degree at most three.

And the product is a multiple of both divisors, so R leaves the same two remainders as P.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: swap rules

Welcome back! Here's the key trick. Adding a multiple of the divisor never changes the remainder.

So when we divide by x squared plus one, that divisor acts like zero.

x squared is x squared plus one, minus one. So x squared swaps for negative one.

And x cubed is x times x squared, so x cubed swaps for negative x.

Let's write R as a x cubed, plus b x squared, plus c x, plus d.

Swap: a times negative x, plus b times negative one, plus c x, plus d.

Group it: c minus a, times x, plus d minus b. That must be the remainder one.

So c minus a is zero, and d minus b is one. In short, c equals a, and d equals b plus one.

Now the second divisor. x squared plus x plus one acts like zero, so x squared swaps for negative x minus one.

And x cubed? x cubed minus one equals x minus one, times x squared plus x plus one.

Multiply it out, and the middle terms cancel.

That's a multiple of the divisor, so x cubed swaps for just one!

Swap: a, plus b times negative x minus one, plus c x, plus d.

Group it: c minus b, times x, plus a minus b plus d. That must equal x.

So c minus b is one, and a minus b plus d is zero.

Four facts, four unknowns. Put d equals b plus one into the last fact.

a minus b, plus b plus one, is zero. The letter b cancels out, so a is negative one!

c equals a, so c is negative one. c minus b is one, so b is negative two. And d is b plus one: negative one.

So R is negative x cubed, minus two x squared, minus x, minus one.

R of two: negative eight, minus eight, minus two, minus one makes

Negative nineteen! That's choice B.

## Solution 2: build in a clue

Try a faster way: build R so the first clue comes true automatically.

R minus one must be a multiple of x squared plus one. R has degree three at most, so the other factor is m x plus n.

So R equals one, plus x squared plus one, times m x plus n.

Now use the second divisor. x squared plus one is x squared plus x plus one, minus x. So it swaps for negative x!

R becomes one, minus x times m x plus n. That's one, minus m x squared, minus n x.

Swap x squared for negative x minus one: one, plus m x, plus m, minus n x.

Group it: one plus m, plus m minus n, times x. That must be x.

So one plus m is zero, and m is negative one. m minus n is one, so n is negative two.

At two, x squared plus one is five, and m x plus n is negative four. So R of two is negative nineteen again!

When would you pick this one? When a remainder is a plain number. Then only two unknowns are left.

## Common traps

Choice E, twenty-one, is the sign trap. Swap x squared plus one for positive x, and you'd get m is one, n is two.

Then R of two is one plus five times four: twenty-one. But it's the divisor MINUS x, so it swaps for negative x.

Now a quick answer check. Our m and n came out whole, so R of two is one plus five times a whole number.

Choice C, negative eleven, and choice D, five, fail that test. Five is just x squared plus one at two.

R is also x, plus x squared plus x plus one, times negative x minus one. At two, that's two plus seven times negative three.

So R of two is also two more than a multiple of seven. Choice A, negative twenty-nine, fails: subtract two, and you get negative thirty-one.

Twenty-one fails the seven test too. Negative nineteen is the only choice that passes both tests.

## Your turn: flip one sign

Your turn! P leaves remainder one when divided by x squared plus one.

Now it leaves remainder x when divided by x squared MINUS x plus one. What is R of two?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Flip one sign: the answer

Build it in again: R equals one, plus x squared plus one, times m x plus n.

This time, x squared plus one is the new divisor PLUS x. So it swaps for positive x!

R becomes one plus m x squared plus n x. Here x squared swaps for x minus one.

That gives one minus m, plus m plus n, times x. It must equal x.

So m is one, and n is zero. R of two is one plus five times two, which is

Eleven!

## Recap

The big idea: build the remainder so it fits one divisor automatically.

Then a swap rule for the other divisor pins down the unknowns.

Try the variant once more without looking. See you at the next one!
