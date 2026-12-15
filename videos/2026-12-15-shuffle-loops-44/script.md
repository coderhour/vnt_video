# Shuffle 44 Cards Forever: How Many Loops? | AMC 10-Style Level 5

## The question

Basil shuffles forty-four cards, and the fifteenth card only ever visits two spots!

Hi, I'm Vantee.

Today's AMC 10-style deck has forty-four cards, in spots one to forty-four from the top.

A shuffle cuts it into the top twenty-two and the bottom twenty-two, then interleaves them.

The new order is old card twenty-three, old card one, old card twenty-four, old card two, and so on.

It ends with old card forty-four, then old card twenty-two. The shuffle repeats over and over.

Follow the card in each spot, and the spots split into closed loops. How many loops are there?

Choice A: two. Choice B: six. Choice C: seven. Choice D: eight. Choice E: twelve.

A loop: start at a spot, jump to where its card lands, and keep jumping until you're back.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: find the rule, trace the loops

Welcome back! Old card one lands in spot two, and old card two in spot four. Top cards double.

Old card twenty-three lands in spot one, and old card twenty-four in spot three.

Double twenty-three is forty-six, and forty-six minus forty-five is one.

So a bottom card in spot p lands in spot two p minus forty-five.

One rule covers both: double the spot, then take the remainder when you divide by forty-five.

Let's trace the loop from spot one. One, two, four, eight, sixteen, thirty-two.

Thirty-two doubles to sixty-four. Take away forty-five, and you get nineteen.

Then thirty-eight, thirty-one, seventeen, thirty-four, twenty-three, and back to one!

That's one loop of twelve spots. Next, start at the smallest spot not used yet: three.

Three, six, twelve, twenty-four. Then forty-eight minus forty-five is three again. A loop of four.

Five gives five, ten, twenty, forty, thirty-five, twenty-five. A loop of six.

Seven gives another loop of twelve. Nine gives nine, eighteen, thirty-six, twenty-seven.

Fifteen goes to thirty, and thirty goes back to fifteen. A tiny loop of two!

The last spots left are twenty-one, forty-two, thirty-nine and thirty-three. Another loop of four.

Twelve, four, six, twelve, four, two and four make all forty-four spots. So the number of loops is

Seven!

## Solution 2: sort the spots into groups

Here's a second way. Forty-five is three times three times five, and doubling never adds or removes a three or a five.

So all spots in one loop share the same common factor with forty-five. Let's sort the spots by it.

Inside one group, every loop has the same length. So trace just one loop per group.

Twenty-four spots share no factor with forty-five. The loop through spot one has twelve spots, so that's two loops.

Eight spots share just a three. The loop through spot three has four spots, so that's two loops.

Six spots share only a five: one loop. Four share a nine: one loop. Fifteen and thirty: one loop.

Two plus two plus one plus one plus one: seven loops again!

When would you pick this one? On a big deck, where tracing every spot takes forever.

## Common traps

Choice A, two, only counts loops of spots that share nothing with forty-five. Twenty other spots loop too.

Choice B, six, leaves out the little loop of fifteen and thirty. Two spots that swap still count!

Choice D, eight, adds a spot zero. Zero doubles to zero, but this deck has no spot zero.

Choice E, twelve, answers a different question: how many shuffles bring the whole deck back.

Every loop length divides twelve, so twelve shuffles reset the deck. The deck still has seven loops.

## Your turn

Your turn! Take a deck of twenty cards, cut into the top ten and the bottom ten.

The new order is old card eleven, old card one, old card twelve, old card two, and so on. How many loops?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Your turn: the answer

Old card eleven lands in spot one. Twenty-two minus twenty-one is one.

So each spot doubles, then takes the remainder by twenty-one. That's three times seven.

Twelve spots share no factor with twenty-one. Their loops have six spots, like one, two, four, eight, sixteen, eleven.

That's two loops. Six spots share a three, in loops like three, six, twelve: two more loops.

Seven and fourteen swap, for one last loop. So the twenty cards make

Five loops!

## Recap

Double, take the remainder, then count the loops group by group.

Grab a real deck tonight and chase one card around its loop. See you next time!
