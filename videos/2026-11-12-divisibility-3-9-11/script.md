# AMC 10 Core Formula: Divisibility by 3, 9 and 11

## The formula

Is four hundred fifty-two thousand four hundred fifty-two divisible by thirteen?

One fact makes it a three-second problem.

I'm Vantee, and digit tests show up again and again on the AMC 10.

## What it says

Three and nine use the digit sum. If three or nine divides the digit sum, it divides the number.

Eleven uses the alternating sum. Start at the ones digit with plus, then minus, plus, minus.

If eleven divides that sum, it divides the number. Zero counts, and so do negatives like minus eleven.

Even better, each sum leaves the same remainder as the number: mod nine, or mod eleven.

If the alternating sum is negative, add elevens first.

Check eight hundred ninety-one. Its digit sum is eighteen, so nine divides it. One minus nine plus eight is zero, so eleven does too.

## Why it's true

Why does it work? First: congruent mod nine means same remainder when you divide by nine.

And inside plus and times, you can swap a number for one congruent to it.

Ten is nine plus one, so ten is congruent to one, mod nine. One hundred is ninety-nine plus one: congruent to one too.

Each power of ten is ten times the one before. Swap that ten for a one, and it stays one, forever.

So in four thousand seven hundred thirty-eight, every digit counts as itself. Four plus seven plus three plus eight: twenty-two.

Twenty-two leaves four, so the number leaves four. And ten is three threes plus one, so the same proof works for three.

Now eleven. Ten is eleven minus one, so ten is congruent to minus one, mod eleven!

One hundred is ninety-nine plus one, so it's plus one. One thousand is ten times that: minus one again.

The signs take turns. So four thousand seven hundred thirty-eight acts like eight, minus three, plus seven, minus four.

That's eight. And four thousand seven hundred thirty-eight is eleven times four hundred thirty, plus eight!

Now our big number. Seven times eleven is seventy-seven, and seventy-seven times thirteen is one thousand one.

Four hundred fifty-two thousand four hundred fifty-two is four hundred fifty-two thousand, plus four hundred fifty-two.

That's four hundred fifty-two times one thousand one. So yes, thirteen divides it! Seven and eleven too.

Same trick, bigger blocks: one thousand is one thousand one minus one. So mod one thousand one, blocks of three digits alternate.

Try three hundred seventy-one thousand two hundred ninety-four. Two hundred ninety-four minus three hundred seventy-one is minus seventy-seven.

Seventy-seven is seven times eleven, and thirteen doesn't divide it. So seven and eleven divide our number, and thirteen doesn't.

## Example 1: three tests

Example one. Which of three, nine and eleven divide ninety-two thousand six hundred thirty-one?

Which formula? For three and nine, the digit sum. Nine plus two plus six plus three plus one is twenty-one.

Three divides twenty-one, but nine doesn't. So three divides our number, and nine doesn't.

For eleven, start at the ones digit. One minus three plus six minus two plus nine is eleven!

Eleven divides eleven, so eleven divides it. Three and eleven: it's thirty-three times two thousand eight hundred seven.

## Example 2: one, two, three, four

Example two is AMC 10-style.

How many four-digit numbers use each of the digits one, two, three and four once, and are divisible by eleven?

Choices: two, four, six, eight, or twelve.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Eleven, so the alternating sum. The ones and hundreds digits get plus.

The tens and thousands digits get minus.

All four digits add to ten. Any two of them add to between three and seven, and the other two make the rest of ten.

So the alternating sum is between three minus seven and seven minus three: minus four to four. The only multiple of eleven there is zero!

So the plus pair and the minus pair both add to five: one and four, or two and three.

Choose which pair gets the plus places: two ways. Order that pair: two ways.

Last, order the other pair: two ways.

Two times two times two: eight numbers! One of them is one thousand two hundred forty-three, eleven times one hundred thirteen.

If you never swap which pair gets the plus places, you'd get four.

Forget the orders inside the pairs instead, and you'd get two.

Six picks any pair for the plus places, without checking the sums.

Twelve is half of all twenty-four orders, but eleven is pickier.

## Example 3: six-digit palindromes

Example three is a challenge. A palindrome reads the same both ways, like two hundred thirty-five thousand five hundred thirty-two.

How many six-digit palindromes are divisible by seven? Choices: ninety, one hundred twenty-six, one hundred twenty-eight, one hundred forty, or one hundred fifty.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Seven? Think one thousand one. Write the palindrome as a, b, c, c, b, a. The first digit a can't be zero.

Use blocks of three.

Mod one thousand one, and so mod seven, the number acts like the right block, c b a, minus the left block, a b c.

c b a minus a b c: the b's cancel. That leaves ninety-nine c minus ninety-nine a: ninety-nine times c minus a.

Seven is prime, and it doesn't divide ninety-nine. So seven must divide c minus a.

c minus a is between minus nine and eight. So it's minus seven, zero or seven.

c equals a: nine ways. c is a plus seven: a is one or two. c is a minus seven: a is seven, eight or nine.

Nine plus two plus three is fourteen pairs. And b is free: ten choices. Fourteen times ten: one hundred forty!

Ninety keeps only c equals a. One hundred twenty-six forgets that b can be zero.

One hundred twenty-eight is nine hundred palindromes over seven, rounded down. They aren't spread evenly. One hundred fifty needs fifteen pairs.

## Common traps

Trap one: using the digit sum for other numbers. One thousand eight hundred ninety-nine has digit sum twenty-seven.

But it's twenty-seven times seventy, plus nine. Ten minus one is nine, so the digit sum only works for three and nine.

Trap two: for a remainder by eleven, you must start at the ones digit.

Two thousand twenty-six: six minus two plus zero minus two is two. Check: it's eleven times one hundred eighty-four, plus two.

From the left, two minus zero plus two minus six is minus two. Add eleven: nine, not two! Only the yes-or-no test works from either end.

## Last video's challenge

Before we wrap up: last video's challenge!

Mod five, powers of two go two, four, three, one. Powers of three go three, four, two, one. Both cycles are four long.

Two thousand twenty-six is four times five hundred six, plus two. So both sit at their second spot: four and four.

Four plus four is eight, which leaves three. Shrink the exponent by five instead, and you'd get zero. The answer is D!

## Your challenge

Now here's your challenge!

The five-digit number two, P, two, seven, Q, where P and Q are digits, is divisible by ninety-nine. What is P plus Q? A, three. B, five. C, seven. D, nine. Or E, sixteen.

Comment your letter below. I'll reveal the answer in the next video!

## Summary

Ten is one off from nine and eleven, so digits add, mod nine, and alternate, mod eleven.

And one thousand one is seven times eleven times thirteen.

Happy digit hunting!
