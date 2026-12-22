# Different Digits That Add to Ten

## The question

Tickets go up to nine thousand, nine hundred ninety-nine.

A ticket wins if digits differ and add to ten.

Here's the AMC 10-style question: how many positive integers less than ten thousand

have all digits different, and digits that add up to ten?

Is it ninety-six, one hundred twenty, or one hundred thirty-six?

One hundred forty-four, or one hundred sixty-eight?

Hi, I'm Vantee.

So a winner can have one, two, three or four digits.

Two hundred eight wins. Five hundred five doesn't, because the five repeats.

And the digits must add up to exactly ten.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count by length

Let's split by length. For each, list the digit sets that add to ten, then count orders.

One digit is impossible: the biggest digit is nine.

With two digits: one and nine, two and eight, three and seven, four and six.

Five and five repeats, so it's out.

Each pair makes two numbers, like nineteen and ninety-one. That's eight numbers.

Now three digits, starting with the sets that have no zero.

One, two, seven. One, three, six. One, four, five. Two, three, five.

Three different digits can be ordered three times two times one, six ways.

Four sets times six is twenty-four.

Now the sets with a zero: zero plus one of our four pairs, like zero, one, nine.

Zero can't go first, so there are two choices for the first digit.

Then two choices for the middle, and one for the last. Four numbers per set.

One hundred nine, one hundred ninety, nine hundred one, nine hundred ten.

Four sets times four is sixteen. So three digits give forty numbers in all.

With four digits and no zero, one, two, three, four add to ten. Any other four add to more.

So that's the only set. It makes four times three times two times one, twenty-four numbers.

With a zero: zero plus one of the three-digit sets, like zero, one, two, seven.

Three choices for the first digit, since zero can't lead. Then three, two, one.

That's eighteen per set. Four sets times eighteen is seventy-two.

So four digits give twenty-four plus seventy-two, ninety-six.

Add it all up: eight plus forty plus ninety-six.

That's one hundred forty-four. The answer is D!

## Solution 2: zero as a blank

Here's a neat shortcut. Every zero set was a no-zero set plus a zero.

So take a pair without a zero, like one and nine, and toss in a zero.

Shuffle all three digits: three times two times one, six orders.

Zero, one, nine? A leading zero just vanishes, so that's nineteen.

Orders with zero in front give the shorter numbers. The rest give the longer ones.

So each pair gives six numbers, and four pairs give twenty-four.

Each triple plus zero: four times three times two times one, twenty-four orders.

Four of those sets give ninety-six.

One, two, three, four can't take a zero: that makes five digits. It keeps its twenty-four.

Twenty-four plus ninety-six plus twenty-four is one hundred forty-four. Same answer!

Pick this shortcut when zero is allowed but can't go first.

## Common traps

Choice A, ninety-six, counts only the four-digit numbers.

Choice B, one hundred twenty, forgets the twenty-four numbers made from one, two, three, four.

Choice C, one hundred thirty-six, forgets the eight two-digit numbers.

Choice E, one hundred sixty-eight, is what you'd get if zero could lead a four-digit number.

Then each zero set would give twenty-four, not eighteen. That's twenty-four too many.

## Your turn: digits that add to nine

Your turn! How many positive integers less than ten thousand

have all digits different, and digits that add up to nine?

Pause the video and try it now!

*(Pause and try it: 5 s countdown)*

Use the shortcut! Nine alone, plus a zero, gives two numbers: nine and ninety.

Four pairs: one and eight, two and seven, three and six, four and five. That's twenty-four.

Three triples: one, two, six. One, three, five. Two, three, four. That's seventy-two.

Four different digits with no zero add to at least ten, so there are no four-digit sets.

Two plus twenty-four plus seventy-two is ninety-eight.

## Recap

List the digit sets, count their orders, and watch the zero: it can never lead.

Or toss in the zero, and let a leading zero just disappear.

Happy solving!
