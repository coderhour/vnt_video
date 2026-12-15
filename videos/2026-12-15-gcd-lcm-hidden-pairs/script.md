# Is (7, 33) the Only Pair? | AMC 10 GCD LCM Number Theory

## The question

Seven and thirty-three solve this. Are they the only pair? Guess now.

Two more pairs are hiding. Let's find them!

Today's AMC 10-style puzzle: positive whole numbers a and b, with a at most b.

The L C M of a and b, plus six times a plus b, equals two a b plus nine times their G C D.

Add up a plus b over all such pairs. What's the total?

Choice A: forty. Choice B: forty-four. Choice C: forty-eight.

Choice D: fifty-two. Choice E: fifty-six.

The G C D is the biggest number dividing both. The L C M is the smallest number they both divide.

So find every pair that works, then add up all their sums.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Pull out the GCD

Welcome back! An equation with both G C D and L C M? Pull out the G C D.

Call the G C D g. Then a is g times x, and b is g times y.

Here x and y share no common factor. If they did, g wouldn't be the greatest.

Like twelve and eighteen: g is six, x is two, y is three. The L C M, thirty-six, is six times two times three.

So the L C M is always g times x times y. Put it all in, and divide every term by g.

Gather the x y terms. Our key equation: two g minus one, times x y, equals six x plus six y minus nine.

## Solution 1: factor for each g

Start with g equals one. Two g minus one is one, so x y equals six x plus six y minus nine.

Move the x and y terms left: x y minus six x minus six y equals minus nine.

Notice: x minus six, times y minus six, multiplies out to that same left side, plus thirty-six.

So add thirty-six to both sides: x minus six, times y minus six, equals twenty-seven.

One times twenty-seven gives x seven, y thirty-three. Our first pair: seven, thirty-three!

Three times nine gives nine and fifteen. Both are multiples of three: cross it out.

Negative factor pairs make one number negative, so they're out too.

Now g equals two. Two g minus one is three: three x y minus six x minus six y equals minus nine.

Multiply by three and add thirty-six: three x minus six, times three y minus six, equals nine.

Take a three out of each factor: x minus two, times y minus two, equals one.

One times one gives x and y both three. They share a three: cross it out.

But minus one times minus one is also one! Then x and y are both one.

So a and b are both two. Check the left side: two plus twenty-four is twenty-six.

The right side: eight plus eighteen, also twenty-six. It works!

Now g equals three. Two g minus one is five: five x y minus six x minus six y equals minus nine.

Multiply by five and add thirty-six: five x minus six, times five y minus six, equals minus nine.

A negative product, so the smaller factor is negative. Five x minus six is negative only when x is one.

Then it's minus one, so five y minus six is nine, and y is three.

x is one, y is three, no common factor. Times three: the pair three, nine!

See the right sides? Twenty-seven, nine, minus nine. They drop by eighteen each time.

For g four or more, the right side is negative. But each factor is at least seven minus six, which is one.

Two positive factors can't make a negative. So there are no more pairs.

Forty plus four plus twelve is fifty-six! The answer is E.

## Solution 2: squeeze it

Second way: squeeze the key equation. Since x is at most y, the right side is less than twelve y.

So two g minus one, times x, times y, is under twelve y. Divide by y: two g minus one, times x, is under twelve.

Try x equals one. The key equation becomes two g minus one, times y, equals six y minus three.

So seven minus two g, times y, equals three. Then seven minus two g is one or three.

That's g three with y three, or g two with y one: the pairs three, nine and two, two!

For x two or more, two g minus one is under six, so g is at most three. A short table leaves only seven, thirty-three.

When would you squeeze? When one side grows much faster than the other.

## Common traps

Choice A, forty, is what you'd get if you only tried g equals one.

Choice B, forty-four, is what you'd get if you stopped when the right side turned negative.

Choice C, forty-eight, adds x plus y, which is four, for the pair three, nine. But a plus b is twelve.

Choice D, fifty-two, misses minus one times minus one, and loses the pair two, two.

And keeping the pair nine and fifteen would give eighty, not even a choice. Always check for a common factor.

## Your turn: a variant

Your turn! The L C M of a and b, plus two times a plus b, equals two a b plus their G C D.

Again a is at most b. Add up a plus b over all pairs.

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Variant: the answer

Pull out g: two g minus one, times x y, equals two x plus two y minus one.

For g one, x minus two, times y minus two, equals three. That's the pair three, five.

For g two, three x minus two, times three y minus two, equals one. So x and y are one: the pair two, two.

From g three on, the right side is negative but both factors are positive. Eight plus four is twelve!

## Recap

G C D and L C M together? Pull out the G C D, factor, and cross out pairs with a common factor.

Now go try the variant again without me!
