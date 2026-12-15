# Two Subsets, No Overlap, Top of A Above Bottom of B | AMC 10-Style Level 5

## The question

Gideon answered three hundred one in ten seconds. Find the flaw in his shortcut.

Hi, I'm Vantee.

In this AMC 10-style puzzle, we pick two non-empty subsets, set A and set B, of one to six.

They share no numbers, and the largest number in set A is bigger than the smallest in set B.

How many ordered pairs, set A then set B, work?

Is it one hundred twenty-nine, three hundred one, or four hundred forty-two?

Or four hundred seventy-three, or six hundred?

Ordered means swapping the two sets gives a new pair.

So we need no shared numbers, and the top of set A must sit above the bottom of set B.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the opposite

Welcome back! Let's count the opposite. First, every pair with no shared numbers.

Each number has three choices: join set A, join set B, or sit out.

That gives three to the sixth, seven hundred twenty-nine ways.

Now remove an empty set A. Each number joins set B or sits out, so sixty-four ways.

An empty set B is sixty-four more. Both empty got removed twice, so add one back.

Seven hundred twenty-nine minus one hundred twenty-eight plus one is six hundred two pairs.

Which pairs fail? The top of set A can't equal the bottom of set B: they share nothing.

So a failing pair has all of set A below all of set B. Let's call these the bad pairs.

Sort the bad pairs by the largest number in set A. Call it k.

Numbers below k can't be in set B, so they join set A or sit out: two choices each.

Numbers above k can fill set B any way, except leaving set B empty.

With k equal to one, that's one times thirty-one. With k equal to two, two times fifteen.

Then four times seven, eight times three, and sixteen times one. At k equal to six, set B gets nothing.

Add them up: one hundred twenty-nine bad pairs.

Six hundred two minus one hundred twenty-nine leaves…

Four hundred seventy-three!

## Solution 2: line them up

Here's a check. First choose which numbers get used, say four of them.

Split those four into two non-empty sets: two to the fourth, minus two, is fourteen ways.

Bad splits put all of set A on the low side. That's one cut between neighbors: three spots.

So four used numbers give eleven good splits, and there are fifteen ways to choose the four.

Do every size from two to six: fifteen, eighty, one hundred sixty-five, one hundred fifty-six, fifty-seven.

Same total, four hundred seventy-three. Pick this way when you want a check that skips the opposite count.

## Common traps

One hundred twenty-nine is the bad pile. Stopping there counts the wrong side.

Three hundred one is half of six hundred two. That's Gideon's shortcut.

But there are three piles: all of set A below set B, all of set B below set A, and mixed.

The two clean piles hold one hundred twenty-nine each, and the mixed pile holds three hundred forty-four.

Our pairs are the mixed pile plus one clean pile. That's way more than half.

Four hundred forty-two skips the minus one in each row: five rows of thirty-two, one hundred sixty.

Six hundred is seven hundred twenty-nine minus one hundred twenty-nine. It never removed the empty sets.

## Your turn: a variant

Your turn! Same rules, but with the numbers one to five.

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

All pairs: two hundred forty-three, minus sixty-four, plus one, is one hundred eighty.

Bad pairs: fifteen, fourteen, twelve and eight, so forty-nine.

One hundred eighty minus forty-nine leaves…

One hundred thirty-one!

## Recap

When a condition is messy, count the opposite, then sort by the largest number in set A.

Next time you pick two teams, try counting the opposite first. Keep puzzling!
