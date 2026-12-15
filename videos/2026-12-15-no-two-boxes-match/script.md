# 15 Balls, 4 Boxes, No Two the Same | AMC 10-Style Level 5

## The question

Fiona's first move: one ball in every box. Here, that move is a trap!

Hi, I'm Vantee.

Today's AMC 10-style puzzle: fifteen identical balls go into four different boxes.

No two boxes may hold the same number of balls, and a box may be empty. How many ways?

Choice A, eighteen. Choice B, one hundred forty-four. Choice C, two hundred eighty-eight.

Choice D, four hundred thirty-two. Or choice E, eight hundred sixteen.

The balls all look alike, so only how many balls each box holds matters.

The four counts must be all different, and one of them may be zero.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: list the counts

Welcome back! Let's make a list. First, forget the boxes and find the four counts, small to big.

Case one: a box is empty. The other three counts are different and add to fifteen.

Start with one: the set one, two, twelve, up to the set one, six, eight. Five sets.

Start with two: two, three, ten, up to two, six, seven. Four sets.

Start with three: three, four, eight, and three, five, seven. Then four, five, six.

Five, six, seven is already eighteen, too big. So five plus four plus two plus one: twelve sets.

Case two: no box is empty. Now we need four different counts, each at least one.

One, two, three, nine. One, two, four, eight. One, two, five, seven.

One, three, four, seven. One, three, five, six. And two, three, four, six.

That's six sets. Twelve plus six: eighteen sets of counts in all.

But the boxes are different! Each set can be handed to the boxes in many orders.

The first box takes any of four counts, the next any of three, then two, then one.

Four times three times two times one: twenty-four orders for every set.

Eighteen sets, twenty-four orders each. So the number of ways is…

Four hundred thirty-two! Choice D.

## Solution 2: the staircase trick

Faster way: stack the counts as columns. Each is at least one taller than the one before.

So every set hides a staircase of zero, one, two and three balls. That's six balls. Take it away!

Nine balls are left, in columns that never get shorter. Now repeats are allowed!

Some columns can be empty, so split nine into at most four parts. Order doesn't matter.

One part: just nine. Two parts: eight and one, seven and two, six and three, five and four.

Three parts: seven stacks. Four parts: six, and they match the six sets with no empty box!

One plus four plus seven plus six: eighteen again. Times twenty-four, four hundred thirty-two.

When would you pick this one? When the list would get long, like with fifty balls.

## Common traps

Choice A, eighteen, counts the sets but forgets that the boxes are different.

Choice B, one hundred forty-four, is Fiona's first move: one ball in every box.

That throws away every placement with an empty box. Only six sets are left, times twenty-four.

Choice C, two hundred eighty-eight, is what you'd get if you kept only the twelve empty box sets.

Choice E, eight hundred sixteen, ignores the all different rule.

Fifteen balls and three dividers: eighteen choose three counts every way to share.

## Your turn: a variant

Your turn! Ten identical balls go into three different boxes.

No two boxes may hold the same number, and a box may be empty. How many ways?

Pause the video and try the staircase trick!

*(Pause and try it: 5 s countdown)*

The staircase is zero, one and two balls. Take those three away, and seven are left.

Seven in one part, two parts or three parts: one way, three ways, four ways. Eight sets.

Each set has three times two times one, six orders. Eight times six makes…

Forty-eight!

## Recap

Here's the big idea. Sort the counts, then shave off a staircase: zero, one, two, three.

All different turns into repeats allowed. Then multiply by the orders for the boxes.

Stack some coins tonight, and build your own staircase towers. Happy stacking!
