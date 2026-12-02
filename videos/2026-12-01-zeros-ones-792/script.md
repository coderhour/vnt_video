# Only 0s and 1s: Multiple of 792? | AMC 8-Style Level 5

## The question

Nico says twelve digits. It's tempting, but it's wrong. Let's find the trap.

Hi, I'm Vantee.

Today's AMC 8-style puzzle: find the smallest positive multiple of seven hundred ninety-two.

It may use only the digits zero and one. How many digits does it have?

Twelve, eighteen, twenty, twenty-one, or twenty-seven?

So every digit is a zero or a one, and the number divides evenly by seven hundred ninety-two.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: one rule at a time

Welcome back! Seven hundred ninety-two is big, so let's break it into pieces.

Seven hundred ninety-two is eight times ninety-nine, and ninety-nine is nine times eleven.

Eight, nine and eleven share no factor except one. So our number must pass all three tests.

Start with eight. A number divides by eight when its last three digits do.

Made of zeros and ones, the last three digits have only eight possible endings.

One, ten, eleven, one hundred, one hundred one, one hundred ten, one hundred eleven: none divides by eight.

Only zero zero zero is left. So the number must end in three zeros!

Next, nine. Add up the digits: the total must be a multiple of nine.

Zeros add nothing, so the number of ones must be nine, eighteen, twenty-seven, and so on.

Now eleven, the tricky one. Mark the places from the right: plus, minus, plus, minus.

Add the ones on plus spots, and take away the ones on minus spots.

That result must be a multiple of eleven, like zero.

Try nine ones. Say five land on plus spots and four on minus spots. Five minus four is one. No good!

Nine ones can't split into two equal piles, so plus and minus never cancel.

And with only nine ones, the piles can't differ by eleven either. Nine ones always fail.

So we need eighteen ones: nine on plus spots and nine on minus spots.

Write eighteen ones in a row. Their spots take turns, plus, minus, so that's nine and nine!

Then the three zeros at the end. Nothing shorter works: we need at least eighteen ones and three zeros.

So the number of digits is…

Twenty-one!

## Solution 2: check it in blocks

Let's double-check our number a different way: break it into blocks.

Eighteen ones are nine ones, written twice. That's nine ones times one billion and one.

Nine ones have a digit sum of nine, so that block divides by nine.

One billion and one: plus one at the end, minus one at the front. That's zero, so it divides by eleven!

The three zeros mean times one thousand, and one thousand is eight times one hundred twenty-five.

Eight, nine and eleven are all inside! When would you pick this one? When you want proof an answer works.

## Common traps

Twelve is Nico's answer: nine ones and three zeros. It passes eight and nine, but fails eleven.

Eighteen comes from counting only the ones, and forgetting the three zeros at the end.

Twenty uses only two zeros at the end. Then the last three digits are one hundred: not a multiple of eight.

And twenty-seven is just too many. Twenty-one digits already work.

## Your turn: a multiple of 264

Your turn! Find the smallest positive multiple of two hundred sixty-four that uses only zeros and ones.

How many digits does it have? Here's a start: two hundred sixty-four is eight times thirty-three.

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Multiple of 264: the answer

Thirty-three is three times eleven. Eight still needs three zeros at the end.

For three, the number of ones must be a multiple of three: three, six, nine, and so on.

Three ones can't split evenly or differ by eleven. Six ones can: three plus, three minus.

Six ones in a row, then three zeros. The number of digits is…

Nine!

## Recap

The big idea: split the divisor into factors that share nothing, and let each rule shape it.

Eight sets the ending, nine counts the ones, and eleven balances the plus and minus spots.

Write your own number of ones and zeros, and test it one rule at a time. Keep building!
