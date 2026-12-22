# Floor of Root n Plus Root of n Plus One

## The question

The tempting answer is eleven. It's wrong, and here's the trap.

For how many positive integers n is the floor of root n plus root of n plus one equal to twenty?

The floor of a number is the greatest whole number less than or equal to it.

Hi, I'm Vantee.

We want the sum of these two roots to be at least twenty, but less than twenty-one.

Our job: count every whole number n that does that.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Guess, then check the edges

Let's guess first. The two roots are almost equal, so the sum is about two root n.

Two times root n is twenty when root n is ten, so n is near one hundred.

It is twenty-one when root n is ten and a half, so n is near one hundred ten.

As n grows, both roots grow, so the sum only goes up.

A guess is not a proof, so let's check the edges exactly.

At n equals ninety-nine, root ninety-nine is less than ten, and root one hundred is exactly ten.

So that sum is less than twenty. Too small.

At n equals one hundred, we get ten plus root one hundred one, which is more than twenty.

So one hundred is the first n that works.

For the top edge, let's square the sum, since whole numbers are easier to compare.

At n equals one hundred nine, the two roots squared add to two hundred nineteen.

The middle term is two times the root of one hundred nine times one hundred ten.

That product is eleven thousand nine hundred ninety, just under one hundred ten squared.

So the square of the sum is less than two hundred nineteen plus two hundred twenty.

That's four hundred thirty-nine, under twenty-one squared, four hundred forty-one. Still twenty!

At n equals one hundred ten, the two roots squared add to two hundred twenty-one.

This time the product is twelve thousand two hundred ten, over one hundred ten squared.

So the square is over two hundred twenty-one plus two hundred twenty: four hundred forty-one.

The sum has passed twenty-one, so one hundred ten is too big.

So n runs from one hundred to one hundred nine.

That's one hundred nine minus one hundred, plus one, which makes ten numbers.

The answer is B, ten.

## Solution 2: Trap the square

Here's a slicker way that works for any target.

Square the sum for any n: we get two n plus one, plus two times the root of n squared plus n.

Now, n squared plus n is more than n squared.

And it is less than n plus one over two, squared, which is n squared plus n plus one over four.

So the root of n squared plus n sits between n and n plus one over two.

Double it and add two n plus one: the square sits between four n plus one and four n plus two.

Those are next-door whole numbers, so no whole number fits strictly between them.

For a floor of twenty, the square must be at least four hundred, and under four hundred forty-one.

Four hundred can't sit inside the gap, so four n plus one must be at least four hundred.

So our number n is at least ninety-nine and three quarters, which means at least one hundred.

Four hundred forty-one can't sit inside the gap either, so four n plus two is at most that: n is at most one hundred nine.

Again, one hundred to one hundred nine: ten numbers.

When would you pick this one? When the target is big, or the edges are messy to check.

## Common traps

Now the traps. Choice C, eleven, treats the sum as exactly two times root n.

Then the numbers n from one hundred to one hundred ten all seem to work. That's eleven numbers.

But at one hundred ten, the real sum is already past twenty-one. Two root n is a bit too small.

Choice A, nine, is what you'd get from one hundred nine minus one hundred, counting one end only.

Choice D, twenty, is what you'd get if you squared the sum and dropped the middle term.

Then n runs from two hundred to two hundred nineteen. That's twenty numbers.

Remember: the square of a sum is NOT just the squares added.

Choice E, twenty-one, is that same slip, if you also let the square equal four hundred forty-one.

## Your turn: a variant

Your turn! How many positive integers n make that same floor equal to fifteen?

Pause the video and give it a try!

*(Pause and try it: 5 s countdown)*

Same trick: the square must be at least two hundred twenty-five, and under two hundred fifty-six.

Four n plus one at least two hundred twenty-five gives n at least fifty-six.

Four n plus two at most two hundred fifty-six gives n at most sixty-three.

From fifty-six to sixty-three is eight numbers. The answer is eight!

Two times root n would give seven here, because it misses fifty-six. Same trap, other edge!

## Recap

For the floor of a sum of roots, square it, and trap the square between next-door whole numbers.

No whole number hides in that gap, so the edges come out exact.

Keep exploring, and I'll see you next time!
