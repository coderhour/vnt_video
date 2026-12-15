# Only n = 8 Works? Perfect Square Trap

## The question

The tempting answer is eight. It's wrong.

A tiny n hides below it. Let's catch it!

Hi, I'm Vantee.

Here's today's AMC 10-style question.

Take n to the fourth, plus two n cubed, plus two n squared, plus eighty-one.

For which positive whole numbers n is that a perfect square? Add up all those n.

Choice A: two. B: eight. C: ten. D: sixteen. E: eighteen.

Call the whole number N. We want every positive n that makes N a perfect square.

Then we add all those numbers together. Careful: there could be more than one!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Squeeze between squares

Welcome back! The first three terms look almost like a perfect square.

Square n squared plus n. You get n to the fourth, plus two n cubed, plus n squared.

Our number has two n squared, so one n squared is left over.

So N is n squared plus n, all squared, plus n squared, plus eighty-one.

Check with n equals three: twelve squared is one hundred forty-four. Add nine and eighty-one: two hundred thirty-four.

Let's call n squared plus n the base, b. So N is b squared, plus an extra.

The very next square after b squared is b plus one, squared.

That's b squared, plus two b, plus one. No perfect square fits in between.

So the extra, n squared plus eighty-one, must be at least two b plus one.

Let's compare the extra with that gap: two n squared, plus two n, plus one.

At n equals eight, both are one hundred forty-five. A tie!

At n equals nine, the extra is one hundred sixty-two, but the gap is one hundred eighty-one.

The algebra agrees. Take n squared from both sides: eighty-one is at least n squared, plus two n, plus one.

That's n plus one, squared. So n plus one is at most nine, and n is at most eight.

At the tie, N lands right on the next square. Here b is seventy-two, so N is seventy-three squared.

That's five thousand three hundred twenty-nine. So n equals eight works!

For n of nine or more, N is stuck between two neighboring squares. No luck there.

But don't stop at eight. That's the trap!

For n under eight, the extra is bigger than the gap.

So the number can jump past the next square, and land on a later one.

Let's test n from one to seven. For n equals one, N is eighty-six: between nine squared and ten squared.

For n equals two, N is one hundred twenty-one. That's eleven squared. It works!

The rest, three through seven, all land between two squares, like two hundred thirty-four, between fifteen squared and sixteen squared.

So two and eight work. Two plus eight is ten. The answer is C, ten!

## Solution 2: Difference of squares

Here's another way. Say N equals m squared, for some whole number m.

Move b squared over: m squared minus b squared equals n squared plus eighty-one.

A difference of squares factors: m minus b, times m plus b. The two factors differ by two b.

And m is bigger than b, so the small factor is at least one. That gives the same squeeze as before!

Now factor pairs do the checking. For n equals eight, the target is one hundred forty-five, and two b is one hundred forty-four.

One times one hundred forty-five: they differ by one hundred forty-four. Perfect!

For n equals two, the target is eighty-five, and two b is twelve. Five times seventeen: they differ by twelve!

For n equals three, the target is ninety, and two b is twenty-four. No factor pair of ninety differs by twenty-four.

When would you pick this one? When a square minus a square shows up, turn it into factor pairs.

## Common traps

Now the traps. Eight is the one we warned you about: the squeeze finds it, then you stop too soon.

Choice A is the opposite slip: test a few small numbers, and quit before reaching eight.

Sixteen is what you'd get by multiplying two times eight, instead of adding.

Eighteen is what you'd get from n plus one equals negative nine, so n equals negative ten.

Drop its minus sign and add: eight plus ten is eighteen. But n must be positive.

## Your turn: a variant

Your turn! Same idea, new number: n to the fourth, plus two n cubed, plus two n squared, plus twenty-five.

What is the sum of all positive n that make it a perfect square?

Comment your answer, then pause and give it a go!

*(Pause and try it: 5 s countdown)*

Same rewrite: b squared, plus n squared, plus twenty-five.

The squeeze needs twenty-five to be at least n plus one, squared. So n is at most four.

At n equals four, b is twenty, and N is twenty-one squared: four hundred forty-one. It works!

Now the small cases: thirty, sixty-five, and one hundred seventy-eight. Sixty-five just misses sixty-four!

None of them is a square, so the sum is just four!

## Recap

Recap: write the number as a perfect square, plus an extra.

The extra must reach the next square, and that caps n.

Then test every small n below the cap. That's where sneaky answers hide!

Keep exploring, and I'll see you next time!
