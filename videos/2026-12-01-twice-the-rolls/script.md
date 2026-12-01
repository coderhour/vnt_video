# Roll Until a Six: Twice the Rolls? | AMC 10-Style Level 5

## The question

Two fair six-sided dice. Yet ninety-one shows up in three of the choices.

Where does ninety-one come from?

Today's AMC 10-style puzzle: Ana and Bea each roll their own fair die, again and again.

Each one stops at her first six, and counts her rolls, including that six.

What is the probability that Ana's count is at least twice Bea's count?

Choice A, twenty-five over ninety-one. Choice B, thirty over ninety-one.

Choice C, one over three. Choice D, thirty-six over ninety-one. Or choice E, five over eleven.

Hi, I'm Vantee.

If Bea needs three rolls, Ana needs six rolls or more.

Exactly twice counts too. That's what at least means.

So we want the chance that Ana stays in the game at least twice as long.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: fix Bea's count

Welcome back! Our strategy: fix Bea's count first, then deal with Ana.

Bea needs exactly one roll if she rolls a six right away. That's one over six.

She needs exactly two rolls if she misses once, then hits: five over six, times one over six.

Each extra miss multiplies by another five over six.

Now Ana. When is her count at least two?

Exactly when her first roll is NOT a six. That's five over six.

At least four rolls? Her first three rolls must all miss: five over six, cubed.

In general, if Bea needs b rolls, Ana's first two b minus one rolls must all miss.

Bea needs one roll and Ana survives: one over six, times five over six. That's five over thirty-six.

Bea needs two rolls: we add one more miss for Bea, and two more for Ana.

That's five over six, cubed: one hundred twenty-five over two hundred sixteen.

Every next case is the one before, times one hundred twenty-five over two hundred sixteen.

Call the total S. Then S equals five over thirty-six, plus that ratio times S.

Gather the S terms: one minus the ratio is ninety-one over two hundred sixteen.

So S equals five over thirty-six, times two hundred sixteen over ninety-one.

That's thirty over ninety-one!

## Solution 2: one long stream

Here's a slicker way. Let them roll in rounds: Ana, then Bea, then Ana again.

So each round has three spots, and Ana rolls twice for each roll of Bea's.

Now watch for the very first six in this stream.

If it lands on Bea's spot, Bea is done, and all of Ana's rolls so far were misses.

Say it's round three: Bea needs three rolls, and Ana already missed five. She needs six or more!

If it lands on either of Ana's spots first, Ana finishes too early. She loses.

A round with no six is just a do-over. So zoom in on the round with the first six.

The first spot gets the six with chance one over six.

The second spot needs a miss first: five over six, times one over six.

The third spot needs two misses first: twenty-five over thirty-six, times one over six.

Scale them up and the three chances compare like thirty-six, thirty, and twenty-five.

They add up to ninety-one. There's our mystery number!

Bea's spot gets thirty of the ninety-one. Thirty over ninety-one again!

When would you pick this one? When two counts race, line their rolls up in one stream.

## Common traps

Choice C, one over three, treats the three spots as equally likely.

But earlier spots get the first chance at a six. So the first spot gets more than its share.

Choice A, twenty-five over ninety-one, is what you'd get for MORE than twice.

Then Ana must miss BOTH her rolls before Bea's: Ana, Ana, Bea. Bea's spot is last: twenty-five of ninety-one.

Choice D, thirty-six over ninety-one, is what you'd get with one miss too few for Ana.

That's like letting Bea roll first in each round. Her spot then gets thirty-six of ninety-one.

Choice E, five over eleven, answers a different question: does Ana just need MORE rolls than Bea?

One spot for Ana, then one spot for Bea. Those compare like six to five, so Bea's spot gets five of eleven.

## Your turn: a variant

Your turn! Ana and Bea each flip a fair coin until the first heads, counting flips.

What is the probability that Ana's count is at least twice Bea's count?

Comment your answer, then pause and give it a go!

*(Pause and try it: 5 s countdown)*

Same stream: Ana, Bea, Ana. Now each spot hits heads with chance one over two.

So the three spots compare like four, two, and one.

Bea's spot gets two out of seven. The answer is two over seven!

## Recap

Fix one count, write the other as a power of the miss chance, and add the series.

Or line the rolls up in one stream, and ask which spot gets the first six.

See you at the next one!
