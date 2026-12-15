# Do Neighbors in n²+n+41 EVER Share a Factor?

## The question

Forty-three, forty-seven, fifty-three: no neighbors share a factor.

Guess first: do neighbors in this list EVER share one?

Hi, I'm Vantee.

Here's the question. Take n squared, plus n, plus forty-one.

Then do the same with the next number, n plus one, in place of n.

For how many n from one to two thousand twenty-four do the two share a factor bigger than one?

Choice A: forty-one. B: forty-eight. C: forty-nine. D: fifty. E: ninety-eight.

Call the first number A, and the next one B.

Plug in n equals one: A is forty-three and B is forty-seven. Both prime, so nothing shared.

So we're hunting for the values of n where one prime divides both A and B.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Prime detective

Welcome back! Let's play detective. Say a prime p divides both A and B.

Then p also divides their difference, B minus A.

Like seven: it divides twenty-eight and twenty-one, so it divides their difference, seven.

B is n plus one, squared, plus n plus one, plus forty-one.

Expand it: n squared plus three n plus forty-three.

Now subtract A. The n squared cancels, and two n plus two is left.

That's two times n plus one. So p divides two times n plus one.

Can p be two? Look at A. n squared plus n is n times n plus one.

One of n and n plus one is even, so that product is even.

Even plus forty-one is odd. So A is always odd, and p is not two.

That means p must divide n plus one itself.

Now write A as n times n plus one, plus forty-one.

p divides n plus one, so it divides n times n plus one.

Take that away from A, and p must divide forty-one.

Forty-one is prime. So the only prime they could ever share is forty-one!

Does it really happen? Try n equals forty, so n plus one is forty-one.

Here A is one thousand six hundred eighty-one. That's forty-one times forty-one.

B is one thousand seven hundred sixty-three. That's forty-one times forty-three. Shared!

In general, B is n plus one, times n plus two, plus forty-one.

So when forty-one divides n plus one, it divides both A and B.

Now count. n plus one runs from two up to two thousand twenty-five.

Multiples of forty-one there: forty-one, eighty-two, up to forty-one times forty-nine.

That's two thousand nine. The next one, two thousand fifty, is too big.

So there are forty-nine values of n. The answer is C, forty-nine!

## Solution 2: Shrink the pair

Now a faster way. The G C D is the greatest common divisor: the biggest number dividing both.

Swap B for B minus A, and the G C D stays the same.

So the G C D of A and B is the G C D of A and two times n plus one.

A is odd, so it shares no factor of two. Drop the two: G C D of A and n plus one.

Take away n times n plus one from A. That's a multiple of n plus one, so the G C D stays put.

What's left is forty-one. So we need the G C D of forty-one and n plus one.

It's forty-one when forty-one divides n plus one, and one otherwise. Forty-nine again!

When would you pick this one? When the numbers get messy, keep swapping for differences.

## Common traps

Now the traps. Forty-one is the shared factor, not how many times it shows up.

Forty-eight is a fence-post slip: it counts the steps from forty-one to two thousand nine.

But there are forty-nine posts, counting the first one.

Fifty means rounding up. But forty-one times fifty is two thousand fifty: past the end.

Ninety-eight is what you'd get by also counting n that are multiples of forty-one.

At n equals forty-one, A is forty-one times forty-three. But B leaves remainder two.

## Your turn: a variant

Your turn! Now use n squared plus n plus fifteen, and the same with n plus one.

For how many n from one to one hundred do the two share a factor bigger than one?

Comment your answer, then pause and give it a go!

*(Pause and try it: 5 s countdown)*

Same steps shrink the pair down to the G C D of fifteen and n plus one.

But fifteen isn't prime! A factor is shared when three or five divides n plus one.

n plus one runs from two to one hundred one: thirty-three multiples of three, twenty of five.

Fifteen, thirty, up to ninety got counted twice. That's six numbers.

Thirty-three plus twenty minus six is forty-seven!

## Recap

Recap: anything that divides two numbers also divides their difference.

So keep subtracting multiples until a plain number is left. Any shared factor divides it.

Now go try the variant again without me!
