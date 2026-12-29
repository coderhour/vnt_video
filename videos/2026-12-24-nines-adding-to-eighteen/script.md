# Multiples of 9 With Digit Sum 18: How Many?

## The question

Eight hundred ninety-one: nine divides it, and its digits add to eighteen.

Hi, I'm Vantee.

Here's an AMC 8-style question.

How many three-digit multiples of nine have a digit sum of exactly eighteen?

Is it forty-five, fifty-two, fifty-four, fifty-five, or one hundred?

Eight plus nine plus one is eighteen, so eight hundred ninety-one counts.

One hundred eight is a multiple of nine too, but its digits add to only nine. It's out.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by digit sum

Welcome back! First, how many three-digit multiples of nine are there?

Nine times one hundred eleven is nine hundred ninety-nine. So up to there, we have one hundred eleven multiples.

The first eleven, nine up to ninety-nine, are too short. That leaves one hundred.

Here's the nine rule: a number is a multiple of nine exactly when its digit sum is.

Three digits add to at most twenty-seven. So each digit sum is nine, eighteen, or twenty-seven.

So count the ones with sum nine or twenty-seven, and take them away.

Twenty-seven needs three nines. That's just one number: nine hundred ninety-nine.

Now digit sum nine. If the hundreds digit is one, the other two digits add to eight.

The tens digit can be zero up to eight, and the ones digit fills in the rest. Nine ways.

If the hundreds digit is two, the others add to seven. Eight ways. Then seven ways, and so on.

If the hundreds digit is nine, only nine hundred works. One way.

Nine plus eight plus seven, all the way down to one, is forty-five.

One hundred, minus those forty-five, minus the one with digit sum twenty-seven, is

Fifty-four! Choice C.

## Solution 2: count them directly

Here's another way: count the eighteens directly. Any number with digit sum eighteen is a multiple of nine.

If the hundreds digit is one, the other two must add to seventeen. Eight and nine, or nine and eight. Two ways.

If it's two, they add to sixteen. Seven and nine, eight and eight, nine and seven. Three ways.

Raise the hundreds digit by one, and the tens digit can start one lower. That's one more way.

If it's nine, the others add to nine. The tens digit can be anything from zero to nine. Ten ways.

So add two, three, four, all the way up to ten. Two and ten make twelve. So do three and nine.

Four and eight, and five and seven, too. Four twelves are forty-eight, plus the six in the middle.

Fifty-four again! Pick this way when you want one digit sum and don't need the others.

## Common traps

Choice E, one hundred, counts every three-digit multiple of nine and skips the digit sum.

Choice A, forty-five, counts the ones with digit sum nine instead of eighteen.

Choice D, fifty-five, is what you'd get if you took away the forty-five, but forgot nine hundred ninety-nine.

Choice B, fifty-two, is what you'd get if you missed the two that start with one: one hundred eighty-nine and one hundred ninety-eight.

## Your turn: threes and twenty-one

Your turn! How many three-digit multiples of three have a digit sum of exactly twenty-one?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Twenty-one: the answer

Twenty-one is a multiple of three, so every number with that digit sum counts.

The last two digits add to at most eighteen. So the hundreds digit is at least three.

Three needs eighteen more: only nine and nine. One way. Four needs seventeen: two ways.

It grows by one each time, up to nine. That needs twelve more: three and nine, up to nine and three. Seven ways.

One plus two plus three, up to seven, is

Twenty-eight numbers!

## Recap

The big idea: sort the multiples by digit sum, because each digit sum has its own count.

Then count only the group you want, or take the other groups away from the total.

Now try four digits with sum eighteen, if you dare. Bye for now!
