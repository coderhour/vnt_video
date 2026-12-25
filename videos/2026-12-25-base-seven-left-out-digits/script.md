# Base 7 Has a Shortcut for 6s | AMC 10 Number Theory

## The question

Shuffle the digits one, two, four, five in base seven.

EVERY order gives a multiple of six!

Here's the full question. Think about four-digit numbers in base seven.

How many have four different digits and are divisible by six?

Hi, I'm Vantee.

Base seven uses only the digits zero through six. Each place is worth seven times the one to its right.

So one, two, four, five in base seven is worth four hundred seventy-four.

That's six times seventy-nine, and its digits are all different. So it counts!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## The digit sum trick

First, let's find out why shuffling works. Take a bundle of seven, and remove a group of six.

One is left over. Forty-nine is forty-eight plus one, so it leaves one too.

And three hundred forty-three is one more than a multiple of six.

So a four in the sevens place leaves four. Each digit leaves itself, wherever you put it!

Add up those leftovers, and you get the digit sum.

So in base seven, a number is a multiple of six exactly when its digit sum is.

One plus two plus four plus five is twelve. Shuffling never changes that sum!

## Solution 1: list the digit sets

Now let's make a list. We need four different digits whose sum is a multiple of six.

The smallest sum is zero plus one plus two plus three, which is six.

The largest is three plus four plus five plus six, which is eighteen.

Those are the only sets at each end. In between, the sum must be twelve.

Start with sets that use zero. The other three digits add up to twelve.

If six is the largest, the last two add up to six: one and five, or two and four.

If five is the largest, we need three, four, five. Anything smaller can't reach twelve.

Now without zero. With one and two, we need nine more: three and six, or four and five.

Skip the one or the two, and the smallest sum is already thirteen. So we're done: seven sets!

Next, order each set. Without zero, we have four choices, then three, two, one. That's twenty-four.

With a zero, be careful. A four-digit number can't start with zero!

So there are three choices for the first digit, then three, two, one. That's eighteen.

Three sets have no zero. Three times twenty-four is seventy-two.

Four sets have a zero. Four times eighteen is seventy-two as well.

Together, that's one hundred forty-four. Choice C!

## Solution 2: look at what's left out

Here's a lighter way. There are seven digits, and we use four. So let's track the three we leave OUT!

All seven digits add up to twenty-one.

The used ones add up to six, twelve or eighteen. That leaves fifteen, nine or three.

Three is only zero, one, two. Fifteen is only four, five, six.

For nine, go by the smallest digit. Zero goes with three and six, or four and five.

One goes with two and six, or three and five. And two goes with three and four.

Seven sets again! Now, if zero is left out, there's no zero to worry about.

That happens three times, with twenty-four orders each. The other four sets get eighteen each.

Seventy-two plus seventy-two is one hundred forty-four. It matches!

Use this way when you leave out fewer things than you use.

## Common traps

Choice D, one hundred sixty-eight, gives every set twenty-four orders. That lets numbers start with zero.

Choice A, seventy-two, forgets the sets that contain zero. Zero is fine, just not in front.

Choice B, one hundred twenty-six, is what you'd get with eighteen orders for all seven sets.

Choice E, two hundred eighty-eight, is what you'd get if you counted every number twice.

Only seven hundred twenty numbers have four different digits. About a sixth should work, so E is too big!

## Your turn: a variant

Your turn! Now we're in base six, with the digits zero through five.

How many four-digit numbers have four different digits and are divisible by FIVE?

Pause here, and use the left-out digits!

*(Pause and try it: 5 s countdown)*

Six is one more than five, so the digit sum trick works again.

All six digits add up to fifteen. So the two left-out digits must add up to a multiple of five.

Two different digits here add up to nine at most. So their sum is exactly five.

That's zero and five, one and four, or two and three.

Leaving out zero gives twenty-four numbers. The other two pairs give eighteen each.

Twenty-four plus eighteen plus eighteen is sixty!

## Recap

In base seven, a number and its digit sum leave the same remainder when you divide by six.

And when you leave out fewer things than you use, list what's left out instead.

Keep that pencil moving!
