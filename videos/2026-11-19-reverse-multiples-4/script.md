# Works Forwards AND Backwards? | AMC 8 Number Theory

## The question

Twenty is a trap on this one. The reversed digits hide why.

Here's an AMC 8-style question. Take a three-digit number whose last digit is not zero.

The number and its reverse must both be multiples of four. How many such numbers are there?

The choices are sixteen, twenty, thirty-two, forty, and forty-five.

Hi, I'm Vantee.

The reverse just flips the digits. Four hundred twelve flips to two hundred fourteen.

Four hundred twelve is four times one hundred three. But two hundred fourteen over four leaves two. So it fails.

And why no zero at the end? Try four, eight, zero. It flips to zero, eight, four. That's not a three-digit number.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: make a list

Welcome back! First, a quick test for multiples of four.

One hundred is four times twenty-five. So the hundreds never matter. Only the last two digits do.

Call the digits a, b, c. The number ends in b, c. The reverse ends in b, a.

So both endings must be multiples of four. And notice: the middle digit b is in both!

Let's make a list of two-digit endings, sorted by the tens digit.

Skip endings with a zero at the end, like sixty and eighty. No end digit can be zero.

Tens digit zero: four and eight. Tens digit one: twelve and sixteen. Tens digit two: twenty-four and twenty-eight.

Keep going, all the way to ninety-two and ninety-six. Every tens digit gets exactly two endings!

The middle digit picks one row. That's ten rows to choose from.

The last digit c comes from that row: two choices. The first digit a, from the same row: two choices.

Row five has fifty-two and fifty-six. So two hundred fifty-six works, and so does its reverse, six hundred fifty-two.

Ten rows, times two, times two.

The answer is...

Forty! Choice D.

## Solution 2: odd or even middle

Why does every row have exactly two? Let's split by the middle digit: even or odd.

For an even middle, the tens part, like forty, is already a multiple of four. Forty is four times ten.

So the last digit alone must be a multiple of four: four or eight. Zero isn't allowed.

Odd middle: the tens part, like thirty, is two more than a multiple of four. Thirty is twenty-eight plus two.

So the last digit must add two more: two or six. Two plus two is four. Six plus two is eight.

The first digit follows the same rule, because the reverse ends in the middle digit, then a.

Five even middles, zero to eight, times two, times two, make twenty.

Five odd middles, one to nine, make twenty more. Twenty plus twenty is forty again!

When would you pick this one? When digits get flipped and you want a rule instead of a long list.

## Common traps

Choice B, twenty, is what you'd get if you stopped after the even middles. The odd middles count too!

Choice A, sixteen, is what you'd get if you also threw out zero as a middle digit. Four middles times four end pairs.

But zero in the middle is fine. Four hundred four is four times one hundred one.

Choice C, thirty-two, is what you'd get if you listed the middle digits as one through eight.

That misses zero and nine! Eight middles, times four end pairs, is thirty-two.

Choice E, forty-five, is what you'd get if you only counted numbers that read the same both ways.

Then if you thought an even middle was enough, with no test for four: nine matching end digits, one to nine, times five even middles. Forty-five.

## Your turn: four digits

Your turn! Same idea, but now with four-digit numbers whose last digit is not zero.

How many have both the number and its reverse a multiple of four?

Drop your answer in the comments, then pause and work it out!

*(Pause and try it: 5 s countdown)*

Call the digits a, b, c, d. The number ends in c, d. The reverse ends in b, a.

This time the two endings share no digit! Each can be any ending on our list: ten rows times two, twenty.

Twenty endings for c, d, times twenty endings for b, a.

The answer is...

Four hundred!

## Recap

The big idea: to test a multiple of four, look only at the last two digits.

Flip a three-digit number, and the middle digit sits in both of those endings. So sort by the middle digit.

With no zero at the ends: an even middle needs ends of four or eight. An odd middle needs two or six.

Flip a few numbers yourself, and see you at the next one!
