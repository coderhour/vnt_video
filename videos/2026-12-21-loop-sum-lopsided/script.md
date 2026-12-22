# a + b + c = 6: Why Equal Numbers Lose | AMC 10-Style Level 5

## The question

The tempting answer is twenty-four: make all three numbers equal.

It's wrong. Here, being fair is the trap.

Hi, I'm Vantee.

In this AMC 10-style problem, a, b and c are non negative real numbers that add up to six.

What is the largest possible value of a squared b, plus b squared c, plus c squared a?

Choice A, twenty-four. Choice B, twenty-seven. Choice C, thirty-two.

Choice D, thirty-six. Or choice E, forty-eight.

Non negative means each number is zero or more. Zero is allowed!

Notice the pattern: a leads to b, b leads to c, and c leads back to a. It's a loop.

We want the biggest total this loop can make.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Explore first

Let's start by testing a few cases. It's a great first move.

All equal: two, two, two. Each term is four times two, which is eight. Total, twenty-four.

Now push one number to zero. Take c equals zero, and only a squared b is left.

Try three, three, zero. That's nine times three, which is twenty-seven. Better!

Let's make a table. With c at zero, a plus b is six.

a equals one gives five. Two gives sixteen. Three gives twenty-seven.

Four gives sixteen times two, thirty-two. Five gives twenty-five times one, twenty-five.

So four, two, zero gives thirty-two. Order matters: two, four, zero gives only sixteen.

But a table is only a guess. Could a c above zero beat thirty-two? Let's prove it can't.

## Solution 1: squeeze and check

First, a fair move. Shift all three numbers one seat around the loop.

The total stays exactly the same. Every term just moves to a new spot.

Shift up to two times, and any number can land in seat b.

So let's put the middle-sized number in seat b. Now b sits between a and c.

Here's the squeeze. Compare our total with b times a plus c, squared.

Expand it: a squared b, plus two a b c, plus b c squared.

Subtract our total. The difference is two a b c, plus b c squared, minus b squared c, minus c squared a.

That's the same as a b c, plus c times a minus b, times b minus c.

With b in the middle, a minus b and b minus c share a sign. Their product is never negative.

And c and a b c are never negative either. So the difference is zero or more.

So our total is at most b times a plus c, squared.

Now let x be a plus c, and y be b. Then x plus y is six, and we want x squared y.

Since y is six minus x, x squared y is x squared times six minus x. Check this by expanding: thirty-two minus x squared times six minus x equals x minus four, squared, times x plus two.

A square is never negative, and x plus two is positive. So x squared y is at most thirty-two.

It reaches thirty-two only at x equals four, y equals two. And four, two, zero hits it exactly.

The winner of our table was right. The maximum is thirty-two. Choice C!

## Solution 2: the AM-GM finish

Here's a faster finish after the squeeze, if you know AM-GM.

Non negative numbers with a fixed sum have the biggest product when they're all equal.

Split x squared y into four, times x over two, times x over two, times y.

The three parts x over two, x over two and y add to six. Equal parts are two each.

So their product is at most two times two times two, which is eight. Times four, that's thirty-two!

When would you pick this one? When you see a square times a single number, with a fixed sum.

## Common traps

Now the traps. Choice A, twenty-four, comes from making all three equal.

Equal often wins when swapping two letters changes nothing. Here, a swap changes the total.

Choice B, twenty-seven, comes from three, three, zero. It's real, but four, two, zero beats it.

It splits the six evenly between a and b. But a is squared, so a deserves the bigger share.

Choice D, thirty-six, and choice E, forty-eight, are bigger than thirty-two.

We proved nothing beats thirty-two, so no choice of a, b and c reaches them.

## Your turn: a variant

Your turn. Now a plus b plus c equals nine, all non negative. What is the largest value of the same loop?

Pause the video and try it. Start with the squeeze!

*(Pause and try it: 5 s countdown)*

Same squeeze. Put the middle number in seat b. The loop is at most b times a plus c, squared.

Let x be a plus c, and y be b. Now x plus y is nine.

The parts x over two, x over two and y add to nine. Equal parts are three each.

So x is six and y is three. The parts multiply to twenty-seven, and four times that is one hundred eight.

Check it with six, three, zero: thirty-six times three is one hundred eight!

## Recap

For a loop sum with a fixed total, test the edges, not just equal numbers.

Then put the middle number in seat b, squeeze down to b times a plus c, squared, and balance the parts.

Keep exploring!
