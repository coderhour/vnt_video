# Digit Sum 10, Below 10,000, Divisible by 11 | AMC 10-Style Level 5

## The question

Two thousand three hundred thirty-two: digit sum ten, divisible by eleven.

How many numbers below ten thousand do both?

Hi, I'm Vantee.

Today's AMC 10-style question: how many positive integers less than ten thousand

have digits that add up to ten and are divisible by eleven?

Is it thirty, thirty-six, forty-two, forty-five, or sixty-six?

Positive integers are the counting numbers: one, two, three, and so on.

The digits must add to exactly ten, and the number must be a multiple of eleven.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the eleven rule, then pairs

Welcome back! Let's give every number four places. Short numbers get zeros in front.

So fifty-five becomes zero, zero, five, five. Its value and its digit sum stay the same.

Now, the test for eleven. Number the places one to four, from the left.

Add the digits in the odd places: one and three. Then add the digits in the even places.

The number divides by eleven exactly when those two sums differ by zero, eleven, twenty-two, and so on.

It works because ten is eleven minus one, a hundred is ninety-nine plus one, and so on.

Now, the odd sum and the even sum together make ten.

So their difference is at most ten. It can't reach eleven, so it must be zero!

Two equal sums that make ten: five and five.

Test it on two thousand three hundred thirty-two.

Its odd places give two plus three, five. Its even places give three plus two, five.

Places one and three must add to five. Let's make a list.

Zero and five, one and four, two and three, three and two, four and one, five and zero. Six ways!

A zero in place one is fine. It just means the number is a short one.

Places two and four also add to five. Same list, so six ways again.

Now draw a grid: a row for each odd-place pair, and a column for each even-place pair.

Pick row one and four, column two and three. That box is one thousand two hundred forty-three.

Every box gives a different number, and every number we want has a box.

Six rows with six boxes in each makes

Thirty-six numbers! Did your guess match?

## Solution 2: sort by length

Here's another way, with no zeros in front. Sort the numbers by length.

The odd sum and the even sum are still five and five.

One digit can't add up to ten, so there are no one-digit numbers.

With two digits, each digit is a whole sum by itself. Both are five: just fifty-five.

With three digits, the middle one stands alone, so it's five. The outer two add to five.

The first digit can't be zero, so it's one, two, three, four or five. Five numbers.

With four digits, places one and three have five ways, since the first digit can't be zero.

Places two and four still have six ways. Five times six is thirty.

One plus five plus thirty is thirty-six. Same answer!

When would you pick this one? When a question asks about one exact length.

## Common traps

Choice A, thirty, counts only the four-digit numbers. It forgets short ones, like fifty-five.

Choice C, forty-two, is thirty-six plus six. That's what you'd get if you added the short numbers again.

But our grid already has them, with zeros in front.

Choice D, forty-five, is thirty-six plus nine. You'd get it by also letting the odd places add to ten.

That's nine pairs, with zeros in the even places. But a difference of ten fails the eleven test!

Choice E, sixty-six, is thirty-six plus thirty. You'd get it by counting the four-digit numbers twice.

## Your turn: a new digit sum

Your turn! Now the digits add up to eleven, not ten.

How many positive integers less than ten thousand are divisible by eleven, with that digit sum?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## The new digit sum: the answer

Eleven is odd, so the two sums can't be equal. Their difference can't be zero.

It's at most eleven, so it must be exactly eleven. The sums are eleven and zero.

Say the odd places add to eleven: two and nine, up to nine and two. Eight ways.

The even places add to zero, so both are zero. Just one way. That's eight numbers.

Flip it: zeros in the odd places, and eleven in the even places. Eight more.

Eight plus eight makes

Sixteen numbers!

## Recap

The big idea: the eleven rule decides how the digit total splits between odd and even places.

Then count the pairs for each side, and multiply. Zeros in front handle the short numbers.

Now go try the variant again without me!
