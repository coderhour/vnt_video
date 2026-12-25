# Same Number, 12 Zeros or 47? | AMC 10 Number Theory

## The question

People use base ten. Computers use base two.

One giant number: twelve zeros, or forty-seven!

Here's the question. n factorial means one times two times three, all the way up to n.

What is the smallest base b, from two up, for which fifty factorial,

written in base b, ends in exactly seven zeros?

Choice A: seven. B: twenty-five. C: twenty-seven. D: fifty-four. E: sixty-four.

Hi, I'm Vantee.

Our giant number is fifty factorial. Base ten gives it twelve zeros, and base two gives it forty-seven.

We want a base that gives exactly seven. Not six, not eight.

And if several bases do that, we want the smallest one.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: walk up the bases

Welcome back! Six hundred is six times ten times ten. Two tens come out, so it ends in two zeros.

Any base b works the same way. Each b you can pull out puts one more zero at the end.

Test it: twelve is three times two times two. In base two, that's one, one, zero, zero. Two zeros!

So we want a b that comes out of fifty factorial exactly seven times.

Every base is built from primes. So let's count the primes inside fifty factorial.

Ten multiples of five give one five each. Twenty-five and fifty give a second one. That's twelve fives.

Threes work the same way: sixteen, plus five from multiples of nine, plus one from twenty-seven. Twenty-two threes.

For the twos, keep halving fifty and rounding down: twenty-five, twelve, six, three, one. Forty-seven twos.

Seven multiples of seven give one seven each, and forty-nine gives an extra. Eight sevens!

The prime eleven shows up four times, and bigger primes three times at most.

Walk up from base two. A prime of eleven or more in the base means four zeros at most. Cross those out!

Bases seven, fourteen and twenty-one use one seven per zero. The sevens run out first: eight zeros.

Bases five, ten, fifteen and twenty use one five per zero. That's twelve zeros.

Twenty-five uses TWO fives per zero. Twelve fives make only six pairs. Six zeros, too few!

The other ten bases use only twos and threes. How few zeros can they get?

Base eighteen needs two threes per zero. Twenty-two threes make eleven pairs, so eleven zeros.

Check the rest the same way, and none goes below eleven. All too many!

Next is base twenty-seven. That's three times three times three, so it uses three threes per zero.

Twenty-two threes make seven full groups, with one three left over.

Exactly seven zeros! The smallest base is twenty-seven. Choice C!

## Solution 2: keep the scarce piece

Can we skip all that crossing out? Look at base fifty-four. It's two times twenty-seven.

There are plenty of twos. But the threes make only seven groups, so fifty-four gets seven zeros.

The two never mattered! Drop it, and base twenty-seven still gets seven zeros.

That works for any base. Keep only the prime piece that runs out first.

You get the same zeros, and the base never gets bigger.

So the smallest base must be ONE prime, multiplied by itself some number of times.

Now ask each prime: which group size makes exactly seven groups?

Forty-seven twos in groups of five make nine. In groups of six, they make seven. That's base sixty-four.

Twenty-two threes in groups of three make seven. That's base twenty-seven.

Fives make twelve groups, then six. Sevens make eight, then four. They both skip seven!

Sixty-four or twenty-seven? The smaller one wins: twenty-seven again!

Walk up one base at a time when the list is short. Use the scarce piece when it gets long.

## Common traps

Choice A: seven. There are seven multiples of seven, but forty-nine hides an extra seven. That's eight zeros.

Choice B: twenty-five. Seven zeros would need fourteen fives. We only have twelve.

Choice D: fifty-four. It does end in seven zeros, but it's twice as big as it needs to be.

Choice E: sixty-four. It gets seven zeros too, but it only looks at twos. The threes do better!

## Your turn: a variant

Your turn! This time, the number is thirty factorial.

What is the smallest base in which it ends in exactly three zeros?

Pause the video, and count your primes first!

*(Pause and try it: 5 s countdown)*

Thirty factorial holds twenty-six twos, fourteen threes, seven fives and four sevens.

For three groups, take the twos seven at a time. That's base one hundred twenty-eight.

Take the threes four at a time. That's base eighty-one.

Sevens make four groups, or two. Bigger primes make two at most. No help there.

Take the fives two at a time: three pairs, and one five left over.

So the smallest base is twenty-five!

## Recap

Zeros at the end count how many times the base comes out.

Split the base into primes. The one that runs out first decides.

Keep that pencil moving!
