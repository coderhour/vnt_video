# 30 + 3 = 33: How Many Numbers Do This? | AMC 8 Number Theory

## The question

Thirty plus its reverse, three, makes thirty-three. That reads the same backwards!

Hi, I'm Vantee.

Here's an AMC 8-style puzzle. Take a two-digit number, and add its reverse.

For how many two-digit numbers is the sum a palindrome? That means it reads the same both ways.

Is it forty-five, forty-six, fifty-three, fifty-four, or ninety?

Numbers that end in zero are allowed. Thirty flips to zero three, and that's just three.

But nineteen plus ninety-one is one hundred ten. Backwards, that's zero, one, one. Not a palindrome.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: add column by column

Welcome back! Let's stack the number on top of its reverse and add, column by column.

The two digits swap places. So the ones column and the tens column both add the same pair.

So everything depends on one question: does any column carry?

Case one: no carry. The pair adds to nine or less, so both columns show the same digit.

Twenty-four plus forty-two is sixty-six. With no carry, it's a palindrome every time!

Now count them. If the tens digit is one, the ones digit can be zero through eight. Nine numbers.

If the tens digit is two, it's zero through seven. Eight numbers.

Each step up loses one, until a tens digit of nine leaves only ninety.

Nine plus eight plus seven, all the way down to one, makes forty-five.

Case two: the pair adds to ten or more, so both columns carry. The sum has three digits.

Even ninety-nine plus ninety-nine is under two hundred. So the sum starts with one, and it must end in one too.

The ones digit comes from the pair's total. From ten up to eighteen, only eleven ends in one.

Test it: twenty-nine plus ninety-two is one hundred twenty-one. A palindrome!

Which pairs add to eleven? Tens digit two goes with nine, three with eight, and so on, up to nine with two.

That's eight more numbers, and each sum is one hundred twenty-one. Forty-five plus eight makes...

Fifty-three numbers! Choice C.

## Solution 2: place value

Here's a faster way. The tens digit counts ten times in the number, and once in the reverse.

Together, that's eleven times the digit. The ones digit gets one plus ten: eleven times, too.

So the sum is eleven times the digit total. Only the total matters.

Totals one to nine give eleven, twenty-two, and so on up to ninety-nine. All palindromes.

Totals ten to eighteen give one hundred ten, one hundred twenty-one, and so on up to one hundred ninety-eight.

They all start with one, but only one hundred twenty-one ends in one. That's total eleven.

For total four, the tens digit can be one through four. Four numbers! Totals up to nine all work that way.

One plus two, all the way to nine, is forty-five. Plus eight for total eleven: fifty-three again!

When would you pick this one? When you want every sum in one formula.

## Common traps

Choice A, forty-five, stops after the no-carry case. It misses the sum one hundred twenty-one.

Choice B, forty-six, is what you'd get if you added just one for that sum.

But we're counting starting numbers, not sums. Eight different numbers land on one hundred twenty-one.

Choice D, fifty-four, counts nine pairs for total eleven. But one goes with ten, and ten isn't a digit.

Choice E, ninety, is every two-digit number, as if all multiples of eleven were palindromes.

But thirty-nine plus ninety-three is one hundred thirty-two. That's twelve elevens, and not a palindrome.

## Your turn: even numbers only

Your turn! This time, start with an EVEN two-digit number, and add its reverse.

For how many even two-digit numbers is the sum a palindrome?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Even numbers only: the answer

Use the same two cases, but now the ones digit is zero, two, four, six or eight.

No carry: with ones digit zero, the tens digit can be one through nine. Nine numbers.

Ones digit two gives seven numbers, four gives five, six gives three, and eight gives one. Twenty-five in all.

Total eleven: ninety-two, seventy-four, fifty-six and thirty-eight. Four more.

Twenty-nine numbers!

## Recap

The big idea: write the sum in terms of the digits. Here, it's eleven times the digit total.

Then split the count into cases: no carry, and a carry. Check each case, then add them up.

Try it with the last two digits of a phone number. See you next time!
