# Fraction Dominoes That Never End | AMC 10-Style Level 5

## The question

This sum never ends, yet its total is one neat fraction.

Can you find it?

Hi, I'm Vantee.

Today's AMC 10-style puzzle is a sum that goes on forever.

Each term is n, over n to the fourth plus four, for n equals one, two, three, and so on.

The first terms are one over five, two over twenty, and three over eighty-five.

Choice A, one over four. Choice B, three over eight. Choice C, one over two.

Choice D, three over four. Or choice E, three over two.

The terms shrink so fast that the running total closes in on one number.

Our job is to find that number. We can't add forever, so let's hunt for a shortcut.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: make a list

Welcome back! Our strategy: turn every term into a subtraction, so that pieces cancel.

One over A minus one over B is B minus A, over A times B. That's the gap over the product.

So let's write each bottom as a product, and watch the gap.

The first bottom, five, is one times five. The gap is four, and the top is one.

Twenty has a few pairs. Let's use two times ten: the gap is eight, and the top is two.

Eighty-five is five times seventeen. The gap is twelve, and the top is three.

In these pairs, the gap is four times the top. Let's test n equals four.

Four to the fourth is two hundred fifty-six. Add four: two hundred sixty, which is ten times twenty-six.

That gap is sixteen, and sixteen is four times four. The pattern holds!

So one over A minus one over B is four times our term. We need a quarter of it.

The first term is a quarter of this: one over one, minus one over five.

The second term is a quarter of this: one over two, minus one over ten.

The third term is a quarter of this: one over five, minus one over seventeen.

See the dominoes? Minus one fifth in the first term meets plus one fifth in the third.

If the pattern keeps going, each minus piece cancels a plus piece two terms later.

Which plus pieces have no partner? Only the first two: one over one, and one over two.

And the minus pieces still waiting for a partner shrink toward zero.

One plus one over two is three over two. A quarter of that is three over eight. That's choice B!

## Solution 2: prove the pattern

A pattern isn't a proof, though. Let's see WHY it works, starting with the bottom.

Take n to the fourth plus four. Add four n squared to make a perfect square.

Now n to the fourth, plus four n squared, plus four, is n squared plus two, all squared.

We added four n squared, so take it away again. And four n squared is two n, squared.

That's a difference of two squares: p squared minus q squared is p minus q, times p plus q.

So the bottom is n squared minus two n plus two, times n squared plus two n plus two.

Check with n equals two: the factors are two and ten, and two times ten is twenty. It works!

Call the small factor A, and the big factor B. Their gap is four n, four times our top!

Now A is n minus one, squared, plus one. And B is n plus one, squared, plus one.

From n minus one up to n plus one is two steps. So each B is the A from two terms later.

Stop after ten terms. Four pieces survive: one over one, one over two, and two minus pieces.

Those are minus one over one hundred one, and minus one over one hundred twenty-two.

Stop later, and both get as tiny as you like. So we close in on a quarter of three over two.

That's three over eight again. Pick this way when you need to be sure a pattern never breaks.

## Common traps

Choice A, one over four, is what you'd get by keeping only the first piece: a quarter of one.

But the partners sit two terms apart, so two plus pieces survive, not one.

Choice E, three over two, is what you'd get if you forgot the quarter.

Choice D, three over four, is what you'd get with a half in front. But the gap is four n, not two n.

Choice C, one over two, is what you'd get with both slips: a half in front, and only the first piece.

## Your turn: a variant

Your turn! Add eight n, over n to the fourth plus four. Start at n equals two, and go on forever.

Same bottoms, but new tops and a new starting place. What's the total?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Variant: the answer

The gap is still four n. Eight n is two times that, so now there's a two in front.

The first term gives one over two, minus one over ten. The next gives one over five, minus one over seventeen.

Partners are still two terms apart, so one over two and one over five survive.

Together they make seven over ten. Double it, and the total is seven over five!

## Recap

A scary fourth power on the bottom? Add and subtract a square to factor it.

Split each term, then ask how far apart the partners sit. That tells you which pieces survive.

Keep that pencil moving!
