# Like 3454: How Many Step Numbers? | AMC 8 Counting

## The question

Three, four, five, four.

How many four-digit ones?

Hi, I'm Vantee.

Here's today's AMC 8-style puzzle. Each digit is exactly one more or one less than the digit on its left.

Like three, four, five, four. How many four-digit numbers work?

Fifty-six, sixty-one, sixty-four, sixty-nine, or seventy-two?

So each move from one digit to the next is a step up or a step down.

Every digit must stay between zero and nine, and the first digit can't be zero.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split by the first digit

Welcome back! Let's split the count by the first digit. After it come three moves.

Each move is up or down. Two times two times two: eight step patterns.

Start in the middle, at three. The lowest you can reach is zero, the highest is six. All eight patterns work!

The same goes for four, five and six. Six plus three is nine, still a digit. Four first digits times eight is thirty-two.

Now the edges. Start at one. Down twice goes one, zero, then minus one. Not a digit!

That kills two patterns: down, down, then either move. So one gives six.

Start at two. Only down, down, down breaks, because it reaches minus one. So two gives seven.

The top edge works the same way. Seven fails only with up, up, up, which hits ten. Seven gives seven.

Eight fails with up, up, then anything. Eight gives six.

Nine is the tightest. Any first move up hits ten, so four patterns die at once.

Down to eight, then up, up hits ten again. Five patterns break, so nine gives just three.

Add it all up: thirty-two, plus six, seven, seven, six and three.

That's thirty-two plus twenty-nine, so the count is

Sixty-one!

## Solution 2: the step table

Here's a second way that never writes out patterns. Make a table with a column for each digit, zero to nine.

Row one is the first digit. Digits one to nine each get a one. Zero gets nothing, since it can't lead.

You can only step onto a digit from a neighbor. So add the two counts above it, one on each side.

Row two: zero, one and nine get one each. Two through eight get two each.

Row three: one, three, three, four, four, four, four, four, three, two.

Row four: three, four, seven, seven, eight, eight, eight, seven, six, three.

Row four counts the numbers by their last digit. Its total is sixty-one again!

When would you pick this one? When the numbers get longer. Each new row is just more adding.

## Common traps

Seventy-two is the tempting one: nine first digits times eight patterns.

But that lets the digits wander past the edges, like nine, ten, eleven, ten.

Sixty-nine is what you'd get if you only guarded the bottom edge and forgot that no digit goes above nine.

Sixty-four is what you'd get if you only looked at the last digit.

But a middle digit can escape too: one, zero, minus one, zero ends on a digit and still breaks.

Fifty-six is what you'd get if you kept zero out completely. But zero is fine later, like one, zero, one, zero.

## Your turn: digits one to five

Your turn! Now only the digits one to five are allowed, like the keys on a tiny keypad.

Each digit is still one more or one less than the one before. How many four-digit numbers work?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Digits one to five: the answer

Let's use the table. Row one: a one under each digit, one to five.

Row two: one, two, two, two, one. Row three: two, three, four, three, two.

Row four: three, six, six, six, three. Add them up, and you get

Twenty-four!

## Recap

The big idea: split by the first digit, then count the step patterns that stay inside the digits.

Near zero and nine, fewer patterns survive, so check every step, not just the last one.

Now go invent a step number of your own. Until the next puzzle!
