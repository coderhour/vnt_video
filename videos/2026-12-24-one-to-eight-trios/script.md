# 1 to 8, Pick 3: Nobody Next Door | AMC 8 Counting

## The question

Eight numbers, three picks, and no next-door neighbors. How many trios fit?

Hi, I'm Vantee.

Here's an AMC 8-style question. Choose three of the numbers from one to eight.

No two chosen numbers can be consecutive. How many ways? Here are the choices.

Consecutive means next-door neighbors. One, four, six works. One, four, five doesn't.

And order doesn't matter. Picking six, four, one is the same as picking one, four, six.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: make a list

Welcome back! Let's make a list, sorted by the smallest number. Start with one.

Two is blocked now. The other two picks come from three to eight, and they can't be neighbors.

If the middle pick is three, the biggest is five, six, seven or eight. Four ways.

If the middle is four, there are three ways. Then five gives two ways, and six gives one.

A middle of seven leaves no room above. So four plus three plus two plus one: ten trios start with one.

Now let the smallest be two. The middle pick is at least four, so the row of four ways is gone.

Three plus two plus one is six trios.

Smallest three: two plus one is three trios. Smallest four: just one trio, four, six, eight.

Five can't be the smallest. We'd need at least seven and nine, and nine is too big.

Now add ten, six, three and one. That makes…

Twenty ways! Choice C.

## Solution 2: squeeze the gaps

Here's a slicker way. Let's squeeze the gaps out of one, four, six.

Keep the small number. Take one off the middle one, and two off the big one.

One, four, six becomes one, three, four. Now neighbors are allowed!

Why does it work? Each gap shrinks by exactly one, and a gap of two still leaves one.

The big one is at most eight, so after the squeeze it's at most six: a plain trio from one to six.

Going back, add zero, one and two. Three, four, six becomes three, five, eight.

That always works: each gap grows by one, from at least one to at least two.

So let's count trios from one to six. Pick in order: six, then five, then four choices.

Six times five times four is one hundred twenty. But that counts each trio once per order.

Any of the three can go first, then either of two, then the last one. Six orders.

One hundred twenty over six is twenty again!

When would you pick this way? When the range is huge, or you pick more than three numbers.

## Common traps

Choice E, fifty-six, skips the rule. Eight times seven times six, over six, counts every trio.

Choice D, thirty-five, is what you'd get if the big one dropped by just one: any trio from one to seven.

But three numbers have two gaps, and each gap gives up one. So the big one drops by two.

Choice A, ten, is what you'd get if you stopped the list after the trios that start with one.

Choice B, fifteen, is what you'd get if you squeezed to six numbers, but then picked only two.

## Your turn: four from eleven

Your turn! Choose FOUR of the numbers from one to eleven, with no two consecutive. How many ways?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

## Four from eleven: the answer

Squeeze again. In order, take off zero, one, two and three.

Eleven minus three is eight, so it's any four different numbers from one to eight.

Pick in order: eight times seven times six times five. That's one thousand six hundred eighty.

Each group comes in four times three times two times one orders. That's twenty-four.

One thousand six hundred eighty over twenty-four makes…

Seventy ways!

## Recap

The big idea: when no two picks can be neighbors, take off zero, one, two, and so on.

That turns them into plain picks from a smaller range, and the gap rule is gone!

Happy squeezing, and see you at the next one!
