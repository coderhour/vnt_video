# Three Different Digits, Divisible by 3 | AMC 8-Style Level 5

## The question

Mia has nine digit cards and wants a multiple of three. Count every number she could build!

Hi, I'm Vantee.

Today's AMC 8-style puzzle: Mia picks three different digits from one to nine.

She arranges them to make a three-digit number. How many different ones are divisible by three?

Thirty, eighty-four, ninety, one hundred sixty-eight, or one hundred eighty?

So: no zero, no repeats, and the number must be a multiple of three.

Here's the test for three: add the digits. If the total is a multiple of three, so is the number.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by remainder

Welcome back! Let's not test every number. Sort the digits by their remainder when divided by three.

Three, six and nine leave remainder zero. One, four and seven leave remainder one.

Two, five and eight leave remainder two. That's three groups of three digits.

For the digit total, the remainders are all we need. So which remainder mixes make a multiple of three?

All three from the zero group: zero plus zero plus zero is zero. That works!

All three from the one group: one plus one plus one is three. Works too!

All three from the two group: two plus two plus two is six. Also a multiple of three!

One from each group: zero plus one plus two is three. Yes! Any other mix fails.

The six other mixes total one, two, two, four, four or five. None is a multiple of three.

Now count the digit sets. All three from one group: each group gives just one set, so three sets.

One from each group: three choices, times three, times three. That's twenty-seven sets.

Three plus twenty-seven is thirty good sets of digits.

Each set makes three times two times one, six orders, all with the same digit total.

Thirty sets, six orders each. Thirty times six is…

One hundred eighty!

## Solution 2: build it digit by digit

Here's another way: build the number one digit at a time, and let the last digit fix the total.

Case one: the first two digits come from the same group, like one and four.

Two ones need a third one: one, one, one is the only good mix. So the last digit is seven. One choice.

Nine first digits, two groupmates each: eighteen pairs. One last digit each: eighteen numbers.

Case two: the first two digits come from different groups, like one and two.

Now the mix must be one from each group, so the last digit is any of the third group: three, six or nine.

Nine first digits, six picks from other groups: fifty-four pairs. Times three: one hundred sixty-two numbers.

Eighteen plus one hundred sixty-two gives one hundred eighty again!

When would you pick this one? When you'd rather count numbers directly than sets and orders.

## Common traps

Thirty is what you get if you count the digit sets but forget the orders.

But one, two, three and three, two, one are different numbers. Each set gives six.

Eighty-four is every set of three different digits: nine times eight times seven, over six.

That skips the test for three. A set like one, two, four totals seven, and fails.

Ninety gives each set only three orders: thirty times three. But three digits have six orders.

One hundred sixty-eight is what you'd get from a shortcut. Mia can make nine times eight times seven, five hundred four numbers.

A third of that is one hundred sixty-eight. But one in three only holds when digits may repeat. Here the count is more.

## Your turn: digits one to eight

Your turn! Same rules, but now Mia's digits run from one to eight.

How many different three-digit numbers divisible by three can she make?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## One to eight: the answer

Regroup the eight cards. Three and six leave zero. One, four, seven leave one. Two, five, eight leave two.

The zero group has only two digits, so it can't give a set. The other two groups give one set each.

One from each group: two times three times three, eighteen sets.

Two plus eighteen is twenty sets, six orders each. That's…

One hundred twenty numbers!

## Recap

The big idea: sort the digits by remainder first. Then only a few remainder mixes can work.

Count the digit sets for each mix, then multiply by the orders.

Deal yourself three digit cards, add them up, and catch you next time!
