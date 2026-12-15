# 6 Shuffled Cards: Expected Clean Pairs? | AMC 10-Style Level 5

## The question

Emil's shuffled cards one and six come out clean exactly half the time!

Hi, I'm Vantee.

Here's the AMC 10-style question. Six cards, numbered one to six, are shuffled into a row.

A pair is clean if the smaller card is on the left of the bigger one.

Also, every card sitting between them must have a number between their two numbers.

Neighbors, smaller card first, are always clean. What's the expected number of clean pairs?

Choice A: five over two. Choice B: sixty-one over twenty. Choice C: seventy-one over twenty.

Choice D: eighty-one over twenty. Choice E: seventy-one over ten.

Take this row: three, one, four, two, six, five.

One and six are clean. The four and the two between them both fit between one and six.

But three and four are blocked. The one between them is too small.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: One pair at a time

Welcome back! Expected means the average over all seven hundred twenty orders.

There are fifteen pairs. Add up each pair's chance of being clean: that's the expected count.

That works even though the pairs affect each other. Averages always add up like this.

Take two and five. Cards three and four may sit between them, or anywhere. So ignore them!

That leaves one, two, five and six. For a clean pair, two must sit right before five.

Four cards make four times three times two times one, twenty-four orders.

Glue two and five into one block. Now three pieces make six orders.

So the chance is six over twenty-four, which is one over four.

The same glue trick works for any pair: the chance is one over the number of cards left.

Numbers one apart leave all six cards. Two apart leave five. Three apart leave four, and so on.

Five pairs are one apart, four pairs are two apart, down to one pair five apart: one and six.

So one apart gives five over six. Two apart, four over five. Three apart, three over four.

Four apart, two over three. And one and six give one over two. That's Emil's half!

Over sixty, that's fifty plus forty-eight plus forty-five plus forty plus thirty.

That's two hundred thirteen over sixty, which simplifies to…

Seventy-one over twenty, choice C!

## Solution 2: Who sits next?

Here's another way to see one over four. Watch card two among one, two, five and six.

Two isn't last with chance three over four.

Then its right neighbor is one of three cards, each equally likely.

So five comes right after two with chance three over four, times one over three. One over four!

Use it on three cards. Pairs one-two and two-three each get one over three.

One and three ignore the two: one over two. Total, seven over six.

Here are all six orders. Clean pairs in each: three, one, one, one, one and zero.

Seven clean pairs in six orders: seven over six. It matches! Tiny cases are great formula checks.

## Common traps

Choice A, five over two, is what you'd get counting only neighbors with the smaller card first.

Five neighbor spots, each rising half the time. But clean pairs can have cards between them.

Choice B, sixty-one over twenty, leaves out the pair one and six, which has chance one over two.

Choice D, eighty-one over twenty, is what you'd get if one and six were always clean.

They aren't: card one must be on the left.

Choice E, seventy-one over ten, lets pairs be clean in either order. That doubles each chance.

## Your turn: a variant

Your turn! Same six shuffled cards.

What's the expected number of clean pairs that include card one?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Card one pairs with two, three, four, five and six. Ignore the cards between each time.

The chances are one over six, one over five, one over four, one over three and one over two.

Over sixty, they add to eighty-seven over sixty, which simplifies to…

Twenty-nine over twenty!

## Recap

Big idea: for an expected count, add each pair's chance, and ignore cards that can't matter.

Next time you shuffle a deck, look for a clean pair or two. Happy shuffling!
