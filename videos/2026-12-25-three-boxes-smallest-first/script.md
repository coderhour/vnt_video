# 8 Balls, 3 Boxes, One Picky Rule | AMC 10 Counting

## The question

The tempting answer is five thousand seven hundred ninety-six.

It's wrong, and one little rule is why.

Balls numbered one to eight are put into three boxes, labeled A, B and C.

Every box gets at least one ball.

The smallest number in box A is less than the smallest number in box B,

which is less than the smallest number in box C. In how many ways can this be done?

Choice A: three hundred one. Choice B: nine hundred sixty-six. Choice C: one thousand nine hundred thirty-two.

Choice D: five thousand seven hundred ninety-six. Choice E: six thousand five hundred sixty-one.

Hi, I'm Vantee.

Here's one way that works. Box A holds one, three and six. Box B holds two and eight.

Box C holds four, five and seven. All that matters is which box each ball is in.

The smallest numbers are one, two and four. They go up from A to B to C.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Drop the rule, then divide

Welcome back! That smallest-number rule is fussy. Let's drop it for now.

Each ball picks one of three boxes. That's three to the eighth: six thousand five hundred sixty-one ways.

But some of those ways leave a box empty. Let's take them out.

Say box A is empty. Each ball has two boxes left: two to the eighth, two hundred fifty-six ways.

The empty box could be A, B or C. Three times two hundred fifty-six is seven hundred sixty-eight.

Six thousand five hundred sixty-one, minus seven hundred sixty-eight, is five thousand seven hundred ninety-three.

Hold on! What if all eight balls land in box A? Then B is empty, and C is empty too.

So we took that filling out twice. It should be out only once, so put one back.

The same goes for all in B, and all in C. Add three back: five thousand seven hundred ninety-six.

Now bring the rule back. Take any one split of the balls into three groups. No labels yet.

How many ways can we label the groups? Three choices for A, two for B, one for C. That's six.

The three smallest numbers are all different. So how many of those six labelings follow the rule?

Just ONE! The lowest must be in A, the middle one in B, and the highest in C.

That's true for every split. So exactly one in every six ways follows the rule.

Five thousand seven hundred ninety-six, divided by six, is nine hundred sixty-six. The answer is B!

## Solution 2: One ball at a time

Here's another way. Put the balls in one at a time, in order, from one up to eight.

The first ball in a box is always its smallest. So the rule says: start A, then B, then C.

Ball one has to go in box A. After that, each ball has two kinds of moves.

It can join a box we've already started, or it can start the next empty box.

Let's keep score in a table. Each row adds one ball. Each column is how many boxes we've started.

With only box A started, every ball is in A. That's always one way.

Now two started boxes. The new ball joins A or B, so double the number above.

Or the new ball starts box B. That adds one more way.

So double and add one, all the way down: one, three, seven, fifteen, thirty-one, sixty-three.

Now three started boxes. The new ball can join any of the three, so triple the number above.

Or it starts box C. So add the two-box number from the row above.

Three balls: one way. Four balls: three times one, plus three, is six.

Keep going the same way: twenty-five, ninety, three hundred one.

Last row: three times three hundred one, plus sixty-three, is nine hundred sixty-six. It matches!

Pick solution one if you like powers, and solution two if you like building up.

## Common traps

Choice D, five thousand seven hundred ninety-six, is the tempting one. It never brings the order rule back.

Choice E, six thousand five hundred sixty-one, forgets both rules, so boxes can even stay empty.

Choice C, one thousand nine hundred thirty-two, comes from dividing by three. But three labels shuffle in six ways, not three.

Choice A, three hundred one, is in our table. It's the count for seven balls, so it stops one ball early.

## Your turn: a variant

Your turn! Balls numbered one to six go into boxes A, B and C, and no box is empty.

This time, the only order rule is that the smallest number in A is less than the smallest in B.

In how many ways can this be done?

Pause and work it out, then comment what you got!

*(Pause and try it: 5 s countdown)*

Drop the order rule first. Three to the sixth is seven hundred twenty-nine.

Take away three times two to the sixth, one hundred ninety-two. Add three back: five hundred forty.

Now pair up the ways. Swap everything in A with everything in B, and leave C alone.

In each pair, exactly one way follows the rule. So this time we divide by TWO.

Five hundred forty, divided by two, is two hundred seventy!

## Recap

Remember: if only an order rule tells some boxes apart, drop that rule and count.

Then divide by the number of ways to shuffle those boxes.

Keep exploring!
