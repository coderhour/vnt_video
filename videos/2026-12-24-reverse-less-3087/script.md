# A Number 3087 More Than Its Reverse | AMC 8-Style Level 5

## The question

Which numbers beat their own reverse by exactly three thousand eighty-seven?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: take a four-digit number whose ones digit is not zero.

It's exactly three thousand eighty-seven more than the number you get by reversing its digits.

How many such numbers are there? Forty-eight, fifty-four, sixty, sixty-three, or seventy?

Reversing means reading the digits backward: one, two, three, four becomes four, three, two, one.

So the number minus its reverse must be three thousand eighty-seven.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: subtract column by column

Welcome back! Let's stack the number on top of its reverse and subtract, column by column.

Call the first and last digits the outer pair. The middle two digits are the inner pair.

The number is thousands bigger than its reverse, so its first digit must beat its last digit.

In the ones column, the last digit sits on top of the first. Small minus big, so we borrow ten.

Ten plus the last digit, minus the first, leaves seven. So the first digit is three more than the last.

In the tens column: third digit minus second, minus the one we borrowed. We need eight.

If the second digit is one more than the third, we borrow ten: ten minus one, minus one, is eight.

Or the third digit could be nine more: nine minus zero, minus one, is eight. But then the second digit is zero.

So the hundreds column is zero minus nine. Borrow ten, and one is left. We need zero there. That's out!

So the second digit is one more than the third.

Then the hundreds column is one minus the borrowed one, zero. The thousands give three. It works!

Now let's count. The first digit is three more than the last, and the last digit can't be zero.

Four and one, five and two, all the way to nine and six. That's six outer pairs.

The second digit is one more than the third. Zero is fine there: one and zero, up to nine and eight. Nine pairs.

Any outer pair goes with any inner pair. So we multiply six times nine, and get…

Fifty-four numbers!

## Solution 2: place value

Here's a faster way. The first digit counts a thousand in the number, but just one in the reverse.

Call first minus last the outer gap. Each step of it is worth one thousand minus one: nine hundred ninety-nine.

Second minus third is the inner gap. Each step of it is worth one hundred minus ten: ninety.

Three outer steps make two thousand nine hundred ninety-seven. Add one inner step, ninety, and that's three thousand eighty-seven exactly.

Two outer steps are too few: even nine inner steps only reach two thousand eight hundred eight.

Four are too many: even taking nine inner steps away leaves three thousand one hundred eighty-six.

So the gaps are three and one, just like before. Six times nine is fifty-four again.

When would you pick this one? Any time a number meets its own reverse.

## Common traps

Sixty-three comes from letting the last digit be zero. Then three and zero is one more outer pair.

Seven outer pairs times nine inner pairs is sixty-three. But the question bans zero in the ones place.

Forty-eight is what you'd get if you missed the inner pair one and zero: six times eight.

But a middle zero is fine: four thousand one hundred one minus one thousand fourteen works.

Sixty is what you'd get if you gave the inner pair ten options: six times ten.

But the third digit can't be nine. The second digit would have to be ten, and ten is not a digit.

Seventy is what you'd get if you made both slips: seven outer pairs times ten inner pairs.

## Your turn: a new gap

Your turn! Same rules: a four-digit number, ones digit not zero.

This time it's five thousand one hundred seventy-five more than its reverse. How many numbers work?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## New gap: the answer

Five outer steps of nine hundred ninety-nine make four thousand nine hundred ninety-five.

One hundred eighty is left. That's two inner steps of ninety.

The outer gap is five, with no zeros: six and one, up to nine and four. Four pairs.

The inner gap is two: two and zero, up to nine and seven. Eight pairs.

Four outer pairs times eight inner pairs makes…

Thirty-two numbers!

## Recap

The big idea: when a number meets its reverse, the digits team up in pairs.

When you subtract, each pair has a fixed gap. Count the pairs for each gap, then multiply.

Read your house number backward, and see which one is bigger. Happy reversing!
