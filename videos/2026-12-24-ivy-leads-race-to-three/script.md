# Ivy Leads the Coin Race. Does She Win? | AMC 8 Probability

## The question

One point ahead in a coin race. Will Ivy hold on?

Ivy and John play a game. Each round, a fair coin is flipped.

Heads gives Ivy a point. Tails gives John a point. The first to reach three points wins.

Ivy leads one to zero. What is the probability that Ivy wins? Here are the choices.

Hi, I'm Vantee.

So Ivy has one point and John has none. We want the chance that she gets to three before he does.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: play every flip

Welcome back! Ivy needs two more points, so two heads. John needs three points, so three tails.

How long can this last? While nobody has won, there's at most one new head and at most two tails.

That's at most three flips with no winner. So by flip number four, the race is always settled.

Here's the trick: pretend they always flip all four times, even if someone has already won.

The extra flips can't change the winner. They just make every list the same length.

Four flips: two times two times two times two, sixteen lists, all equally likely.

With two or more heads, Ivy gets her points. At most two flips are tails, so John never gets three.

With fewer than two heads, there are at least three tails. Then John wins.

So let's count the lists with at least two heads. Start with exactly two.

Flips one and two, one and three, one and four, two and three, two and four, three and four. Six lists.

Three heads means just one tail, in any of four places: four lists. Four heads: one more list.

Now add them up: six plus four plus one.

Eleven winning lists!

That's out of sixteen lists in all, so the probability is

Eleven over sixteen! Choice D.

## Solution 2: stop at the win

Here's another way: stop the game the moment Ivy gets her second head.

She can win in two flips: heads, heads. One over two times one over two is one over four.

She can win on flip three. Then just one of the first two flips was heads. Two ways, each one over eight.

Or she wins on flip four. Then just one of the first three flips was heads. Three ways, each one over sixteen.

In sixteenths, that's four, plus four, plus three. Eleven over sixteen again!

When would you pick this one? When the list of endings is short.

## Common traps

Choice A, one over two, is what you'd get if you forgot Ivy's lead. From zero to zero, the race is fair.

But she starts one point ahead, so her chance is better than that.

Choice B, five over eight, is ten over sixteen. That's what you'd get if you left out four heads in a row.

Choice C, two over three, can't be right. Every chance here is a number of lists out of sixteen.

And sixteen lists don't split into three equal parts.

Choice E, three over four, is Ivy's chance if she leads two to one. There, only two tails in a row beat her.

But here she has just one point.

## Your turn: a longer race

Your turn! Same coin, but now the first to reach FOUR points wins, and Ivy leads two to zero.

What is the probability that Ivy wins?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## The longer race: the answer

Ivy needs two more heads. John needs four tails.

With no winner yet, there's at most one new head and three tails. So flip five settles it at the latest.

Five flips make two to the fifth, thirty-two lists. Let's count Ivy's losses: fewer than two heads.

No heads: one list. One head: five places, so five lists. That's six losing lists.

Thirty-two minus six is twenty-six winning lists. Twenty-six over thirty-two is

Thirteen over sixteen!

## Recap

The big idea: find how many flips settle the race for sure, play them all, and count the wins.

Challenge a friend to a coin race, and I'll see you next time!
