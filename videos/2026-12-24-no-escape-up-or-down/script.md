# 3 Up or 4 Down: You Can't Escape! | AMC 10 Pigeonhole

## The question

Scramble a long list of numbers any way you like.

Some order ALWAYS survives!

Maya lists some different numbers in a row. What is the fewest she must list to be sure of a pattern?

The pattern: three numbers increasing left to right, or four numbers decreasing left to right.

These numbers need not be next to each other.

Is it six, seven, eight, twelve, or thirteen?

Hi, I'm Vantee.

Look at five, two, eight, one, nine. See two, eight, nine? That's a rising three, even with gaps.

A falling four works the same way, going down.

But a lucky list isn't enough. We want a length where EVERY order has one or the other.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Two Teams

Let's plan for the worst case. How long can a row of numbers dodge both patterns?

A falling three is allowed. So start with three, two, one.

Next, jump up and fall again: six, five, four.

A rising chain takes at most one number from each block. That's only two numbers.

A falling chain must stay inside one block. That's only three numbers.

So six numbers can dodge both patterns. Six is not enough!

Could a cleverer list be longer? Take any list with no rising three, and split it into two teams.

Walk left to right. If nothing smaller came before a number, it joins the Low team.

If something smaller did come before, it joins the Climb team.

Let's use the list four, two, six, one, five, three.

The Low team is four, two, one. The Climb team is six, five, three. Both teams fall!

Is that luck? No. Each Low number is smaller than everything before it, so the Low team always falls.

Now suppose a later Climb number were bigger than an earlier Climb number.

The earlier Climb number already has something smaller before it. That would make a rising three!

We ruled that out, so the Climb team must fall too.

Now dodge the falling four as well. Each team can hold at most three numbers.

Two teams of three make six numbers at most.

So a seventh number always forces a pattern.

The fewest is seven, choice B!

## Solution 2: The Seating Chart

Here's another way. Give every number two scores.

Its up score is the length of the longest rising chain that ends there.

Its down score is the length of the longest falling chain that ends there.

Use the same list, and look at the five. The chain two, five rises, so its up score is two.

Six then five is a falling chain, so its down score is two.

In a dodging list, the up score is one or two. The down score is one, two, or three.

Two columns times three rows makes six seats.

Can two numbers share a seat? Compare an earlier number with a later number.

If the later number is bigger, it makes the rising chain longer. Its up score is higher.

If the later number is smaller, it makes the falling chain longer. Its down score is higher.

So no two numbers share a seat. Six seats, six numbers at most.

A seventh number has no seat, so a pattern must appear. Seven again!

The two teams show you why it works. The chart is quick when the pattern sizes change.

## Common traps

Choice A, six, is the longest list that dodges. You need one more number to be sure.

Choice D, twelve, is three times four. But a dodging list never reaches three up or four down.

So lower both numbers first: two times three.

Choice E, thirteen, is twelve plus one. The plus one is right, but the twelve is not.

Choice C, eight, is what you'd get from two times four. That lowers the three but forgets the four.

## Your turn: a variant

Your turn! Now Maya wants four numbers increasing, or four numbers decreasing.

What is the fewest numbers she must list to be sure?

Pause here, and draw your own seating chart!

*(Pause and try it: 5 s countdown)*

In a dodging list, both scores can only be one, two, or three.

Three times three makes nine seats, so nine numbers at most.

And nine can dodge: three, two, one, then six, five, four, then nine, eight, seven.

One more number forces a pattern. The answer is ten!

## Recap

Find the longest list that dodges, prove nothing longer can, then add one.

To prove it, give each number its own seat, and count the seats.

See you at the next one!
