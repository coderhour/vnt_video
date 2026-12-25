# AABB Numbers Divisible by 36 | AMC 8-Style Level 4

## The question

Two matching digits, then two more. Can thirty-six divide a number like that?

Hi, I'm Vantee.

Today's AMC 8-style question is about four-digit numbers of the form A, A, B, B.

For example, three three five five has this form. And A may equal B.

How many of these numbers are divisible by thirty-six?

One, two, three, four, or five?

So we pick a digit for the front pair, and a digit for the back pair.

The front digit A can't be zero, because then it wouldn't be a four-digit number.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split thirty-six

Welcome back! Thirty-six is hard to test all at once, so let's split it into four times nine.

Four and nine share no factor bigger than one.

So a number that passes the test for four and the test for nine is divisible by thirty-six.

The test for four looks at the last two digits. Here, that's B, B.

And B, B is eleven times B. Eleven has no factor of two, so B itself must be a multiple of four.

So B is zero, four, or eight.

The test for nine adds the digits. Two A's and two B's make twice the sum of A and B.

The factor two doesn't help with nine, so A plus B itself must be a multiple of nine.

Two digits add up to at most eighteen, and eighteen needs two nines. But B can't be nine.

And A isn't zero, so the sum isn't zero. That leaves exactly nine for A plus B.

If B is zero, A is nine. If B is four, A is five. If B is eight, A is one.

So how many numbers work?

Three numbers!

## Solution 2: pull out an eleven

Another way: pull out an eleven. Three three five five is eleven times three hundred five.

It always works: A, A, B, B is eleven times the three-digit number A, zero, B.

Eleven and thirty-six share no factor bigger than one, so A, zero, B must be a multiple of thirty-six.

Now list the three-digit multiples of thirty-six, and look for a zero in the middle.

Out of twenty-five multiples, only one hundred eight, five hundred four, and nine hundred have one.

Eleven times each gives one thousand one hundred eighty-eight, five thousand five hundred forty-four, and nine thousand nine hundred. It matches!

When would you pick this one? When the digits repeat in pairs.

## Common traps

Choice A, one, is what you'd get if you stopped at the first number you found. Test every B!

Choice B, two, is what you'd get if you forgot that B can be zero. Nine thousand nine hundred counts.

Choice D, four, is what you'd get if you let A be zero too. But four zeros isn't a four-digit number.

Choice E, five, is what you'd get if you tested for two and nine. That only checks for eighteen.

## Your turn: divide by twelve

Your turn! Use the same form: A, A, B, B.

How many of these four-digit numbers are divisible by twelve?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Divide by twelve: the answer

Twelve is four times three. The test for four is the same, so B is zero, four, or eight.

For three, A plus B must be a multiple of three.

If B is zero, A is three, six, or nine. If B is four, A is two, five, or eight.

If B is eight, A is one, four, or seven.

Three choices for A, for each of three B's. That makes…

Nine numbers!

## Recap

The big idea: split the divisor into parts that share no factor above one, then pass every test.

Hunt for more numbers with matching pairs. Keep counting, and see you soon!
