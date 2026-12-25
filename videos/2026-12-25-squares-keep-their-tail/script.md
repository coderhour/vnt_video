# 25² Ends in 25. What Else Does That? | AMC 10 Number Theory

## The question

Twenty-five squared is six hundred twenty-five. Same ending!

How many numbers under one thousand do that?

Here's an AMC 10-style puzzle. A positive whole number n is self-ending if n squared ends in the digits of n.

What is the sum of all self-ending numbers less than one thousand?

Hi, I'm Vantee.

Choice A: one thousand one. Choice B: one thousand thirty-eight. Choice C: one thousand one hundred two.

Choice D: one thousand one hundred thirteen. Choice E: one thousand one hundred fourteen.

Let's test twelve. Twelve squared is one hundred forty-four. It ends in forty-four, not twelve. No good!

We need EVERY number that works, with up to three digits. Then we add them all up.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Digit by Digit

Testing nine hundred ninety-nine numbers takes too long. Let's build them from the right, one digit at a time.

The last digit of a square depends only on the last digit of the number.

So let's square all ten digits. Only zero, one, five and six end in themselves.

One, five and six are on our list! Zero isn't positive, but keep it as an ending.

Now two digits. The last digit still has to work, so we have four choices.

Start with five. Call the tens digit d, and square the number piece by piece.

The first two pieces are whole hundreds, so the square ALWAYS ends in twenty-five. Our number must be twenty-five!

Next, ending in six. Skip the whole hundreds, and look at the other two pieces.

That is the digit d times twelve tens, plus three more tens. But the digit d times ten of those tens are whole hundreds too.

So the new tens digit is the last digit of two d plus three.

We want that digit to be d again. So the extra part, d plus three, must end in zero.

That makes d seven. Check it: seventy-six squared is five thousand seven hundred seventy-six. Yes!

Ending in one, the new tens digit comes from two d. To be d again, d has to be zero.

Ending in zero, the square ends in two zeros. So d is zero there too.

So only four two-digit endings survive, and just twenty-five and seventy-six are new.

Three digits, same idea! The last two must be a surviving ending. Call the hundreds digit h.

Ending in twenty-five, the square is thousands, plus six hundred twenty-five. So h must be six.

Ending in seventy-six, the new hundreds digit comes from two h plus seven.

So h plus seven must end in zero. That makes h three: three hundred seventy-six!

The two endings with a zero in front only allow h equals zero. Nothing new there.

That's the whole list. Just seven numbers, so under ten was right!

Add them in pairs: eleven, one hundred one, and one thousand one. Then add the lonely one.

The total is one thousand one hundred fourteen. The answer is choice E!

## Solution 2: Check the Neighbors

Here's a faster way. If n squared ends in n, take n away. What's left ends in zeros!

And n squared minus n is n times the number just before it. Two neighbors, multiplied!

Look: twenty-five times twenty-four is six hundred. Two digits, so we need two zeros.

Three digits need three zeros. That's a multiple of one thousand, or eight times one hundred twenty-five.

Neighbors are only one apart, so they can't share a two, and they can't share a five.

So one neighbor holds the whole eight, and one holds the whole one hundred twenty-five.

It can't be the same neighbor. A multiple of one thousand has too many digits!

So list the multiples of one hundred twenty-five. The even ones are out, because their neighbors are odd.

Four are left. Check both neighbors of each one. Which neighbors are multiples of eight?

Only three hundred seventy-six and six hundred twenty-four! And n is the bigger one in each pair.

Two digits: twenty-fives next to fours give twenty-five and seventy-six. One digit: fives next to twos give five and six.

The number one works too, because one times zero is zero. Same seven numbers!

Going digit by digit needs no tricks. Checking neighbors needs less algebra.

## Common traps

Choice A, one thousand one, adds only the three-digit numbers.

Choice B, one thousand thirty-eight, leaves out seventy-six. It's easy to stop at twenty-five.

Choice C, one thousand one hundred two, leaves out one, five and six. Small numbers count too!

Choice D, one thousand one hundred thirteen, forgets only the number one. But one squared is one, so it counts!

## Your turn: a variant

Your turn! Exactly one four-digit number is self-ending.

Which number is it? Here's a hint: its last three digits must already work.

Pause the video, and find that front digit!

*(Pause and try it: 5 s countdown)*

The last three digits could be six hundred twenty-five or three hundred seventy-six. Call the front digit t.

With six hundred twenty-five, the square always has a zero in the thousands place. So t is zero. Not four digits!

With three hundred seventy-six, the new thousands digit comes from two t plus one.

So t plus one must end in zero, and t is nine. The number is nine thousand three hundred seventy-six!

## Recap

To match an ending, fix the last digit first. Then add one digit at a time.

Or check two neighbors: their product needs at least one zero at the end for each digit of n.

Now go try the variant again without me!
