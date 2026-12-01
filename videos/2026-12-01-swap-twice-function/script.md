# f(f(n)) = n: Which f(0) Work? | AMC 10-Style Level 5

## The question

Swap jackets, then swap back: you're home again!

Today's function plays the same game.

Here's the question. A function f turns integers into integers.

Rule one: f of n, plus f of the next number, equals two n plus one.

Rule two: f of f of n equals n. Use f twice, and you're back to n.

How many integers from minus one hundred to one hundred could be f of zero?

Choice A: fifty. B: one hundred. C: one hundred one.

Choice D: one hundred two. E: two hundred one.

Hi, I'm Vantee.

Both rules must hold for EVERY integer n, negative ones too.

We don't know f of zero yet. Let's call it c, and find which c can work.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: build a table

Welcome back! Let's make a table, starting from f of zero equals c.

Put n equals zero in rule one. f of zero plus f of one is one. So f of one is one minus c.

Now n equals one. f of one plus f of two is three. So f of two is two plus c.

Then n equals two. f of two plus f of three is five. So f of three is three minus c.

Going left works too. f of minus one plus f of zero is minus one.

So f of minus one is minus one minus c.

Spot the pattern? Even numbers get plus c. Odd numbers get minus c.

Check rule one on any pair of neighbors. One of them is even, the other is odd.

Add them, and the plus c and the minus c cancel. Rule one holds!

Rule one fixes every next value, so this is the ONLY function it allows.

Now rule two. Use f twice on an even number n. The first step gives n plus c.

Case one: c is even. Then n plus c is even too, so f adds c again.

We land on n plus two c. That's back to n only when c is zero.

With c equal to zero, f of n is just n. Using it twice still gives n. So zero works!

Case two: c is odd. Then n plus c is odd, so f subtracts c. That brings us back to the number n!

Odd n works too. n minus c is even, so f adds c back. Back to n again!

So c works exactly when c is odd, or c is zero.

Let's count the odd numbers from minus one hundred to one hundred.

From one to ninety-nine there are fifty. From minus ninety-nine to minus one, fifty more.

That's one hundred odd numbers. Add zero, and we get one hundred one.

The answer is one hundred one, choice C!

## Solution 2: test zero first

Here's a faster way to find the suspects. Put n equals zero into rule two.

f of f of zero is zero. And f of zero is c, so f of c must be zero.

If c is even, f of c is c plus c, which is two c. That's zero only when c is zero.

If c is odd, f of c is c minus c. That's zero for every odd c!

So only odd numbers or zero can work, and Solution 1 showed they all do.

Picture c equal to one. f pairs each even n with n plus one, like jacket partners.

When would you pick this one? Plug in an easy number first to shrink the list of suspects.

## Common traps

Choice A, fifty, counts only the positive odd numbers. The negative ones work too!

Choice B, one hundred, finds every odd value but forgets that zero works.

Choice D, one hundred two, is one too many.

It's what you'd get by counting one hundred one odd numbers, then adding zero.

Choice E, two hundred one, lets every value through. It uses rule one and skips rule two.

## Your turn: a variant

Your turn! Same two rules for f.

How many integers from minus thirty to forty could be f of zero?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Welcome back! Same test: c must be odd, or zero.

From minus twenty-nine to minus one there are fifteen odd numbers. From one to thirty-nine, twenty.

That's thirty-five odd numbers. Add zero, and the answer is thirty-six!

## Recap

First, use the easy rule to write f with just one unknown, c.

Then test the hard rule with even and odd cases.

Keep that pencil moving!
