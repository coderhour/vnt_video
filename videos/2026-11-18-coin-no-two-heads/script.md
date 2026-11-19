# Can You Beat This Coin Game? | AMC 8 Probability

## The question

Carnival game: flip a coin seven times. Two heads in a row, and you lose!

A fair coin is flipped seven times.

What is the probability that heads never comes up twice in a row? Here are the choices.

Hi, I'm Vantee.

Each flip is heads or tails. Seven flips: two to the seventh, one hundred twenty-eight lists, all equally likely.

Our job: count the lists where no two heads sit side by side.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: start small

Welcome back! Seven flips is a lot, so let's start small. One flip: heads or tails, two good lists.

Two flips make four lists, but heads, heads breaks the rule. That leaves three.

Three flips make eight lists. Three of them have two heads together, so five are left.

Two, three, five. Is there a pattern? Let's look at how each good list ends.

A good list can end in tails. Then any good list can come before that tail.

Or it ends in heads. The flip before MUST be tails, and any good list can come before those two.

For three flips: the three good two-flip lists plus tails, and the two one-flip lists plus tails, heads.

Three plus two is five, just like our list! So each new count is the sum of the two counts before it.

Four flips: three plus five is eight. Five flips: five plus eight is thirteen.

Six flips: eight plus thirteen is twenty-one. Seven flips: thirteen plus twenty-one is thirty-four!

So the probability is thirty-four over one hundred twenty-eight.

Divide both by two, and it's seventeen over sixty-four! Choice C.

## Solution 2: tails first

Here's another way: sort all the lists by how many heads each one has.

Lay the tails down first. Each head goes in a gap between or beside them, one head per gap at most.

Zero heads: just one list, all tails. One head: six tails make seven gaps, so seven lists.

Two heads: five tails, six gaps. Pick two: six times five, halved, since order doesn't matter. Fifteen.

Three heads: four tails, five gaps. Pick the two gaps left empty: five times four, halved, is ten.

Four heads: three tails, four gaps, every gap filled. Just one list!

Five or more heads never fit. Five heads leave two tails, with only three gaps, and it only gets worse.

One plus seven plus fifteen plus ten plus one is thirty-four. Same answer!

When would you pick this one? When a problem asks about an exact number of heads.

## Common traps

Choice A, twenty-one over one hundred twenty-eight, is what you'd get if you stopped one step early.

Twenty-one counts the good lists for SIX flips. But the question has seven flips.

Choice D, fifty-five over one hundred twenty-eight, is what you'd get if you went one step too far.

Twenty-one plus thirty-four is fifty-five. That's the count for EIGHT flips.

Choice E, seventeen over thirty-two, is thirty-four over two to the sixth, sixty-four.

That's what you'd get if you doubled only six times, like counting six flips instead of seven. But seven flips give one hundred twenty-eight.

Choice B, one over four, is what you'd get if you looked at just flips one and two: one over two times one over two.

That's the chance that flips one and two are BOTH heads, the chance of losing on the first pair, not of winning the whole game. But we need no two heads touching anywhere.

So here's a great habit: test your rule on tiny cases you can list by hand.

## Your turn: three in a row

Your turn! Flip a coin five times.

What is the probability that heads never comes up THREE times in a row?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Five flips: the answer

Now a good list can end in tails, in tails, heads, or in tails, heads, heads.

So each new count is the sum of the THREE counts before it.

One flip: two lists. Two flips: all four. Three flips: eight, minus heads, heads, heads. That's seven.

Four flips: two plus four plus seven is thirteen. Five flips: four plus seven plus thirteen is twenty-four.

Five flips make two to the fifth, thirty-two lists. Twenty-four over thirty-two is three over four!

Let's check the bad lists. Four start heads, heads, heads, with two free flips after: two times two.

A pair start tails, heads, heads, heads, and a pair end tails, heads, heads, heads: one free flip each. Eight bad, so twenty-four good!

## Recap

The big idea: count the good lists by how they end.

With no two heads in a row, each new count is the sum of the two counts before it.

Grab a real coin, test a few short lists, and I'll see you next time!
