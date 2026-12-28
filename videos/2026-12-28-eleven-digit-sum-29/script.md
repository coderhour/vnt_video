# Digits Add to 29: How Small Can It Go? | AMC 10 Divisibility

## The question

Four digits, or five? Guess how long this mystery number is!

Hi, I'm Vantee.

Here's the AMC 10-style question. What is the smallest positive whole number with two rules?

Its digits add up to twenty-nine, and it's divisible by eleven.

Choice A, two thousand nine hundred ninety-nine. Choice B, nineteen thousand nine hundred nineteen.

Choice C, twenty thousand nine hundred ninety-nine. Choice D, twenty-nine thousand nine hundred nine.

Choice E, ninety thousand nine hundred ninety-two.

Fewer digits means a smaller number. With equal lengths, smaller front digits win.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split the digit sum

Welcome back! Let's sort the digits into two teams.

Test for eleven: from the right, add the digits in odd places, and the digits in even places.

Subtract. The number is divisible by eleven exactly when that difference is a multiple of eleven.

Try one hundred twenty-one: one plus one, minus two, is zero. And one hundred twenty-one is eleven times eleven.

In our number, the two team sums add up to twenty-nine. So one sum is odd and the other is even.

Odd and even always differ by an odd number. So the difference can't be zero or twenty-two.

Thirty-three or more is too big, because the whole total is twenty-nine. So the difference is eleven.

Take that extra eleven off twenty-nine, and eighteen is left. Share it equally: nine each.

So the smaller sum is nine, and the bigger sum is nine plus eleven, which is twenty.

One team must add up to twenty. Two digits only reach eighteen, so that team needs three places.

Four digits give just two odd places and two even places. That's not enough!

Five digits give three odd places and two even places.

So the odd team makes twenty, and the even team makes nine.

Now build from the front, as small as we can. Could the first digit, on the odd team, be one?

Then the other two odd places would need nineteen. But they only reach eighteen.

So the first digit is two, and the other two odd places are both nines.

The second digit is on the even team. It can be zero if the other even digit is nine.

So the smallest number is

Twenty thousand nine hundred ninety-nine!

That's choice C. And it equals eleven times one thousand nine hundred nine, so it really works.

## Solution 2: cut down from all nines

Here's another way: start with all nines, then cut. Three nines only reach twenty-seven, too few.

Four nines make thirty-six, seven too many. Two odd places, two even places: the difference starts at zero.

A cut takes one off a digit, so it moves the difference by one. We need seven cuts.

That leaves an odd difference, at most seven away from zero. So it's no multiple of eleven!

Five nines make forty-five, sixteen too many. With three odd places and two even, the difference starts at nine.

Sixteen cuts keep it odd. Negative eleven and thirty-three are more than sixteen steps away. So aim for eleven.

Even place cuts raise the difference, and odd place cuts lower it.

To go up two, use nine even cuts and seven odd cuts. Nine plus seven is sixteen.

Cut the front first. The first digit loses seven, leaving two. The second loses nine, leaving zero.

Twenty thousand nine hundred ninety-nine again! Pick this way when the digits are almost all nines.

## Common traps

Choice A, two thousand nine hundred ninety-nine, is the smallest if you forget the rule about eleven.

Its odd places make eighteen and its even places make eleven. The difference is seven, so it fails.

Choice B, nineteen thousand nine hundred nineteen, splits twenty-nine into nineteen and ten.

That difference is nine, not eleven. So it fails too.

Choice D, twenty-nine thousand nine hundred nine, does pass both rules. Its teams make twenty and nine.

It's what you'd get if you put the even team's nine in second place. A zero there is smaller.

Choice E, ninety thousand nine hundred ninety-two, passes too. But its two is at the end, not at the front.

## Your turn: digit sum 30

Your turn! This time, the digits add up to thirty.

What is the smallest such number that's divisible by eleven?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Digit sum 30: the answer

Thirty is even, so now the two sums differ by an even number. That's zero or twenty-two.

Twenty-two means sums of twenty-six and four. Twenty-six needs three places, so at least five digits.

Zero means fifteen and fifteen. Three digits only reach twenty-seven, so try four: two places on each team.

The first digit's partner is at most nine. Fifteen minus nine is six, so the first digit is at least six.

The second digit works the same way. Both front digits are fifteen minus nine, followed by two nines.

So the smallest number is

Six thousand six hundred ninety-nine!

## Recap

The big idea: the digit sum and the test for eleven give the two team sums. Build from the front.

Pick your own digit sum tonight, and hunt for its smallest multiple of eleven. Happy solving!
