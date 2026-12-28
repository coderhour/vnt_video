# 7s Beat 3s: How Many Numbers Up to 999? | AMC 10 Counting

## The question

A lock with three dials, each from zero to nine.

How many codes have more sevens than threes?

Hi, I'm Vantee.

Today's AMC 10-style question: how many integers from one to nine hundred ninety-nine

have more digits equal to seven than digits equal to three?

Choice A: two hundred. Choice B: two hundred sixteen. Choice C: two hundred twenty.

Choice D: two hundred eighty. Choice E: four hundred forty.

Look at seven hundred thirty-seven. Two sevens, one three: it counts!

Three hundred seventy has one of each. That's a tie, so it doesn't count.

Put zeros in front, and every number is a three-dial code. Zeros aren't threes or sevens, so nothing changes.

That's our lock! Our goal: count the codes with more sevens than threes.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by sevens

Welcome back! Let's sort the codes by how many sevens they have.

No sevens? Then there can't be more sevens than threes. None.

One seven: three spots for it. A three would make a tie, so no threes allowed.

Each of the other two dials can be anything but three or seven. That's eight choices each.

Three times eight times eight is one hundred ninety-two.

Two sevens: pick the one dial that isn't a seven. Three ways.

That dial can be anything but seven. Even a three is fine, because two sevens beat one three!

So nine choices. Three times nine is twenty-seven.

Three sevens: there's just one code, with a seven on every dial.

Add them: one hundred ninety-two, twenty-seven and one.

The answer is two hundred twenty! That's choice C.

## Solution 2: the mirror swap

Here's a slicker way. Take any code. Turn each three into a seven, and each seven into a three.

Seven, three, seven becomes three, seven, three. More sevens turns into more threes!

Swap again and you're back. So these two kinds of codes pair up, and there are equally many.

A tie stays a tie after the swap, so we set the ties aside.

There are one thousand codes. The all-zero code is a tie, so it's fine to include it.

So our answer is half of what's left after the ties.

The first kind of tie has no threes and no sevens. That's eight choices on each dial.

Eight times eight times eight is five hundred twelve.

The other kind has one three and one seven: three spots for the three, then two for the seven.

The last dial has eight choices. Three times two times eight is forty-eight.

Two of each won't fit on three dials. So the ties total five hundred twelve plus forty-eight, five hundred sixty.

One thousand minus five hundred sixty is four hundred forty.

Half of that is two hundred twenty. Same answer!

When would you pick this way? When a swap flips the question, and the ties are easy to count.

## Common traps

Choice E, four hundred forty, counts every code that isn't a tie.

Half of those have more threes, so we still need to cut it in half.

Choice D, two hundred eighty, is what you'd get if you halved the five hundred sixty ties instead.

Choice B, two hundred sixteen, is what you'd get if you missed four codes:

the one with three sevens, and the three codes with two sevens and a three.

Choice A, two hundred, is a nice round number, but it's twenty short.

## Your turn: digits one to five

Your turn! Build three-digit numbers using only the digits one to five. Repeats are fine.

How many of them have more fives than ones?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Digits one to five: the answer

Five choices for each digit: five times five times five is one hundred twenty-five numbers.

Ties with no ones and no fives: three times three times three is twenty-seven.

Ties with one of each: three spots for the one, two for the five, three choices for the last digit. Eighteen.

That's forty-five ties. One hundred twenty-five minus forty-five is eighty.

Half of it: the answer is forty!

## Recap

When a swap turns one side into the other, both sides are the same size.

So count the ties, take them out, and cut the rest in half.

See you at the next one!
