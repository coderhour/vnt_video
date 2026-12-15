# Smallest Number: Digits Add to 2024 | AMC 10 Number Theory

## The question

Tobias started with eight, nine, then all nines. But eleven won't divide it!

Hi, I'm Vantee.

Here's the AMC 10-style question. N is the smallest positive whole number with two rules.

Its digits add up to two thousand twenty-four, and N is divisible by eleven.

What two-digit number do the first two digits of N form?

Choice A, seventeen. Choice B, forty-four. Choice C, forty-nine. Choice D, eighty-nine. Choice E, ninety-eight.

Fewer digits means a smaller number. With equal lengths, smaller front digits win.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the shortfall

Welcome back! Each digit is at most nine. Two hundred twenty-four nines only reach two thousand sixteen.

So N needs at least two hundred twenty-five digits. All nines would give two thousand twenty-five.

That's one too many. So with two hundred twenty-five digits, one digit is an eight and the rest are nines.

Test for eleven: from the right, add the digits in odd places, and the digits in even places.

Subtract. The number is divisible by eleven exactly when that difference is a multiple of eleven.

Try one hundred twenty-one: one plus one, minus two, is zero. And one hundred twenty-one is eleven times eleven.

Two hundred twenty-five digits: one hundred thirteen odd places and one hundred twelve even places.

If they were all nines, the difference would be nine. The eight on the odd side makes it eight.

On the even side, it makes ten. Neither is a multiple of eleven, so we need one more digit.

Two hundred twenty-six nines make two thousand thirty-four. So the digits fall ten short in total.

Now both sides have one hundred thirteen places. With all nines, the difference would be zero.

Each side loses part of the ten. Now the difference is the even loss minus the odd loss.

Two losses adding to ten can't differ by eleven or more. So they must be equal: five and five!

To keep N small, shrink the front. The first digit is in an even place: nine minus five is four.

The second digit is in an odd place, so it takes the odd side's five. The rest stay nines.

So the first two digits of N form

Forty-four!

## Solution 2: start from all nines

Here's a slicker way. Two hundred twenty-six nines split into blocks of ninety-nine, and ninety-nine is eleven times nine.

So that all nines number is a multiple of eleven. Write N as that number minus a helper, D.

Each digit of D is how far N's digit falls below nine. So the digits of D add up to ten.

So N is a multiple of eleven exactly when D is. And N is smallest when D is biggest.

The eleven test splits the ten into five and five. So the biggest D starts with five, five, then zeros.

Nine minus five, twice: forty-four again! Pick this way when the digits are almost all nines.

## Common traps

Choice D, eighty-nine, is Tobias's number. Its digits add up right, but its difference is eight.

Choice E, ninety-eight, is what you'd get if you moved the eight to second place. Then the difference is ten.

Choice A, seventeen, uses two hundred twenty-six digits, but piles all ten of the shortfall up front.

The one loses eight, and the seven loses two. That's eight and two, not five and five, so eleven fails.

Choice C, forty-nine, is what you'd get if you put the five from the odd places on the very last digit.

That number does pass the eleven test. It's just bigger than forty-four followed by nines.

## Your turn: digit sum 150

Your turn! This time, the digits add up to one hundred fifty.

Find the smallest such number that's divisible by eleven. What are its first two digits?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Digit sum 150: the answer

Sixteen nines make one hundred forty-four, too few. Seventeen nines make one hundred fifty-three, three too many.

Seventeen digits give nine odd places and eight even places. All nines, the difference is nine.

Losing three in total moves it to six, eight, ten or twelve. None is a multiple of eleven.

Now eighteen nines add up to one hundred sixty-two, twelve too many.

Those two losses differ by an even number, at most twelve. Only zero works: six and six.

Nine minus six, twice, so the first two digits form

Thirty-three!

## Recap

The big idea: write the digits as nines minus a shortfall, and let the eleven test split it.

Write a long number full of nines tonight, and put it through the eleven test. Have fun testing!
