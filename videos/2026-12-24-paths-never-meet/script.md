# Two Walkers Who Never Meet

## The question

To count paths that NEVER meet, count paths that MUST meet.

Sounds backwards? Watch this!

Hi, I'm Vantee.

Here's today's AMC 10-style puzzle. A walker named Ann goes from zero, one to three, four.

Bo walks from one, zero to four, three.

Each step moves one unit right or one unit up.

In how many ways can they choose their two paths, so the paths have no point in common?

The five choices are on screen, from one hundred fifty up to four hundred.

So the two paths may not share even one dot.

Paths on grid lines can only meet if they share a dot, so the dots are all we need to check.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Swap the tails

Welcome back! First, let's count every pair of paths, good or bad.

Each walker takes six steps: three rights and three ups.

Choose which three of the six steps go right. That's twenty paths each.

Twenty times twenty is four hundred pairs.

Now we'll count the pairs that meet, and take them away.

Here's a pair that meets. Find the FIRST dot they share.

Cut both paths at that dot, and trade the parts after it.

Look: the finishes got crossed! Now Ann ends at four, three, and Bo ends at three, four.

Trade again at that same first dot, and we're back to the original pair.

So each meeting pair matches exactly one crossed pair that meets.

But must EVERY crossed pair meet? Let's walk both paths in step.

After each step, both walkers stand on the same slanted row of dots.

At the start, Ann is one dot to the left of Bo. At the crossed finish, she's one dot to the right.

If they move the same way, that gap stays. If not, it changes by just one.

It can't jump over zero. So at some step the gap IS zero, and they meet!

So the number of meeting pairs equals the number of crossed pairs.

From zero, one to four, three takes four rights and two ups. That's fifteen paths.

From one, zero to three, four takes two rights and four ups. That's fifteen as well.

Fifteen times fifteen is two hundred twenty-five pairs that meet.

Take that away from four hundred. The answer is B: one hundred seventy-five.

## Solution 2: Meet in the middle

Let's double-check without the trick. We'll walk in step, and count only the safe spots.

After one step, there are three safe ways to stand. The fourth way puts both on one, one.

Let's keep score in a table. The row is the first walker's x, and the column is the second walker's x.

To fill a box, add the boxes from one step earlier that can lead to it.

After two steps, this box gets one plus one plus one. That's three.

After three steps, this box gets three plus two plus two plus one. That's eight.

We're halfway! Here are all ten safe spots, with their counts.

Now fold the grid along the halfway row. Each finish lands on that walker's start!

So each spot has as many safe ways to finish as it had ways to get there.

Multiply the ways in by the ways out. Every count gets squared.

Add up all ten squares, and we get one hundred seventy-five again!

Swapping tails is faster. The table is a great check when the grid is small.

## Common traps

Choice D, two hundred twenty-five, counts the pairs that MEET. We want the other ones.

Choice E, four hundred, counts every pair, and forgets the rule about meeting.

Choice C, two hundred, is what you'd get if exactly half the pairs met. But more than half do.

Choice A, one hundred fifty, would need two hundred fifty meeting pairs. That's too many.

## Your turn: a variant

Your turn! Now Ann goes from zero, one to two, three. Bo goes from one, zero to three, two.

How many pairs of paths have no point in common?

Pause the video and swap some tails. Comment your answer!

*(Pause and try it: 5 s countdown)*

Each path has two rights and two ups. That's six paths each, so thirty-six pairs.

Cross the finishes. One path needs three rights and one up. The other needs one right and three ups.

So there are four paths each. Four times four is sixteen pairs that meet.

Thirty-six minus sixteen leaves twenty!

Our two-step table agrees. Its squares add up to twenty as well.

## Recap

Here's the big idea. Count all the pairs, then take away the pairs that meet.

To count those, swap tails at the first shared dot, and the finishes cross.

See you at the next one!
