# Five Fence Posts, Matching Ends | AMC 8-Style Level 5

## The question

Five posts, four paints, and both ends match. How many ways?

Hi, I'm Vantee.

Here's an AMC 8-style puzzle. Five fence posts stand in a row, each painted one of four colors.

Posts next to each other must be different colors. But the first and last must be the same color.

How many ways can the posts be painted? Thirty-six, forty-eight, seventy-two, eighty-one, or eighty-four?

Colors can repeat, just never side by side. So red, blue, red, green, red is allowed.

But red, blue, red, blue, green is not. The first and last posts don't match.

And you don't have to use all four colors.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split into two cases

Welcome back! The last post copies the first. So once four posts are painted, the fifth is set.

It's like bending the row into a ring of four, with the two ends as one post.

Let's paint from left to right. The first post has four choices.

The second post only has to differ from the first. That's three choices.

Skip ahead to the fourth post. It touches the third, and the fifth, which copies the first.

So it must differ from the third and the first. Are those two the same color? It depends!

First case: the third post matches the first, like red, blue, red.

Then the third post has one choice. The fourth only dodges one color, so it gets three.

Four times three times one times three is thirty-six ways.

Second case: the third post is new, like red, blue, green. It can't match the first two, so two choices.

Now the fourth must dodge two different colors, red and green here. That leaves two choices.

Four times three times two times two is forty-eight ways.

A fence can't be in both cases, so we add: thirty-six plus forty-eight. That makes

Eighty-four ways! Choice E.

## Solution 2: count, then take away

Here's another way. First, paint just four posts, and forget about the fifth.

Four choices, then three, three and three. Four times three times three times three is one hundred eight.

Now add the fifth post, a copy of the first. When does that break a rule?

Only when the fourth post matches the first. Then posts four and five match, side by side.

In those, the third post sits next to the fourth. So the third can't match the first either.

So the first three posts are all different, and the fourth copies the first. Four times three times two is twenty-four bad ones.

One hundred eight minus twenty-four is eighty-four. It matches!

When would you pick this? When one extra rule spoils an easy count. Count, then take away.

## Common traps

Now the traps. Thirty-six counts only the first case, where the third post matches the first.

Forty-eight counts only the second case, where the third post is new. You need both!

Seventy-two is what you'd get if you gave the fourth post two choices every time: four times three times three times two.

But when the third post matches the first, the fourth post has three choices, not two.

Eighty-one is what you'd get if you gave each of the first four posts three choices: three times three times three times three.

But the first post has nothing to dodge yet, so it gets all four.

## Your turn: six colors

Your turn! Again, five posts stand in a row, but now there are six colors to pick from.

Same rules: neighbors differ, and the first and last posts match. How many ways are there?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Six colors: the answer

The fifth post copies the first again. So split on the third post.

First case: the third post matches the first. Six times five times one times five is one hundred fifty.

Second case: the third post is new. Six times five times four times four is four hundred eighty.

One hundred fifty plus four hundred eighty makes

Six hundred thirty ways!

Or take away: six times five times five times five is seven hundred fifty. Minus six times five times four, one hundred twenty. Same total!

## Recap

The big idea: when the two ends must match, treat them as one post. The row becomes a ring.

Then split into two cases: does the third post match the first, or not?

Next time you pass a painted fence, check its two ends. See you at the next puzzle!
