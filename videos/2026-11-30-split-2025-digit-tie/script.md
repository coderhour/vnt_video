# Split 2025, Same Digit Sum? | AMC 10-Style Level 5

## The question

Both pairs make two thousand twenty-five. Whose digits add up to more?

Guess now, before we start!

Hi, I'm Vantee.

Today's AMC 10-style question: for how many n from one to two thousand twenty-four

does n have the same digit sum as two thousand twenty-five minus n?

Is it forty-two, sixty-two, ninety-eight, one hundred four, or six hundred forty?

Split two thousand twenty-five into n and its partner. We want the digit sums to tie.

Nine and two thousand sixteen tie: both digit sums are nine.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the carries

Welcome back! One thousand plus one thousand twenty-five: the digits add up to nine.

Nine hundred ninety-nine plus one thousand twenty-six: the digits add up to thirty-six!

Same total, so why the jump? Add in columns. Nine plus six is fifteen: write five, carry one.

A ten became a one, so the digit total dropped by nine. Every carry costs exactly nine.

This pair has three carries. Nine plus three nines makes thirty-six.

So for every split, the two digit sums add to nine, plus nine for each carry.

Only three columns can carry. A carry out of the thousands would make a fifth digit.

Tied digit sums need an even total. Zero to three carries give nine, eighteen, twenty-seven, thirty-six.

So it's one carry with digit sums of nine each, or three carries with eighteen each.

Each column must end in the matching digit of two thousand twenty-five.

Ones make five or fifteen. Tens make two or twelve, counting a carry in.

Hundreds make zero or ten. Thousands make exactly two.

One carry out of the tens only? The hundreds would make ten and carry again. Impossible!

Case one: the only carry is out of the ones.

From the ones up, the digit pairs add to fifteen, one, zero and two.

So n's ones digit is six to nine, its tens zero or one, hundreds zero, thousands zero to two.

Digit sum nine leaves just six numbers, from nine up to two thousand sixteen.

Case two: the only carry is out of the hundreds. The pairs add to five, two, ten and one.

So n has thousands digit zero or one, tens zero to two, and ones zero to five.

That's two times three times six, thirty-six choices.

The hundreds digit then tops the digit sum up to nine.

It always lands from one to nine, so all thirty-six work!

Case three: all three carries, so each digit sum is eighteen.

The pairs add to fifteen, eleven, nine and one. So ones are six to nine, tens two to nine.

Fix the thousands and ones digits. Then hundreds plus tens must hit a target.

Thousands zero, ones six: hundreds plus tens must make twelve. Tens three to nine, seven ways.

Targets nine, ten and eleven allow any tens digit from two to nine: eight ways each.

Thousands zero gives seven plus eight plus eight plus eight: thirty-one.

Thousands one gives eight, eight, eight, then seven for target eight. Thirty-one again: sixty-two in all.

Six plus thirty-six plus sixty-two is one hundred four. The answer is D!

## Solution 2: the nines check

Here's a second view. A number and its digit sum leave the same remainder when divided by nine.

Tied digit sums mean n and its partner have equal remainders.

They add up to two thousand twenty-five, a multiple of nine. So the remainders add to zero or nine.

Nine is odd, so both remainders are zero. Both digit sums are multiples of nine!

Twenty-seven can't tie: those four numbers all have partners with digit sum nine.

So only nine and eighteen are left. Use this check first whenever digit sums must match.

## Common traps

Choice A, forty-two, is what you'd get counting only the one-carry cases: six plus thirty-six.

Choice B, sixty-two, counts only the cases with three carries.

Choice C, ninety-eight, is one hundred four minus six. It misses case one, like the pair nine, two thousand sixteen.

Choice E, six hundred forty, counts every number with three carries: two times ten times eight times four.

But one thousand nine hundred ninety-nine has three carries and digit sum twenty-eight.

Its partner, twenty-six, has only eight. Not a tie!

## Your turn: a variant

Your turn! How many n from one to two hundred twenty-four tie with two hundred twenty-five minus n?

Pause the video, then find the carries!

*(Pause and try it: 5 s countdown)*

Welcome back! Only two columns can carry, and we need an odd number, so exactly one.

One carry out of the ones gives six numbers, from nine up to two hundred sixteen.

One carry out of the tens: hundreds zero or one, ones zero to five, and tens tops up to nine. Twelve!

Six plus twelve is eighteen.

## Recap

Remember: every carry costs nine from the digit total.

Tied digit sums meant an odd number of carries. The rest was careful counting.

You have got this!
