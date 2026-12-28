# When Do 100's Digits Add to 10? | AMC 10 Number Bases

## The question

In base sixteen, the digits of one hundred add to ten.

Which other bases do that?

Hi, I'm Vantee.

Today's AMC 10-style puzzle: for how many integers b, from two to one hundred,

do the digits of one hundred, written in base b, add up to ten?

Choice A: six. Choice B: seven. Choice C: eight. Choice D: ten. Choice E: twelve.

In base b, each place is worth b times the place to its right. Every digit is less than b.

A digit can be big. In base twenty, fifteen is one single digit. We draw it in a box.

Our goal: count every base, from two to one hundred, where the digits of one hundred add up to ten.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by digit count

Welcome back! Let's sort the bases by how many digits one hundred gets.

Ten squared is one hundred. So from base eleven to base one hundred, there are exactly two digits.

Call them a and c. Then one hundred is a times b, plus c.

Now subtract the digit sum, a plus c, which should be ten.

The c cancels out. So ninety is a times b, minus a. That's a times b minus one.

So b minus one divides ninety, which is two times three times three times five.

Its divisors: one, two, three, five, six, nine, ten, fifteen, eighteen, thirty, forty-five and ninety.

Here b is at least eleven, so b minus one is at least ten. That leaves six divisors.

For each one, a is ninety divided by b minus one. Then c is ten minus a.

Base eleven gives nine and one. Base sixteen gives six and four. Base nineteen gives five and five.

Base thirty-one gives three and seven. Base forty-six gives two and eight. Base ninety-one gives one and nine.

Every digit is less than its base. That's six bases so far!

Now the small bases, ten and below. Here one hundred has three digits or more.

Here's the trick. A bundle of b is a group of b minus one, plus one extra.

Bigger places work too. b squared minus one is b minus one, times b plus one.

Multiply by b again, and that one extra becomes b. So there's one extra once more.

So every place is worth a multiple of b minus one, plus one.

A digit three in a place means three copies, so three extra ones.

So one hundred is a multiple of b minus one, plus the digit sum. Again, b minus one must divide ninety.

Now b minus one is at most nine. That gives bases two, three, four, six, seven and ten.

Base two: one, one, zero, zero, one, zero, zero. The sum is three. No.

Base three: one, zero, two, zero, one. Base four: one, two, one, zero. Both sums are four. No.

Base six: two, four, four. That's ten. Yes!

Base seven: two, zero, two. That's four. Base ten: one, zero, zero. That's one. No.

One small one plus six big ones. The answer is seven! That's choice B.

## Solution 2: the remainder rule

Here's a faster way. In base ten, you may know the trick called casting out nines.

Take two hundred forty-eight. Its digit sum is fourteen. Divide each by nine, and both leave five.

It works because ten, a hundred and a thousand are each a multiple of nine, plus one.

In base b, use b minus one instead. It divides ninety, so all twelve candidates come in one list.

But the rule is needed, not enough. Base ten gives one, zero, zero. That's only one!

Check all twelve, and exactly seven pass. Seven again!

When would you pick this way? When the base is unknown, but the digit sum is given.

## Common traps

Choice A, six, is what you'd get if you only checked the two-digit bases. That misses base six!

Choice C, eight, is what you'd get if you also counted base ten, with digits ten and zero.

But ten isn't a digit in base ten. The digits there stop at nine!

Choice D, ten, is the digit sum itself, not the number of bases.

Choice E, twelve, counts every base on the list without checking the digit sums.

## Your turn: 50

Your turn! For how many bases b, from two to fifty, is the digit sum of fifty equal to six?

Hint: fifty minus six is forty-four, which is four times eleven.

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## 50: the answer

Forty-four has divisors one, two, four, eleven, twenty-two and forty-four. So test bases two, three, five, twelve, twenty-three and forty-five.

Base two: one, one, zero, zero, one, zero. That's three. Base five: two, zero, zero. That's two. No.

Base three: one, two, one, two. That's six. Yes!

Base twelve: four, two. Base twenty-three: two, four. Base forty-five: one, five. All make six!

So the answer is four!

## Recap

A number and its base-b digit sum leave the same remainder when divided by b minus one.

That gives a short list. Then check each base on it.

Keep exploring, and see you soon!
