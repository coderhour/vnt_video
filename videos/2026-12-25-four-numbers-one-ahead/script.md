# Squares Add to 1: How Big Can the Sum Get?

## The question

Take four numbers. Their squares add up to just one.

Yet the numbers themselves can add up to two!

Now add a second rule. Here's our AMC 10-style question.

The squares of a, b, c and d add up to one. And a plus b equals c plus d plus one.

What is the largest possible value of a plus b plus c plus d?

Hi, I'm Vantee.

Is it one plus root three, all over two? Root two, root three, root six, or one plus root three?

These are real numbers. So fractions, roots and negatives are all allowed.

The second rule says the first pair is one ahead. Four halves make a tie, so they're out!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: share evenly

Welcome back! Let's call the total T.

The first pair is one ahead of the second pair. Set that extra one aside.

Now T minus one is left, and it splits into two equal parts.

So c plus d is T minus one, all over two.

Give the extra one back, and a plus b is T plus one, all over two.

Think of the squares as a budget. We can spend exactly one.

How should a pair share its sum, to spend the least? Let's test a sum of six.

Five and one cost twenty-six. Four and two cost twenty. Three and three cost only eighteen!

Here's why. Start both numbers at the middle, m. Move one up by k, and the other down by k.

Square both, and add. The plus two m k and the minus two m k cancel.

That leaves two m squared, plus two k squared. The k part is wasted budget!

The waste is zero only when k is zero. So an even share is the cheapest.

Share each pair evenly. Then a and b are each T plus one, over four.

And c and d are each T minus one, over four.

Next, total up the four squares. Four squared is sixteen, so everything sits over sixteen.

Multiply out both squares. The plus two T and the minus two T cancel again!

We're left with four T squared plus four, over sixteen. That's T squared plus one, over four.

That's the cheapest way to reach a total of T. And our budget is one.

So T squared plus one is at most four, and T squared is at most three.

That means T is at most root three. But can we really reach it?

Yes! Put T equals root three into our even shares. The first pair is still one ahead.

The cost is three plus one, over four. That's exactly one! The answer is root three, choice C.

## Solution 2: one fact, used twice

Here's a faster way, with one handy fact about any two numbers.

Square their sum, and square their difference. Then add those two results.

The result is always twice the sum of their squares.

Test it with three and one. Sixteen plus four is twenty, and that's twice ten.

Use it on a and b. Their difference squared is never negative, so let's drop it.

Now the square of a plus b is at most two a squared plus two b squared.

The same works for c and d. Let's write x for a plus b, and y for c plus d.

Add both lines. The four squares make one, so x squared plus y squared is at most two.

Here's the fun part. Use the SAME fact again, on x and y! Their difference is one.

So the total squared, plus one squared, is twice the squares of x and y together. That's at most four.

The total squared is at most three. And our even shares really do reach root three!

When would you pick this one? When sums, differences and squares show up together.

## Common traps

Choice A, one plus root three, all over two, is only a plus b. Don't forget c plus d!

Choice B, root two, spends the whole budget on a and b. Then the first pair is root two ahead, not one!

Choice E, one plus root three, doubles a plus b. But c plus d is one less, so take one away.

Choice D, root six, is what you'd get if you multiply the three by two before taking the root.

Here's a quick check. The total squared can't pass four, so the total can't pass two. D and E both do!

## Your turn: a variant

Your turn! Now the four squares add up to ten, and the first pair is TWO ahead.

What is the largest possible value of a plus b plus c plus d?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Let's use our fact. The pair sums, x and y, have squares that add to at most twice ten. That's twenty.

Use it again. The total squared, plus two squared, is at most twice twenty. That's forty.

Take away four. The total squared is at most thirty-six, so the total is at most six.

Can we reach it? The pairs must add to four and two. Share evenly: two, two, one, one.

Their squares are four, four, one and one. That makes ten, so it works! The answer is six.

## Recap

For a fixed sum, an equal share makes the squares add up to the least.

So share each pair evenly to stretch your budget. Then check that your numbers really work.

Happy solving!
