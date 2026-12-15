# Octagon Corners 1–4, No Neighbors Sum to 5 | AMC 10 Counting

## The question

Kofi numbers this octagon five hundred twelve ways. Which rule did he forget?

Hi, I'm Vantee.

Today's AMC 10-style puzzle: give each corner of an octagon a number from one to four.

Two corners joined by an edge must get different numbers, and they can't add up to five.

The eight corners are labeled, so each pattern counts on its own, even after a turn.

In how many patterns do all four numbers show up at least once?

Is it one hundred ninety-six, three hundred ninety-two, four hundred forty-eight, four hundred fifty, or five hundred twelve?

So neighbors can't match, and they can't be one and four, or two and three.

And somewhere on the octagon, we must see a one, a two, a three and a four.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: two teams take turns

Welcome back! Let's draw a friend map: which numbers may sit side by side?

One can't sit next to one, and it can't sit next to four. So one's only neighbors are two and three.

Four is the same: its neighbors can only be two or three.

And two and three can only sit next to one or four.

So the numbers split into two teams: one and four, and two and three.

Every edge joins the two teams. So as you walk around the octagon, the teams take turns.

The four odd corners hold one team, and the four even corners hold the other.

Every pair across the two teams is allowed. So each team fills its corners without the other.

First choice: which team takes the odd corners? That's two ways.

Now fill the four corners of the one and four team. Each gets a one or a four: two to the fourth, sixteen ways.

But both numbers must show up. Two of those sixteen fail: all ones, and all fours. That leaves fourteen.

The two and three team works the same way: sixteen minus two, fourteen ways.

So the number of patterns is two times fourteen times fourteen, which makes…

Three hundred ninety-two. Choice B!

## Solution 2: subtract the misses

Here's a second way: count every pattern, then remove the ones that miss a number.

Without the all-four rule, we get two times sixteen times sixteen. That's five hundred twelve.

Take the patterns with no number one.

Then the team of one and four is all fours: two times one times sixteen, thirty-two.

Any of the four numbers can be the missing one: four times thirty-two, one hundred twenty-eight.

But a pattern missing two numbers, like one and two, got taken away twice.

Missing one and four can't happen: that team would be empty. So the pair has one from each team.

That's two times two, four pairs, and each leaves two patterns, like fours and threes. Add back eight.

Missing three numbers is impossible, since a number can't sit next to itself.

Five hundred twelve minus one hundred twenty-eight plus eight is three hundred ninety-two. Same answer!

When would you pick this one? When every number must appear, count the misses instead.

## Common traps

Choice E, five hundred twelve, is Kofi's count. It forgets that all four numbers must appear.

Choice A, one hundred ninety-six, is fourteen times fourteen. It forgets the teams can swap odd and even corners.

Choice D, four hundred fifty, takes away only one bad filling per team: two times fifteen times fifteen.

Choice C, four hundred forty-eight, is what you'd get if only one team had to use both its numbers.

That's two times fourteen times sixteen. But the other team needs both its numbers too.

## Your turn: a hexagon

Your turn! Same rules on a hexagon with six labeled corners. How many patterns use all four numbers?

Pause the video and work it out. Then check your answer with mine!

*(Pause and try it: 5 s countdown)*

## A hexagon: the answer

The same two teams take turns, and there are two ways to pick which team gets the odd corners.

Each team now fills three corners: two to the third is eight, minus the two one-number fillings, six.

So the number of patterns is two times six times six, which makes…

Seventy-two!

## Recap

Neighbors from opposite teams, with any such pair allowed? Then count each team on its own.

Next time you spot a stop sign, picture two teams taking turns around it. Have fun numbering!
