# Odd, Over 5000, No Repeats: How Many? | AMC 8 Counting

## The question

Odd, big, and no repeated digits. How many numbers pass all three?

Hi, I'm Vantee.

How many odd four-digit numbers greater than five thousand have four different digits?

It's an AMC 8-style puzzle, and here are the choices.

Seven thousand forty-three works: it's odd, it's over five thousand, and all four digits are different.

But six thousand one hundred sixty-three is out, because it uses six twice.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split into cases

Welcome back! Picture four slots, one for each digit. Let's fill the pickiest slots first.

The first digit must be five, six, seven, eight or nine.

Is five safe? Yes! Five thousand itself is even, so any odd four-digit number that starts with five is bigger.

The last digit must be odd: one, three, five, seven or nine.

But they share five, seven and nine. An odd first digit uses up one odd option. The count changes!

So let's split into two cases: the first digit is odd, or the first digit is even.

Case one: the first digit is five, seven or nine. Three options. That leaves four odd digits for the end.

The middle two can be any digits not used yet: eight options, then seven.

Why eight? There are ten digits, zero to nine, and two are already used.

Three times four is twelve. Times eight, ninety-six. Times seven: six hundred seventy-two.

Case two: the first digit is six or eight. Two options, and all five odd digits are left for the end.

Two times five is ten. Times eight, eighty. Times seven: five hundred sixty.

Every number is in exactly one case, so we add: six hundred seventy-two plus five hundred sixty.

That's one thousand two hundred thirty-two numbers! Choice C.

## Solution 2: a grid of pairs

Here's another way. Look at just the first and last digits, as a pair.

Draw a grid: five rows for the first digit, five columns for the last digit. That's twenty-five pairs.

Cross out the pairs that match: five with five, seven with seven, nine with nine.

Twenty-five minus three leaves twenty-two good pairs.

Each pair leaves eight times seven, or fifty-six, ways to fill the middle.

Twenty-two times fifty is one thousand one hundred. Twenty-two times six is one hundred thirty-two.

Together that's one thousand two hundred thirty-two again!

When would you pick this one? When only a few pairs clash, so crossing out is quick.

## Common traps

Choice A, one thousand one hundred twenty, is what you'd get with four odd endings every time.

But after a six or an eight, all five odd endings are still free.

Choice E, one thousand four hundred, uses five odd endings every time. That's all twenty-five pairs, times fifty-six.

So it lets in numbers like five thousand one hundred twenty-five, with two fives.

Choice D, one thousand three hundred forty-four, is what you'd get if you crossed out just one matching pair.

That's twenty-four times fifty-six. But five, seven and nine can each match, so three pairs must go.

And choice B, one thousand two hundred? Each pair gives fifty-six numbers, so the total is a multiple of fifty-six.

Twenty-one pairs make one thousand one hundred seventy-six, and one more pair jumps right past one thousand two hundred.

## Your turn: over six hundred

Your turn! How many odd three-digit numbers greater than six hundred have three different digits?

Comment your answer, then pause the video and try it!

*(Pause and try it: 5 s countdown)*

## Over six hundred: the answer

The first digit is six, seven, eight or nine. The last digit is one of the five odd digits.

Four times five is twenty pairs. Only seven and nine can match, so cross out two. Eighteen pairs are left.

The middle digit can be any of the eight digits not used yet. So it's eighteen times eight.

One hundred forty-four numbers!

## Recap

The big idea: when two slots share digits, filling one can change the count for the other.

So split into cases, or count the good pairs. Then multiply by the choices for the middle.

Keep filling those slots, and see you at the next one!
