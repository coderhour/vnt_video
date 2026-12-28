# When Does n² − n End in Three Zeros? | AMC 10 Number Theory

## The question

Twenty-five squared minus twenty-five is six hundred. Two zeros at the end!

Which numbers give us THREE zeros?

Here's an AMC 10-style puzzle. Let n be an integer from two to nine hundred ninety-nine.

What is the sum of all n for which n squared minus n is divisible by one thousand?

Hi, I'm Vantee.

Choice A: six hundred twenty-five. Choice B: one thousand. Choice C: one thousand one.

Choice D: one thousand three hundred seventy-six. Choice E: two thousand one.

Let's test ten. Ten squared minus ten is ninety. That's not a multiple of one thousand. No good!

We need at least three zeros at the end. Let's find EVERY n that works, then add them all up.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Check the Neighbors

Testing all nine hundred ninety-eight numbers takes too long. Let's look for a pattern instead.

Notice that n squared minus n is n times the number just before it. Two neighbors, multiplied!

Look: twenty-five times twenty-four is six hundred. That's the example we started with.

We need a multiple of one thousand. And one thousand is eight times one hundred twenty-five.

Neighbors are only one apart, so they can't share a two, and they can't share a five.

So one neighbor holds the whole eight, and one holds the whole one hundred twenty-five.

One neighbor can't hold both. From one to nine hundred ninety-nine, there's no multiple of one thousand!

So list the multiples of one hundred twenty-five. The even ones are out, because their neighbors are odd.

Four are left. Check both neighbors of each one. Which neighbors are multiples of eight?

Only three hundred seventy-six and six hundred twenty-four! And n is the bigger one in each pair.

That makes n three hundred seventy-six or six hundred twenty-five. Both products end in three zeros!

Three hundred seventy-six plus six hundred twenty-five is one thousand one. The answer is choice C!

## Solution 2: Digit by Digit

Here's another way. If n squared minus n ends in three zeros, n squared and n share their last three digits.

So let's build n from the right, one digit at a time.

The last digit of a square depends only on the last digit of the number.

So let's square all ten digits. Only zero, one, five and six end in themselves.

Now two digits. The last digit still has to work, so we have four choices.

Start with five. Call the tens digit d, and square the number piece by piece.

The first two pieces are whole hundreds, so the square ALWAYS ends in twenty-five. So d must be two!

Next, ending in six. Skip the whole hundreds, and look at the other two pieces.

That is the digit d times twelve tens, plus three more tens. But the digit d times ten of those tens are whole hundreds too.

So the new tens digit is the last digit of two d plus three.

We want that digit to be d again. So the extra part, d plus three, must end in zero.

That makes d seven. Check it: seventy-six squared is five thousand seven hundred seventy-six. Yes!

Ending in one, the new tens digit comes from two d. To be d again, d has to be zero.

Ending in zero, the square ends in two zeros. So d is zero there too.

So only four two-digit endings survive: zero zero, zero one, twenty-five and seventy-six.

Three digits, same idea! The last two must be a surviving ending. Call the hundreds digit h.

Ending in twenty-five, the square is thousands, plus six hundred twenty-five. So h must be six.

Ending in seventy-six, the new hundreds digit comes from two h plus seven.

So h plus seven must end in zero. That makes h three: three hundred seventy-six!

The two endings with a zero in front only allow h equals zero. That's just zero and one, both too small!

The same two numbers, so the same total: one thousand one!

Going digit by digit needs no tricks. Checking neighbors needs less algebra.

## Common traps

Choice A, six hundred twenty-five, is what you'd get if you found one number and stopped too soon.

Choice B, one thousand, is what you'd get if you added three hundred seventy-five, the SMALLER neighbor, to six hundred twenty-five.

Choice D, one thousand three hundred seventy-six, is three hundred seventy-six plus one thousand. But n can't be one thousand!

Choice E, two thousand one, is what you'd get if you counted one thousand as a third n. But n stops at nine hundred ninety-nine!

## Your turn: a variant

Your turn! Now it's n squared PLUS n, and it must be divisible by two hundred.

What is the sum of all such n from one to one hundred ninety-eight? Here's a hint: find the new neighbor.

Pause the video, and find every n that works!

*(Pause and try it: 5 s countdown)*

This time, n squared plus n is n times the number just AFTER it. So n is the smaller neighbor!

Two hundred is eight times twenty-five. One neighbor holds the eight, and the other holds the twenty-five.

Check beside twenty-five, seventy-five, one hundred twenty-five and one hundred seventy-five. Only twenty-four and one hundred seventy-six are multiples of eight.

So n is twenty-four or one hundred seventy-five. The sum is one hundred ninety-nine!

## Recap

Two neighbors can't share a two or a five. So the eight sits in one, and the one hundred twenty-five in the other.

Check each case, pick the right neighbor, and add up every n that fits.

Keep that pencil moving!
