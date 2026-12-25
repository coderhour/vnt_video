# n ÷ 3 or n ÷ 4, Rounded Down | AMC 8-Style Level 4

## The question

Bags of three or boxes of four: when do they tie?

Hi, I'm Vantee.

Here's an AMC 8-style question. Take the whole numbers n from one to one hundred.

For how many is n divided by three, rounded down, equal to n divided by four, rounded down?

Two, three, four, five, or twelve?

Say you have n cookies. Dividing by three and rounding down counts the full bags of three.

Dividing by four and rounding down counts the full boxes of four. Leftover cookies don't count.

So we pack the same cookies both ways, and look for equal numbers of full packs.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by full packs

Welcome back! Let's sort the numbers by how many packs get filled.

Zero full packs. No full bag means fewer than three cookies. That can't fill a box either.

Our numbers start at one, so that gives one and two.

One full pack. One bag: three, four, or five cookies. One box: four to seven. Both have four and five.

Two full packs. Two bags: six, seven, or eight. Two boxes: eight to eleven. Only eight is on both.

Three full packs. Three bags: nine, ten, or eleven. But three boxes need at least twelve. No overlap!

For each extra pack, the bags move up three, but the boxes move up four. So the gap only grows.

After two full packs, the lists never meet again. Now count: two numbers, plus two, plus one.

Five numbers! Choice D.

## Solution 2: one cookie from each box

Here's a second way. Start with the boxes of four, and take one cookie out of each box.

Now every box holds three, just like a bag. The cookies you took out join the leftovers.

The bags tie the boxes when that loose pile is too small to fill one more bag.

So the loose pile has at most two cookies: one from each box, plus the leftovers.

No boxes: there can be one or two leftovers. So n is one or two.

One box: that's one loose cookie already, so zero or one leftover. So n is four or five.

Two boxes: that's two loose cookies already, so no leftovers. So n is eight.

Three or more boxes make a loose pile of at least three, and that fills another bag.

So we stop there, with the same five numbers.

When would you pick this one? When the range is huge. The top number, one hundred, never mattered!

## Common traps

Choice A, two, counts only one and two, where both round down to zero. Bigger numbers can tie too.

Choice C, four, leaves out eight. Eight divided by three rounds down to two, and eight divided by four is two.

Choice B, three, is what you'd get if you counted the tied values, zero, one, and two, not the whole numbers.

Choice E, twelve, is three times four. But twelve cookies fill four bags and only three boxes. No tie there.

## Your turn: fours and fives

Your turn! Take the whole numbers n from one to two hundred.

For how many is n divided by four, rounded down, equal to n divided by five, rounded down?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Fours and fives: the answer

Zero full packs: fewer than four. That's one, two, and three.

One full pack: four to seven, and five to nine. Both lists have five, six, and seven.

Two full packs: eight to eleven, and ten to fourteen. Both lists have ten and eleven.

Three full packs: twelve to fifteen, and fifteen to nineteen. Just fifteen.

Four full packs: sixteen to nineteen, but the other list starts at twenty. No more ties.

Three plus three plus two plus one makes…

Nine numbers!

## Recap

Each rounded-down value covers a short range of numbers. Ties happen only where ranges overlap.

So line up the ranges, count the overlap, and stop when they drift apart.

Keep packing, and save me a cookie!
