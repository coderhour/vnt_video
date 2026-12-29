# Add Your Own Ones Digit, 100th Number | AMC 8-Style Level 4

## The question

This list feeds itself. How big is its hundredth number?

Hi, I'm Vantee.

Here's an AMC 8-style question. A list starts with one.

Each next number is the number before it, plus its own ones digit.

So the list goes one, two, four, eight, sixteen, twenty-two, and so on.

What is the hundredth number in the list?

Is it four hundred eighty, four hundred eighty-four, four hundred eighty-eight, four hundred ninety-two, or five hundred?

The ones digit is the last digit. Sixteen ends in six, so we add six and get twenty-two.

It looks like doubling at first. But after sixteen comes twenty-two, not thirty-two.

Getting to the hundredth number takes ninety-nine steps. Is there a faster way?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: jump by loops

Welcome back! Let's write a few more: twenty-two, twenty-four, twenty-eight, thirty-six, forty-two.

Now look at just the ones digits, from the second number on: two, four, eight, six, then two, four, eight, six.

It has to repeat! Each ones digit alone decides the next ones digit.

One full loop adds two plus four plus eight plus six. That's twenty.

So every four steps, the list grows by exactly twenty: two, twenty-two, forty-two.

Only the first number, one, sits outside the loop. So let's start counting from the second number.

From the second number to the hundredth is ninety-eight steps.

Ninety-eight steps make twenty-four loops of four, with two steps left over.

Twenty-four loops of twenty add four hundred eighty. Two plus that is four hundred eighty-two.

Two more steps. Add two, and we get four hundred eighty-four. Then add four…

Four hundred eighty-eight. That's choice C!

## Solution 2: every fourth number

Here's a second way. One hundred is a multiple of four, so look at every fourth number.

The fourth number is eight. The eighth is twenty-eight. The twelfth is forty-eight.

Each one is a full loop after the one before, so they go up by twenty.

The number one hundred is twenty-five fours. So from the fourth number to the hundredth is twenty-four jumps.

Eight plus twenty-four jumps of twenty is four hundred eighty-eight again!

When would you pick this one? When the place you want is a multiple of the loop length.

## Common traps

Choice B, four hundred eighty-four, is the ninety-ninth number. One step short!

Choice A, four hundred eighty, is only what the twenty-four loops add. It forgets the starting two, and the last two steps.

Choice D, four hundred ninety-two, is what you'd get if you started at two and added five, the average step, ninety-eight times.

But the steps aren't equal. After four hundred eighty-eight comes four hundred ninety-six. The list jumps right over choice D.

Choice E, five hundred, is what you'd get if you counted twenty-five full loops of twenty.

But no number here ends in zero. After the one, the last digit is always two, four, eight or six.

## Your turn: start with nine

Your turn! Same rule, but now the list starts with nine.

What is the fiftieth number in this list?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Start with nine: the answer

Nine, eighteen, twenty-six, thirty-two, thirty-four, thirty-eight. The ones digits loop again: eight, six, two, four.

It's the same loop, so every four steps still add twenty.

Eighteen is the second number. From there to the fiftieth is forty-eight steps, exactly twelve loops.

Twelve loops add two hundred forty. Now add the eighteen…

Two hundred fifty-eight. You did it!

## Recap

The big idea: find the loop, see what one loop adds, then jump by whole loops.

Count your steps from where the loop begins, and don't forget the few left over.

Now feed a list of your own, and I'll see you next time!
