# 9 Votes to 6: Does A Lead All the Way? | AMC 10 Probability

## The question

Nine A votes and six B votes can make five thousand five different rows.

Yet we can solve this puzzle without counting them!

Here's the AMC 10-style version. In an election, candidate A gets nine votes, and candidate B gets six.

The fifteen ballots are counted one at a time in a random order, with every order equally likely.

What is the probability that A is strictly ahead of B after every ballot?

Is it one over five, one over three, two over five, three over five, or seven over ten?

Hi, I'm Vantee.

Let's draw A's lead. A vote for A goes one step up. A vote for B goes one step down.

This count works. After every ballot, the lead is at least one.

This one doesn't. The lead drops to zero. That's a tie, and strictly ahead means no ties.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Swap to the first tie

Welcome back! Let's find the chance that a count fails, then take it away from one.

What if the first ballot is for B? Then A is behind right away, so the count fails.

Six of the fifteen ballots are for B. So the chance of that is six over fifteen.

What if the first ballot is for A? Then the lead starts at one, and it moves one step at a time.

So A can't fall behind without a tie first. These counts fail exactly when there's a tie.

How likely is that? Here's a row that starts with A and has a tie. Let's stop at its first tie.

Now swap every vote up to that tie. Each A becomes B, and each B becomes A. Leave the rest alone.

At a tie, both sides have the same number of votes. So after the swap, it's still nine and six.

But now the row starts with B! So every row like this gets a partner that starts with B.

It works backward, too. Take any row that starts with B. A begins behind, but ends three ahead.

So there must be a tie on the way. Swap up to the first tie, and you get the old row back.

The rows pair up, and each row has the same chance. So both kinds of failing are equally likely.

Six over fifteen plus six over fifteen is twelve over fifteen.

Take that from one, and three over fifteen is left. That's one over five! Choice A.

## Solution 2: The ballot ring

Here's a second way, and it's a fun one. Put the fifteen ballots in a ring, in any order.

Pick a ballot to start with, then count clockwise, all the way around. That's one full count.

All fifteen starts are equally likely. So how many of them keep A ahead the whole way?

Find a vote for A with a vote for B right after it. Can we start at either one?

Start at that A, and the next ballot makes a tie. Start at that B, and A is behind. Both fail.

From any other start, this pair moves the lead up one, then back down. So it can't cause a new tie.

That means we can take the pair out, and close the gap. The starts that work stay the same.

While both letters are left, some A still has a B right after it. So take out that pair, too.

Each pair uses up one B. After six pairs, all six B votes are gone, and three A votes are left.

Now every ballot is for A, so all three of these starts work. The other twelve fail.

Three of the fifteen ways to start work, which is one over five again! And it's three for every ring.

Where does the three come from? Nine minus six. It's the winner's lead, over all the votes.

Pick the ring when you want the chance fast. Pick the swap when you need to see which rows fail.

## Common traps

Choice B: one over three is the lead, three, over A's nine votes. But we need all fifteen ballots.

Choice C: two over five is what you'd get if ties were allowed, so A is just never behind.

Choice D: three over five is nine over fifteen. That's only the chance that the first ballot is for A.

Choice E: seven over ten is too big. A must win the first ballot, and that alone is just three over five.

## Your turn

Your turn! In a hockey game, the Reds beat the Blues seven to two.

Every order of the nine goals is equally likely.

What is the probability that the score is tied at some point after the first goal?

Pause the video, and find your answer!

*(Pause and try it: 5 s countdown)*

Say the Blues score first. The Reds win in the end, so they must catch up. That means a tie.

Two of the nine goals are Blue. So Blue scores first with chance two over nine.

Now say the Reds get the first goal, and there's a tie later. Swap the goals up to the first tie.

That pairs these games with the ones where Blue is first. So it's two over nine again.

Two over nine plus two over nine is four over nine!

## Recap

When a tie breaks the rule, stop at the first tie, and swap everything up to it.

Each row you can't count easily turns into a row that you can.

See you at the next one!
