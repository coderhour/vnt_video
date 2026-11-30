# Reverse, Add, Repeat: Two Rounds to a Palindrome | AMC 8-Style Level 5

## The question

Reverse, add, repeat! How many numbers need exactly two rounds to read the same both ways?

Hi, I'm Vantee.

Start with a two-digit number and add the number with its digits reversed. Repeat with each result.

Take fifty-seven. Fifty-seven plus seventy-five is one hundred thirty-two.

Then one hundred thirty-two plus two hundred thirty-one is three hundred sixty-three.

So fifty-seven's second result is the first to read the same both ways. How many two-digit numbers do this?

Fifteen, twenty-one, twenty-two, thirty, or thirty-one?

A number that reads the same both ways is a palindrome, like three hundred sixty-three, or forty-four.

So we need two things. The first result is NOT a palindrome, and the second result IS one.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by digit total

Welcome back! Place value: fifty-seven is five tens and seven ones. Seventy-five is seven tens and five ones.

Together that's twelve tens and twelve ones. That's twelve times eleven, one hundred thirty-two!

Twelve is five plus seven. That's the digit total. For any digits, the first result is eleven times the digit total.

So only the digit total matters. It runs from one, for ten, up to eighteen, for ninety-nine.

Totals one to nine give eleven, twenty-two, and so on up to ninety-nine. Already palindromes!

Total eleven gives one hundred twenty-one, a palindrome one round too soon. That leaves ten, and twelve to eighteen.

Now round two. Total ten gives one hundred ten. Reversed, that's the digits zero, one, one, which is just eleven.

One hundred ten plus eleven is one hundred twenty-one. A palindrome!

Total twelve gives three hundred sixty-three, our example. Thirteen: one hundred forty-three plus three hundred forty-one is four hundred eighty-four.

Total fourteen: one hundred fifty-four plus four hundred fifty-one is six hundred five. Not a palindrome.

Totals fifteen to eighteen fail too: seven hundred twenty-six, eight hundred forty-seven, nine hundred sixty-eight, and one thousand eighty-nine.

So only three totals work: ten, twelve and thirteen.

Let's count each group. Total ten: nineteen, twenty-eight, and so on up to ninety-one. That's nine numbers.

Total twelve: thirty-nine up to ninety-three, seven numbers. Total thirteen: forty-nine up to ninety-four, six numbers.

Nine plus seven plus six makes…

Twenty-two!

## Solution 2: watch the middle digit

Here's a faster check for round two. Stack one hundred thirty-two over its reverse, two hundred thirty-one.

The outside columns make three, and the middle doubles to six. No carries, so the sum mirrors itself.

For totals ten to eighteen, round one runs one hundred ten, one hundred twenty-one, up to one hundred ninety-eight.

In general, the outside columns always stay under ten. The middle digit is the digit total minus nine.

Doubled, those middles are two, six and eight, and stay under ten only up to total thirteen.

From fourteen on, the middle carries, and here that carry breaks the mirror.

When would you pick this one? When you'd rather spot a carry than add big numbers.

## Common traps

Thirty is what you'd get if you kept the group with total eleven: twenty-two, plus eight more, from twenty-nine up to ninety-two.

But eleven times eleven is one hundred twenty-one, a palindrome at round one. Too soon!

Thirty-one is what you would get if you also counted nine numbers for total eleven, just like total ten.

But a tens digit of one would need a ones digit of ten. And total eleven is out anyway!

Twenty-one is what you'd get if you skipped fifty-five, because its reverse is itself.

But fifty-five plus fifty-five is one hundred ten, then one hundred twenty-one. It counts!

Fifteen is what you would get if you left out total twelve: nine plus six. But that's the example's own group!

## Your turn: three rounds

Your turn! Same rule: reverse, add, repeat.

For how many two-digit numbers is the THIRD result the first palindrome?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Three rounds: the answer

Totals up to nine, and eleven, stop at round one. Ten, twelve and thirteen stop at round two.

Total fourteen gives six hundred five. Six hundred five plus five hundred six is one thousand one hundred eleven. Round three!

Totals fifteen to eighteen miss again: one thousand three hundred fifty-three, one thousand five hundred ninety-five, one thousand eight hundred thirty-seven, and ten thousand eight hundred ninety.

Total fourteen has fifty-nine, sixty-eight, seventy-seven, eighty-six and ninety-five. That makes…

Five numbers!

## Recap

The big idea: a two-digit number plus its reverse is eleven times its digit total.

So sort by digit total, test each total once, then count the numbers in each group.

Pick any two-digit number and count its rounds. Happy adding!
