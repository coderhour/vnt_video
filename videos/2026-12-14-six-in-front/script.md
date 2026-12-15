# Put a 6 in Front: Still a Multiple? | AMC 8 Number Theory

## The question

Tobin writes a six before twenty-five. Six hundred twenty-five is exactly twenty-five times twenty-five!

Hi, I'm Vantee.

Here's the AMC 8-style question. Write the digit six in front of a two-digit number N.

That makes a three-digit number. For how many two-digit N is it a multiple of N?

Choice A is nine, B is ten, C is eleven, D is twelve, and E is thirteen.

A multiple of N means N goes into it evenly, with nothing left over.

The twenty-five from the story works. We want every two-digit number that works, from ten up to ninety-nine.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split off the hundreds

Welcome back! A six in front adds six hundred. Twenty-five becomes six hundred plus twenty-five.

Let's split the new number into two piles: six hundred, and the number N itself.

The second pile always works, because N fits into N exactly once.

So the whole thing splits evenly exactly when N goes into six hundred.

Check Tobin's number: twenty-five goes into six hundred exactly twenty-four times. One more makes twenty-five.

Now try eleven. Six hundred eleven divided by eleven leaves six. So does six hundred alone!

Our job: count the two-digit numbers that divide six hundred. Let's make a list of factor pairs.

They multiply to six hundred. One times six hundred. Two times three hundred. Three times two hundred.

Four times one hundred fifty. Five times one hundred twenty. Six times one hundred.

Eight times seventy-five. Ten times sixty. Twelve times fifty.

Fifteen times forty. Twenty times thirty. Twenty-four times twenty-five.

Numbers we skipped, like seven or eleven, leave a remainder. Past twenty-four, the pairs flip, so we stop.

Now circle the two-digit ones: seventy-five, ten, sixty, twelve, fifty, fifteen, forty, twenty, thirty, twenty-four and twenty-five.

Count the circles. The number of N that work is

eleven!

## Solution 2: build from primes

Here's a second way, with no pairs to hunt. Break six hundred into primes.

Six hundred is two times two times two, times three, times five times five.

Every divisor picks some twos, maybe the three, and some fives.

Make a grid: one, two, four or eight across, and one, five or twenty-five down.

That grid holds twelve divisors. The two-digit ones: ten, twenty, forty, twenty-five and fifty. That's five.

Now multiply every box by three. Two-digit: fifteen, seventy-five, thirty, twelve, sixty and twenty-four.

That's six more. Five plus six makes eleven again!

When would you pick this one? When a number has lots of factors, and hunting pairs gets slow.

## Common traps

Ten is what you'd get if you kept only the pairs where both numbers have two digits.

That drops seventy-five, whose partner is just eight. But eight times seventy-five is still six hundred.

Nine is what you'd get if you missed both ends of the list, ten and seventy-five.

Both work: six hundred ten is sixty-one tens, and six hundred seventy-five is nine seventy-fives.

Twelve is what you'd get if you also counted one hundred. It divides six hundred, but it has three digits.

Thirteen is what you'd get if you also counted the number one hundred and the number eight. Eight has just one digit.

## Your turn: a four in front

Your turn! Write the digit four in front of a two-digit number N.

For how many two-digit N is the new number a multiple of N?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## A four in front: the answer

A four in front adds four hundred, so N must divide four hundred.

Pairs with a two-digit number: five times eighty, eight times fifty, ten times forty, sixteen times twenty-five, twenty times twenty.

Circle the two-digit numbers. Don't forget eighty, and twenty counts just once.

Eighty, fifty, ten, forty, sixteen, twenty-five and twenty. That's

seven numbers!

## Recap

The big idea: N always divides itself, so N divides six hundred plus N exactly when it divides six hundred.

Then count the divisors in the right range, and check both ends of the list.

Pick any digit, stick it in front, and see which numbers still divide it!
