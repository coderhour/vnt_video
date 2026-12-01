# Number Plus Its Reverse: How Many Palindromes? | AMC 10-Style Level 5

## The question

Add a three-digit number to its reverse.

Three-digit or four-digit sums: more palindromes?

Hi, I'm Vantee.

Today's AMC 10-style puzzle: take a three-digit number whose ones digit is not zero.

Add the number formed by reversing its digits. For how many such numbers is the sum a palindrome?

Is it one hundred forty-four, one hundred eighty, one hundred eighty-eight, one hundred ninety-six, or two hundred twenty-five?

A palindrome reads the same both ways. One hundred twenty-three plus three hundred twenty-one is four hundred forty-four. Yes!

But one hundred nineteen plus nine hundred eleven is one thousand thirty. Not a palindrome.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: add column by column

Welcome back! Let's stack the number on top of its reverse and add, column by column.

The first and last digits swap places. Let's call them the outer pair.

The tens column adds the middle digit to itself. The other two columns both add the outer pair.

So everything depends on one question: does any column carry?

Case one: no carries at all. The hundreds and ones digits are both the outer total.

So the two ends match. It's a palindrome every time!

No carry means the outer total is at most nine, and twice the middle digit is at most nine.

So the middle digit is zero, one, two, three, or four. Five options in all.

Now the outer pairs, with no zeros. A total of two has one pair: one and one.

A total of three has two pairs, and so on, up to a total of nine with eight pairs.

One plus two, all the way to eight, is thirty-six pairs. Times five middle digits: one hundred eighty.

Case two: only the tens column carries. The hundreds digit gains one, so the ends don't match.

Case three: the ones column carries. The outer total is ten or more, and the sum has four digits.

The sum is under two thousand, so it starts with one. The palindrome must end in one too.

The ones digit is the outer total's last digit. So the outer total is eleven.

The tens column gets twice the middle digit, plus the carried one. That's always odd!

No carry from the tens? The hundreds digit is one, so the tens digit must be one. The middle is zero.

If it does carry, the hundreds digit is two. An odd tens digit can't match it.

Eleven splits as two and nine, up to nine and two. That's eight more numbers.

One hundred eighty plus eight is…

One hundred eighty-eight! That's choice C.

And your guess? Three-digit sums win, one hundred eighty to eight.

## Solution 2: place value

Here's a faster way. In the number plus its reverse, each outer digit counts one hundred one times.

The middle digit counts ten, twice. That's twenty times.

So the sum is one hundred one times the outer total, plus twenty times the middle digit.

With an outer total of five, the sum is five hundred five, plus twenty times the middle digit.

A middle digit up to four puts an even digit in the middle, like five hundred eighty-five. Five or more spills into the front.

Say the outer total is ten or more. The sum starts with one and ends in the total's last digit. So it's eleven.

That's one thousand one hundred eleven, plus twenty times the middle digit, at most one hundred eighty.

The only other palindrome in reach is one thousand two hundred twenty-one. One hundred ten more isn't a multiple of twenty!

So the middle digit is zero again: the same eight numbers.

When would you pick this one? When you want every sum in one formula.

## Common traps

One hundred forty-four is what you'd get if you stopped the middle digit at three. Thirty-six times four.

But four works: one hundred forty-three plus three hundred forty-one is four hundred eighty-four.

One hundred eighty is what you'd get if you stopped after the no-carry case.

It misses numbers like two hundred nine. Plus nine hundred two, that's one thousand one hundred eleven!

One hundred ninety-six is what you'd get if you counted the eight carry numbers twice. One hundred eighty plus sixteen.

Two hundred twenty-five is what you'd get if an outer total of ten counted as no carry. That makes forty-five pairs, times five.

But one hundred nine plus nine hundred one is one thousand ten. Not a palindrome.

## Your turn: a variant

Your turn! Take a two-digit number whose ones digit is not zero, and add its reverse.

For how many such numbers is the sum a palindrome?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Variant: the answer

Both columns add the same pair. So the sum is eleven times the pair's total.

No carry: the total is at most nine, and the sum is a double digit, like seventy-seven. That's thirty-six pairs.

With a carry, the sum starts with one, so it ends in one. The total is eleven: one hundred twenty-one. Eight pairs.

Thirty-six plus eight makes…

Forty-four numbers! The same thirty-six and eight as before.

## Recap

The big idea: write the sum in terms of the digits.

Then split the count into cases: no carry, and a carry. Check each case, then add them up.

Flip a number, add, and look for the mirror. You have got this!
