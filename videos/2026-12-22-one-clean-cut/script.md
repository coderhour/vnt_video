# 6 Cards, Exactly One Clean Cut | AMC 10-Style Level 5

## The question

Shuffle six cards: no clean cut, or at least one? Guess now!

Hi, I'm Vantee.

Here's the AMC 10-style question. Six cards, numbered one to six, are laid in a row.

Look at a gap between two neighboring cards.

It's a clean cut if every card on its left is smaller than every card on its right.

For how many of the seven hundred twenty orders is there exactly one clean cut?

Choice A: ninety-three. Choice B: one hundred sixty-eight. Choice C: one hundred seventy-seven.

Choice D: two hundred fifty-nine. Choice E: four hundred sixty-one.

Take this row: two, one, five, three, six, four.

The gap after the one is a clean cut. One and two are smaller than everything after them.

The gap after the five isn't. Five is bigger than the three on its right.

The other gaps fail too, so this row has exactly one clean cut. It counts!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Split at the cut

Welcome back! Here's the key. Say there's a clean cut after the first three cards.

Those three must be smaller than the other three. So they're one, two and three!

In general, a cut after k cards means those k cards are exactly one to k.

Exactly one cut means neither side has a clean cut of its own.

So first, let's count orders with NO clean cut. Call them cut-free.

One card has no gaps at all, so it's cut-free. One order.

With two cards, one, two has a cut. Two, one doesn't. So that's one order with no cut.

Three cards: here are all six orders.

One-two-three, one-three-two and two-one-three each have a cut. The other three are cut-free.

Four cards make twenty-four orders. Let's count the ones WITH a cut, then subtract.

Sort by the FIRST clean cut. First cut after card one: one, then any order of three. Six orders.

First cut after two cards: two, one, with no cut inside, then the last two either way. Two orders.

First cut after three cards: three orders with no cut among them, then card four last. Three orders.

Six plus two plus three is eleven. Twenty-four minus eleven leaves thirteen cut-free orders.

Five cards, same idea. The first cut comes after one, two, three or four cards.

That's one times twenty-four, plus one times six, plus three times two, plus thirteen times one.

That's forty-nine orders with a cut. One hundred twenty minus forty-nine is seventy-one.

Now six cards, one cut. Cut after card one: one, then five cut-free cards. Seventy-one.

Cut after two: two, one, then four cards with no cut. Thirteen.

Cut after three: three cut-free ways on each side. Three times three is nine.

Cut after four: thirteen, then the cards six and five. Cut after five: seventy-one, then card six. A mirror!

Seventy-one plus thirteen plus nine plus thirteen plus seventy-one is…

One hundred seventy-seven, choice C!

## Solution 2: Cross out the cuts

Here's another way to get the cut-free counts. Cross out every order that has a cut.

Four cards. A cut after one card allows six orders. After two, two times two. After three, six.

Six plus four plus six is sixteen. But an order with two cuts got counted twice.

Each pair of cut spots allows two orders. Three pairs, so take away six.

One, two, three, four was added three times, then removed three times. Add it back once.

Sixteen minus six plus one is eleven. Twenty-four minus eleven is thirteen again!

Five cards: seventy-two minus thirty plus eight minus one is forty-nine. One hundred twenty minus that is seventy-one!

When would you pick this one? It's slower, but it's a great way to check a table.

## Common traps

Choice A, ninety-three, adds only seventy-one, thirteen and nine. It skips the cuts after four and five.

Choice B, one hundred sixty-eight, is twice the sum of seventy-one and thirteen. It skips the middle cut.

Choice D, two hundred fifty-nine, counts the orders with AT LEAST one cut.

By first cut: one hundred twenty, twenty-four, eighteen, twenty-six and seventy-one. That's two hundred fifty-nine.

Choice E, four hundred sixty-one, is seven hundred twenty minus that: the orders with NO cut.

So, your guess? No cut wins, four hundred sixty-one to two hundred fifty-nine!

## Your turn: a variant

Your turn! Now use five cards, numbered one to five.

How many of the one hundred twenty orders have exactly one clean cut?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

The one cut comes after one, two, three or four cards. Use the cut-free table.

That's one times thirteen, plus one times three, plus three times one, plus thirteen times one.

Thirteen plus three plus three plus thirteen is…

Thirty-two!

## Recap

Big idea: a clean cut splits the row into blocks. Multiply each block's cut-free orders.

Next time you deal a row of cards, look for a clean cut. Keep exploring!
