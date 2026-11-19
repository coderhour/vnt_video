# The 100th Ones-and-Twos Number | AMC 8-Style Level 5

## The question

Only ones and twos. Can you jump straight to number one hundred without listing them all?

Here's a list of every positive whole number whose digits are all ones and twos.

In increasing order, it goes one, two, eleven, twelve, twenty-one, twenty-two, one hundred eleven, and so on.

What is the one hundredth number in the list? Here are the choices.

Hi, I'm Vantee.

Writing out a hundred numbers takes ages. Let's count in big chunks instead.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count by length

Welcome back! Let's sort the list by how many digits each number has.

With one digit, we have one and two. That's two numbers.

With two digits, two choices each: four. Each extra digit doubles it: eight, sixteen, thirty-two.

Two plus four plus eight plus sixteen plus thirty-two is sixty-two. That's every number up to five digits.

Six-digit numbers come next, right after number sixty-two. The ones starting with one come first.

After that first one, five digits are left. Two choices each gives thirty-two numbers again.

Sixty-two plus thirty-two is ninety-four. So the starts-with-one group ends at number ninety-four.

Number ninety-five is the smallest six-digit number starting with two: two one one one one one.

From ninety-five up to one hundred is six numbers. Let's list them in order.

Two one one one one one, two one one one one two, two one one one two one, two one one one two two.

Those are numbers ninety-five to ninety-eight. Next, two one one two one one is number ninety-nine.

Last, two one one two one two is number one hundred. The answer is choice B!

## Solution 2: the binary trick

Here's a shortcut. It uses binary, where computers count with only zeros and ones.

In binary, the place values double: one, two, four, eight, sixteen, thirty-two, sixty-four.

Take a number from our list. Turn each one into a zero, each two into a one, then put a one in front.

The first number, one, becomes zero, then one zero. In binary, that's two.

The fourth number, twelve, becomes zero one, then one zero one. In binary, that's five.

Each time, the binary number is one more than the position! Two for the first, five for the fourth.

Why? The codes count up in step with the list, so they hit every number from two up.

So the hundredth number's code is one hundred one. That's sixty-four plus thirty-two plus four plus one.

In binary, that's one one zero zero one zero one. Drop the front one, and turn zeros into ones and ones into twos.

Two one one two one two again! This one shines when the position is huge.

## Common traps

Now the traps. Choice A, digits two, one, one, two, one, one, is number ninety-nine, one step too early.

It's what you'd get if you summed one plus two plus four, up to thirty-two. That's sixty-three, one too many.

Choice C, digits two, one, one, two, two, one, is number one hundred one, one step too late.

It's what you'd get if you started the twos group at number ninety-four. But number ninety-four is one, two, two, two, two, two.

Choice D skips the one-digit numbers, one and two, so it lands two steps late, on number one hundred two.

Choice E turns one hundred itself into binary: sixty-four plus thirty-two plus four, one, one, zero, zero, one, zero, zero.

Swap the digits, and you get choice E. It skipped the plus one, and it kept the front one.

## Your turn: fours and sevens

Your turn! Now the list uses only fours and sevens: four, seven, forty-four, forty-seven, seventy-four, and so on.

What is the fiftieth number in this list?

Pause now, and count it in chunks!

*(Pause and try it: 5 s countdown)*

## Fours and sevens: the answer

Let's count by length again: two, four, eight, sixteen. That's thirty numbers, up to four digits.

Next come five-digit numbers starting with four. Four digits are left, so sixteen more. Thirty plus sixteen is forty-six.

So number forty-seven is seven four four four four. Then seven four four four seven, and seven four four seven four.

That's forty-seven to forty-nine. Number fifty is the digits seven, four, four, seven, seven!

## Recap

The big idea: count the list in chunks. With two digits to choose from, each extra place doubles the count.

Then split by the first digit to jump close, and list only the last few.

Happy counting, and see you at the next puzzle!
