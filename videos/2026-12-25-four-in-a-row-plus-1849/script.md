# Four in a Row Plus 1849: A Square? | AMC 10 Number Theory

## The question

Multiply four numbers in a row, then add this.

Perfect squares: a few, or endless? Guess!

Here's the AMC 10-style question. Multiply n, n plus one, n plus two, and n plus three.

Then add one thousand eight hundred forty-nine. For how many positive integers n is that a perfect square?

Hi, I'm Vantee.

Choice A: two. Choice B: three. Choice C: four. Choice D: seven. Choice E: eight.

Let's test n equals one. The product is twenty-four, and the total is one thousand eight hundred seventy-three.

That's between forty-three squared and forty-four squared, so n equals one fails.

We want to count EVERY n that works, even the big ones.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Pair, Then Factor

Let's look at the product alone. One times two times three times four is one less than twenty-five.

Next, two times three times four times five is one hundred twenty. That's one less than one hundred twenty-one!

One below a square, both times! To see why, pair the outer numbers, and pair the inner numbers.

Draw the outer pair as a rectangle: n tall, and n plus three wide.

Cut off the last column, turn it, and lay it on top.

Now it's n plus one tall and n plus two wide, except for two missing squares.

So the inner product is always exactly two more than the outer product.

Let's call the number between them x. The outer product is x minus one, and the inner is x plus one.

Multiply those, and we get x squared minus one. That's our pattern!

Now add one thousand eight hundred forty-nine. Our total is x squared plus one thousand eight hundred forty-eight.

We want that to be a square, y squared. So y squared minus x squared is one thousand eight hundred forty-eight.

A difference of squares factors: y minus x, times y plus x.

These two factors are two x apart, so they're both even or both odd.

Their product is even, so both must be even. Let's cut each one in half!

The halves multiply to four hundred sixty-two. And the big half minus the small half is exactly x.

Four hundred sixty-two is two times three times seven times eleven. Sharing out those primes gives eight factor pairs.

Subtract inside each pair. That gives eight values of x, from four hundred sixty-one down to one.

But x has to come from an n. So x minus one must equal n times the quantity n plus three.

Four hundred sixty is twenty times twenty-three. So n equals twenty works!

Seventy is seven times ten, and eighteen is three times six. So seven and three work too!

Two hundred twenty-eight falls between thirteen times sixteen and fourteen times seventeen. No whole number n fits there.

One hundred fifty, fifty-eight and thirty fall into gaps the same way.

The last x is one. That needs n equals zero, which isn't positive.

Check n equals three. Three hundred sixty plus our extra is two thousand two hundred nine, or forty-seven squared!

So n can be three, seven or twenty. That's three values, choice B!

## Solution 2: The Odd Square Test

Here's a faster way to check that list. Draw a square with side two n plus three.

Inside are four blocks of n squared, twelve strips of n, and nine small squares.

Now, x is n squared plus three n, plus one. So four x is four n squared, plus twelve n, plus four.

The big square has five more. So four x plus five must be an odd perfect square.

Start with four hundred sixty-one. Four times that, plus five, is one thousand eight hundred forty-nine.

The number from the question! It's forty-three squared. So two n plus three is forty-three, and n is twenty.

Seventy-one gives seventeen squared, so n is seven. Nineteen gives nine squared, so n is three.

The value one gives three squared. That's n equals zero again, so it's out.

The other four values of x all land between two perfect squares. They're out too.

For small values, hunt for n directly. For big ones, the odd square test is quicker.

## Common traps

Choice C, four, counts x equals one. But that's n equals zero, and zero isn't positive.

Choice D, seven, drops x equals one, but trusts all seven other values of x.

Choice E, eight, counts every factor pair and never checks for an n.

Choice A, two, is what you'd get if you tested only small n and stopped before twenty.

## Your turn: a variant

Your turn! Take four numbers in a row again, but now add one thousand three hundred sixty-nine.

For how many positive integers n is the result a perfect square?

Pause the video, and hunt for every n!

*(Pause and try it: 5 s countdown)*

Now y squared minus x squared is one thousand three hundred sixty-eight. The halves multiply to three hundred forty-two.

That has six factor pairs. Subtract inside each one to get six values of x.

Three hundred forty is seventeen times twenty, and twenty-eight is four times seven. Those two work!

One of the others needs n equals zero, and three have no n. So the answer is two!

## Recap

Four whole numbers in a row always multiply to one less than a perfect square.

Turn that into a difference of squares, list the factor pairs, and check each x for a positive n.

Keep exploring!
