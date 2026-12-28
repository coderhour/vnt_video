# 1 to 9, Pick 3: Sum a Multiple of 3? | AMC 8 Probability

## The question

Grab three numbers from one to nine. Does three divide their sum?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: three different numbers are chosen at random from one to nine.

What is the probability that their sum is a multiple of three? Here are the choices.

To picture it, write each number on its own card. Then draw three of the nine cards.

Draw two, four and nine: the sum is fifteen, a multiple of three. Draw one, two and four: seven. No good.

We want the fraction of all three-card draws whose sum is a multiple of three.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by remainder

Welcome back! First, how many sets of three cards are there?

In order: nine choices, then eight, then seven. Nine times eight times seven is five hundred four.

But each set comes out in six orders: three times two times one. Five hundred four over six is eighty-four sets.

Now the key move. Only each card's remainder after dividing by three matters.

Three, six and nine leave remainder zero. One, four and seven leave one. Two, five and eight leave two.

The cards add to a multiple of three exactly when their remainders do.

Each remainder is zero, one or two, so three of them total zero to six. Zero, three and six work.

Zero is zero, zero, zero. Six is two, two, two. Three is one, one, one, or zero, one, two.

So the three cards come all from one group, or one from each group.

All from one group: a group of three cards makes just one set. Three groups give three sets.

One from each group: three choices, times three, times three. That's twenty-seven sets.

Twenty-seven plus three is thirty good sets, out of eighty-four. Divide both by six.

The answer is

Five over fourteen. Choice C!

## Solution 2: one card at a time

Here's another way: draw one card at a time. The first card can be anything, say a four.

Eight cards are left. Two share its group: one and seven. The other six don't.

If the second card matches, say a seven, only card one works now. That's one of the seven cards left.

That path is two over eight, times one over seven: two over fifty-six.

If the second card is from a new group, say a five, the third must be a three, six or nine.

That's three of seven. Six over eight, times three over seven, is eighteen over fifty-six.

Two plus eighteen is twenty, so twenty over fifty-six. That's five over fourteen again!

When would you pick this one? When following the cards one by one feels easier than counting sets.

## Common traps

Choice A, two over seven, would mean only twenty-four good sets out of eighty-four.

But one from each group already gives twenty-seven, so choice A is too small.

Choice B, nine over twenty-eight, is what you'd get if you only counted the twenty-seven one-from-each sets.

Twenty-seven over eighty-four is nine over twenty-eight. But the three all-one-group sets work too!

Choice D, three over seven, is what you'd get stopping at Solution Two's last step: three good cards of seven left.

But that's only when the first two cards come from different groups: six times in eight.

Choice E, one over two, is what you'd get if you said it works or it doesn't, so the chances are equal.

But thirty sets work and fifty-four don't. Two outcomes don't have to be equally likely.

## Your turn: one to seven

Your turn! Now choose from just seven numbers, one to seven.

Three different ones are picked. What's the chance their sum is a multiple of three?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## One to seven: the answer

Seven times six times five, over six orders, is thirty-five sets.

Three and six leave remainder zero. One, four and seven leave one. Two and five leave two.

One from each group: two times three times two is twelve sets.

All from one group needs three numbers in that group. Only one, four, seven can do it. One set.

Add that one set to the twelve, and put it over thirty-five. The chance is

Thirteen over thirty-five!

## Recap

The big idea: sort by remainder, then count the sets whose remainders add to a multiple of three.

For three cards and the number three, that means all from one group, or one from each.

Shuffle some number cards, draw three, and test it yourself. Happy counting!
