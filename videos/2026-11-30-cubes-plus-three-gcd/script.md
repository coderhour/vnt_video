# n³+3 and (n+1)³+3: Biggest GCD? | AMC 10-Style Level 5

## The question

Guess first: can two neighbors in this list share a factor bigger than fifty?

Here's the question. Let n be any positive whole number.

Take n cubed plus three, and n plus one, all cubed, plus three.

What is the largest their greatest common divisor can ever be?

Choice A: twenty-seven. B: sixty-one. C: eighty-two.

Choice D: one hundred twenty-two. E: two hundred forty-four.

Hi, I'm Vantee.

The greatest common divisor, or G C D, is the biggest number dividing both.

For n equals one, we get four and eleven. Their G C D is just one.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: shrink the pair

Welcome back! Call the shared divisor d. One rule does all the work.

If d divides two numbers, it divides their difference, and any multiple of them.

Seven divides twenty-one and fourteen. So it divides seven, and forty-two as well.

First, subtract. n plus one, all cubed, is n cubed plus three n squared plus three n plus one.

Take away n cubed plus three. The n cubed and the threes cancel.

So d divides three n squared plus three n plus one. Call that number Q.

Now knock out the n cubed. Three times n cubed plus three is three n cubed plus nine.

And n times Q is three n cubed plus three n squared plus n.

Subtract: three n squared plus n minus nine. d divides that too.

Take that away from Q. The three n squared cancels, and d divides two n plus ten!

Here's a neat fact. Q is three times n times n plus one, plus one.

One of n and n plus one is even, so three n times n plus one is even.

Add one, and Q is always odd. So d is odd too.

Two n plus ten is two times n plus five. An odd d can't use the two, so d divides n plus five.

Now compare n cubed plus three with n plus five.

n cubed plus one hundred twenty-five factors as n plus five, times n squared minus five n plus twenty-five.

So n cubed plus three is a multiple of n plus five, minus one hundred twenty-two.

So d divides one hundred twenty-two, which is two times sixty-one.

d is odd, so d is either one or sixty-one.

Can we reach sixty-one? Try n equals fifty-six, so n plus five is sixty-one.

Fifty-six cubed plus three is sixty-one times two thousand eight hundred seventy-nine.

Fifty-seven cubed plus three is sixty-one times three thousand thirty-six.

Both are multiples of sixty-one. The answer is sixty-one, choice B!

## Solution 2: rule out choices

On test day, there's a faster check. Look at the choices.

Any shared divisor divides their difference, Q, and Q is always odd.

So eighty-two, one hundred twenty-two and two hundred forty-four are out.

Q is a multiple of three, plus one. So three never divides Q.

So no shared divisor contains a three. Twenty-seven is out.

Only sixty-one survives, and n equals fifty-six shows it really happens.

When would you pick this one? When choices are given and a quick test removes most.

## Common traps

Choice E, two hundred forty-four, is four times sixty-one. A longer route lands on it.

Swap two n plus one for minus nine in four Q, and you get two hundred forty-four.

But d is odd, so the four has to go. That leaves sixty-one.

Choice D, one hundred twenty-two, is where Solution 1 stood before its last step.

It's even, so it can't divide the odd number Q.

Choice C, eighty-two, is even too, so it's out at once.

On that longer route, it's what you'd get by dropping a factor of three: eighty-one plus one.

Choice A, twenty-seven, is three cubed. Threes are everywhere here, so it looks right.

But Q always leaves remainder one when divided by three. So no three can be shared.

## Your turn: a variant

Your turn! Same idea, new number.

What's the largest G C D of n cubed plus five and n plus one, all cubed, plus five?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Welcome back! The difference is the same three n squared plus three n plus one.

The same knockout steps leave two n plus sixteen. Q is odd, so d divides n plus eight.

Same factoring trick: n cubed plus five is a multiple of n plus eight, minus five hundred seven.

So d divides five hundred seven, which is three times thirteen times thirteen. Drop the three.

The answer is one hundred sixty-nine, and n equals one hundred sixty-one reaches it.

## Recap

For the biggest G C D, shrink the pair: subtract and combine until only a number is left.

Then throw out the prime factors that can't divide both. Here, the twos and threes.

Keep exploring, and I'll see you next time!
