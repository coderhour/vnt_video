# Three Seats, Gaps of Four, Sum Divisible by Three | AMC 10-Style Level 5

## The question

Ramona saves three of thirty seats in a row, numbered at least four apart.

Hi, I'm Vantee.

Today's AMC 10-style puzzle: pick x less than y less than z, all from one to thirty.

Both gaps, y minus x and z minus y, are at least four. And x plus y plus z is divisible by three.

How many such sets are there?

Choice A, six hundred eighty. Choice B, seven hundred thirty-six. Choice C, eight hundred forty-eight.

Choice D, nine hundred eighty-one. Or choice E, one thousand three hundred sixty.

So the three numbers are listed from small to big, like seat numbers.

Neighbors sit four or more apart, like four and eight. And the total must be a multiple of three.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: squeeze out the gaps

Welcome back! The gap rule is the hard part. Let's squeeze it away.

Keep x where it is. Slide y down by three, and slide z down by six.

Each gap shrinks by three, to one or more. And z, once at most thirty, is now at most twenty-four.

Try it: four, eight, twenty-seven squeezes to four, five, twenty-one.

It works backwards too. Any three numbers from one to twenty-four stretch back to a good set.

What about the total? We took away three plus six, which is nine, a multiple of three.

So the remainder by three stays put. Thirty-nine became thirty, and both are multiples of three.

Now sort one to twenty-four into piles by remainder: zero, one, or two. Eight in each pile.

Which mixes work? Three from the remainder zero pile works, and so do three ones or three twos.

So does one from each pile: zero plus one plus two is three.

What about two from one pile and one from another? Check all six mixes. None of them works.

All three from one pile: eight choose three is fifty-six. Three piles make one hundred sixty-eight.

One from each pile: eight times eight times eight, five hundred twelve.

Add them up. One hundred sixty-eight plus five hundred twelve gives…

Six hundred eighty, choice A!

## Solution 2: count the misses

Here is another way. Count every squeezed set: twenty-four choose three, two thousand twenty-four.

A set misses when exactly two numbers share a pile.

Pick that pile: three ways. Pick two of its eight numbers: twenty-eight ways.

Then pick the odd one out from the other sixteen numbers: sixteen ways.

Three times twenty-eight times sixteen is one thousand three hundred forty-four misses.

Two thousand twenty-four minus one thousand three hundred forty-four is six hundred eighty. It matches!

When would you pick this one? When the misses are easier to count, or as a quick check.

## Common traps

Now the traps. One thousand three hundred sixty is what you'd get if you skipped the gap rule.

From one to thirty, ten per pile: three times ten choose three, plus ten cubed.

Nine hundred eighty-one is what you'd get sliding z down only three: up to twenty-seven, nine per pile.

That is two hundred fifty-two plus seven hundred twenty-nine.

Eight hundred forty-eight is what you'd get counting same pile sets twice: three hundred thirty-six plus five hundred twelve.

Seven hundred thirty-six is what you'd get with four piles: two hundred twenty-four plus five hundred twelve. There are only three!

## Your turn

Your turn! Same numbers, one to thirty, and the total is still a multiple of three.

But now both gaps must be at least seven. How many sets are there now?

Comment your answer, then pause the video and try it!

*(Pause and try it: 5 s countdown)*

## Your turn: the answer

Squeeze again. Slide y down by six and z down by twelve. Six plus twelve is eighteen, a multiple of three.

Each gap shrinks by six, to one or more. Now z is at most eighteen, six per pile.

Same pile: six choose three is twenty, times three piles, sixty. One from each: six cubed, two hundred sixteen.

Sixty plus two hundred sixteen gives…

Two hundred seventy-six!

## Recap

Squeeze the gaps away, sliding by multiples of three, so every remainder stays put.

Then all three come from one pile, or one comes from each.

Next time you save seats for friends, leave room to squeeze. Take care!
