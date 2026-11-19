# AMC 8 Practice: Remainder of a Power Tower — The Trap at the Top

## The question

The tempting answer is four. It's wrong, and the trap sits at the very top of this tower.

Hi, I'm Vantee.

Here's the question. It's a tower of twos.

What is the remainder when two, raised to the power two to the two thousand twenty-six, is divided by seven?

Is it one, two or three? Or is it four, or six?

The bottom two is raised to a giant power. Let's call that power N.

Here, N is two to the two thousand twenty-six. It has over six hundred digits!

Our goal: the remainder when two to the N is divided by seven.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: two cycles

Welcome back! We can't multiply this out, so let's look for a pattern.

Let's make a table of powers of two, and divide each one by seven.

Two leaves two. Four leaves four. Eight is seven plus one, so it leaves one.

Sixteen is fourteen plus two. It leaves two again!

Thirty-two leaves four, and sixty-four leaves one. Two, four, one, over and over.

Why? Each power is the one before, times two. So we can just double the remainder.

Double four is eight, which leaves one. Double one is two, and we're back at the start!

So the remainders repeat every three steps. The cycle length is three.

That means we only need N's remainder when we divide it by three.

If it leaves one, the remainder is two. If it leaves two, we get four. If zero, we get one.

Let's use the same trick again, one floor up. Divide powers of two by three.

Two leaves two. Four is three plus one, so it leaves one.

Eight leaves two, and sixteen leaves one. Two, one, two, one. A cycle of two!

So odd powers of two leave two. Even powers leave one.

Our N is two to the two thousand twenty-six. And two thousand twenty-six is even.

So N leaves one when divided by three.

Back to the first table. An exponent that leaves one gives the remainder two! Choice B.

Let's test a tiny tower. Two, to the power two squared, is two to the fourth, or sixteen.

The top two is even, so we'd predict two. Sixteen is fourteen plus two. It works!

## Solution 2: groups of eight

Here's a slicker way. Eight is seven plus one, so eight leaves one.

Eight times eight is seven plus one, times seven plus one.

Every piece of that has a seven in it, except one times one. So it leaves one!

The same goes for any number of eights multiplied together. They always leave one.

Now look at the exponent N with fresh eyes.

Pair up the twos: two to the two thousand twenty-six is four to the one thousand thirteen.

Four is three plus one. So, the same way, every power of four leaves one when divided by three.

So N is three times some number k, plus one.

Then two to the N splits into two to the three k, times one more two.

Two to the three k is eight to the k. That's a product of eights, so it leaves one.

One times two is two. The remainder is two again!

When would you pick this one? When you spot a power that's one more than a multiple of the divisor.

## Common traps

Choice D, four, is the trap from the start.

It's what you'd get if you thought N leaves two when divided by three. Two squared is four.

But only ODD powers of two leave two. Our top exponent, two thousand twenty-six, is even.

You'd also get four if you divided N by seven, not three. Always divide by the cycle length!

Choice A, one, is what you'd get if N were a multiple of three.

But N is made only of twos. It has no factor of three!

Choice C, three, is the cycle length, not a remainder. And choice E, six, never shows up.

Powers of two divided by seven only ever leave two, four or one.

So here's a great habit. For a tower, find the cycle first, then shrink the exponent.

## Your turn: a variant

Your turn! What is the remainder when three, raised to the power two to the two thousand twenty-six, is divided by seven?

Comment your answer, then pause the video and try it!

*(Pause and try it: 5 s countdown)*

## Variant: the answer

Divide powers of three by seven: three, two, six, four, five, one. A cycle of six!

So now we need N's remainder when divided by six.

Powers of two divided by six go two, four, two, four. Odd leaves two, even leaves four.

Two thousand twenty-six is even, so the exponent N leaves four. We need the fourth spot in the cycle.

Three to the fourth is eighty-one, which is seventy-seven plus four. This time, it's four!

## Recap

The big idea: remainders of powers repeat in a cycle. Find the cycle length first.

Then you only need the exponent's remainder when you divide it by that length. If the exponent is a power too, find its cycle too.

Keep climbing those towers, and see you at the next one!
