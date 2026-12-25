# 1 to 8 in a Ring: Biggest Sum of Products? | AMC 10 Algebra

## The question

In plain order, these neighbor products add to one hundred seventy-six.

Tempting, but another order beats it!

Here's the puzzle. The numbers one to eight are placed around a circle in some order.

Multiply every pair of neighbors, then add up all eight products.

What is the largest possible sum?

Is it one hundred seventy-six, one hundred eighty-nine, one hundred ninety, one hundred ninety-one, or one hundred ninety-two?

Hi, I'm Vantee.

It's a circle, so every number has two neighbors, and there are eight products in all.

We choose the order. We want the biggest total, and a reason nothing can beat it.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Grow the ring

Welcome back! Let's grow the ring one number at a time, from big to small.

Every ring can be grown this way. Take out the one, then the two, and keep going up to five.

Only eight, seven, and six are left. In a ring of three, everybody is a neighbor of everybody.

So there's just one starting total. Fifty-six plus forty-two plus forty-eight is one hundred forty-six.

Now squeeze in the five. Which spot is best? Let's test the one between seven and six.

Seven and six stop being neighbors, so we lose their product, forty-two.

We gain seven times five and five times six. That's thirty-five plus thirty, or sixty-five.

Sixty-five minus forty-two is twenty-three, so the total goes up by twenty-three.

Between eight and six, it goes up by only twenty-two. Between eight and seven, only nineteen.

The two smallest neighbors won. Let's see why, with a picture!

The seven by six rectangle is the product we lose. The two strips are the products we gain.

The strips miss one little corner, two by one. But they cover the five by five square twice.

So the change is twenty-five minus two. That's our twenty-three!

Look at the corner. Its sides are the gaps: seven minus five is two, and six minus five is one.

Everyone in the ring is bigger than the newcomer, so the two smallest gaps are one and two.

So the best change is always the square of the newcomer, minus two.

With the five in, we have one hundred sixty-nine. It landed beside the six, so the four fits between them.

Sixteen minus two is fourteen more. That's one hundred eighty-three.

Each newcomer lands beside the number just above it, so the next best spot is always ready.

The three goes between four and five. Nine minus two is seven more: one hundred ninety.

The two goes between three and four. Four minus two is two more: one hundred ninety-two.

Last, the one goes between two and three. One minus two is negative one, so we LOSE one!

That leaves one hundred ninety-one. Every step was the best possible, so nothing beats it. Choice D!

## Solution 2: Count the gaps

Now a second way, using only gaps. Take the neighbors eight and six.

Their squares are sixty-four and thirty-six. The average of those is fifty.

The gap is two. Square it, and take half: that's two. Fifty minus two is forty-eight, their product!

This works for any pair, because the gap squared is both squares, minus twice the product.

Now go around the whole ring. Each number has two neighbors, so half its square counts twice.

That's every square once, and those add to two hundred four.

So the total is two hundred four, minus half of all the squared gaps. We want small gaps!

Going around, we climb from one to eight and come back. The gaps add to at least fourteen.

Nearly equal gaps keep the squares small. So split fourteen into eight gaps: six twos and two ones.

Their squares add to twenty-six, and half of that is thirteen.

Two hundred four minus thirteen is one hundred ninety-one again!

When would you pick this one? When you want to double-check an order without adding all the products.

## Common traps

Choice A, one hundred seventy-six, is the plain order. It wastes the eight by putting it next to one.

Choice B, one hundred eighty-nine, is what you'd get if you forgot the product one times two.

Choice C, one hundred ninety, is what you'd get if you swapped the one and the two.

Choice E, one hundred ninety-two, is the ring before the one joins. That's only seven numbers.

## Your turn: a variant

Your turn! Now the numbers one to seven are placed around a circle in some order.

What is the largest possible sum of the seven neighbor products?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Start with seven, six, and five. Forty-two plus thirty plus thirty-five is one hundred seven.

The four brings sixteen minus two, so fourteen more. That's one hundred twenty-one.

The three adds seven, and the two adds two. Now we have one hundred thirty.

The one takes away one. So the answer is one hundred twenty-nine!

## Recap

To make neighbor products big, put big numbers next to big numbers.

Start with the biggest three. Then squeeze in each next number between the two smallest in the ring.

Now go try the variant again without me!
