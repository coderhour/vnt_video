# 8 Boxes or 8 Million: Same Answer? | AMC 10 Expected Value

## The question

Eight boxes or eight million: this average comes out exactly the same.

Here's today's AMC 10-style puzzle. Eight boxes are numbered one to eight.

Cards numbered one to eight go into the boxes at random, one card in each box.

Call box k good if this works: open box k and read its card.

Then open the box with that number. If you find card k there, box k is good.

A box holding its own card counts as good. What is the expected number of good boxes?

Hi, I'm Vantee.

Choice A: one. Choice B: two. Choice C: three. Choice D: four. Choice E: eight.

So each box gets a two-step test: open it, then jump to the box its card names.

For example, box three holds card six, and box six holds card three. Both boxes are good!

Expected means the average number of good boxes, over every way to place the cards.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: One Box at a Time

Let's look at just one box, box one. There are two ways it can be good.

Way one: box one holds card one. Eight cards could land there, so that's one over eight.

Way two: box one holds some other card, say card five. That chance is seven over eight.

Now we open box five. We need card one in there.

Card five is taken, so box five gets one of the seven other cards.

Card one is one of those seven. So that chance is one over seven.

Seven over eight times one over seven is one over eight. The two sevens cancel out.

Add the two ways: one over eight plus one over eight is one over four.

Box one isn't special. Every box is good with chance one over four.

Each box adds one if it's good, zero if not. So the average count adds up the chances.

Eight boxes times one over four is two. The answer is B!

The boxes affect each other, but that's okay. Averages still add up.

## Solution 2: Home Boxes and Swaps

Here's another way. A good box comes in just two kinds.

It holds its own card: a home box. Or two boxes hold each other's cards: a swap.

Home boxes first. Each box is home with chance one over eight.

Eight boxes times one over eight: on average, one home box.

Now swaps. Eight choose two gives twenty-eight possible pairs of boxes.

Take boxes one and two. Box one must hold card two: chance one over eight.

Then box two must hold card one, out of the seven cards left: one over seven.

So one pair swaps with chance one over fifty-six.

Twenty-eight pairs times one over fifty-six is one over two. Half a swap, on average.

Careful: every swap makes TWO good boxes. So swaps give two times one over two, which is one.

One home box plus one from swaps: two good boxes again!

Which way to pick? The first is quicker. This one shows you what good boxes look like.

## Why It's Always Two

Now our surprise. Let's test it with just three boxes. There are six ways to fill them.

Every card at home: three good boxes. One swap plus one home box: also three.

There are three of those. And when all three cards go round in a loop, zero are good.

Three, plus three times three, is twelve good boxes over six ways. That's two again!

With any number of boxes, each way still has chance one over the number of boxes.

Two ways, times the number of boxes, is always two. Eight boxes or eight million!

## Common traps

Choice A, one, counts only the boxes holding their own card. It misses the swaps.

Choice C, three, is what you'd get if you counted the one home box twice: one plus one plus one.

Choice D, four, is what you'd get if each box were good half the time.

But good and not good aren't equally likely. The real chance is one over four.

Choice E, eight, comes from a true fact: keep following the cards, and you always get home.

But a good box must get there in just two opens. Many boxes take longer.

## Your turn: a variant

Your turn! Nine boxes, nine cards, placed at random. Start at box k and keep following the cards.

Box k is lucky if card k turns up within your first three opens. Expected number of lucky boxes?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Three ways to be lucky. Card k is in the first box: one over nine.

On the second open: eight over nine, times one over eight. That's one over nine.

On the third open: eight over nine, then seven over eight to miss that card again, then one over seven.

That's one over nine again. So each box is lucky with chance three over nine.

Nine boxes times three over nine. The answer is three!

## Recap

For an expected count, add up each item's chance of being counted.

It works even when the items affect each other. No giant list needed!

See you at the next one!
