# Smallest Digit 2, Largest Digit 7 | AMC 8-Style Level 5

## The question

Smallest digit two, largest seven. More codes than days in a year?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: a code has four digits from zero to nine, like zero five two seven.

How many codes have smallest digit exactly two, and largest digit exactly seven?

Is it forty-six, two hundred fifty-six, three hundred two, six hundred seventy-one, or one thousand forty?

So every digit sits between two and seven, and the code needs a two AND a seven somewhere.

Zero, one, eight and nine are banned. Three, four, five and six are free to use.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by the middle digits

Welcome back! Call three, four, five and six the middle digits, and sort codes by how many they have.

First case: two middle digits. Then there's room for exactly one two and one seven.

The two can go in four spots, and the seven in one of the other three. Four times three is twelve.

The two leftover spots each take a middle digit: four times four is sixteen.

Twelve times sixteen: one hundred ninety-two codes.

Second case: one middle digit. Pick its spot, four ways, and its value, four ways. That's sixteen.

The other three spots hold only twos and sevens. Two times two times two is eight.

But two, two, two has no seven, and seven, seven, seven has no two. Eight minus two leaves six.

Sixteen times six is ninety-six. This case has ninety-six codes.

Third case: no middle digits. Every spot is a two or a seven: two to the fourth, sixteen strings.

Throw out all twos and all sevens. Sixteen minus two is fourteen codes.

Add the cases: one hundred ninety-two, plus ninety-six, plus fourteen. That makes…

Three hundred two!

That's fewer than the three hundred sixty-five days in a year. Did your guess match?

## Solution 2: peel off one end at a time

Here's a faster way: deal with the two first, then the seven.

Codes using only two through seven: six choices per spot. Six to the fourth is one thousand two hundred ninety-six.

Throw out the codes with no two: digits three to seven, five to the fourth, six hundred twenty-five.

That leaves six hundred seventy-one codes with a two. But some of them still have no seven!

Those use digits two to six and contain a two: five to the fourth minus four to the fourth, three hundred sixty-nine.

Six hundred seventy-one minus three hundred sixty-nine: three hundred two again!

When would you pick this one? When the cases pile up, but range counts come fast.

## Common traps

Forty-six is what you'd get if you took six hundred twenty-five away twice from one thousand two hundred ninety-six.

But the two hundred fifty-six codes with no two AND no seven got thrown out twice. Add them back once: three hundred two.

Two hundred fifty-six counts only codes made of the middle digits, three to six.

Those codes have no two and no seven at all, so not one of them works.

Six hundred seventy-one comes from removing only the codes with no two.

It still counts codes with no seven, like two, two, three, three.

One thousand forty comes from removing only the codes that use neither two nor seven.

But two, two, two, two slips through, and it has no seven.

## Your turn: three-digit codes

Your turn! Now the code has three digits, each from zero to nine.

How many codes have smallest digit exactly one, and largest digit exactly five?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Three-digit codes: the answer

The middle digits are now two, three and four. With three spots, a code fits at most one.

One middle digit: three spots for the one, two for the five, three values for the middle. Eighteen.

No middle digits: ones and fives only. Two to the third is eight, minus two, six codes.

Eighteen plus six makes…

Twenty-four!

## Recap

The big idea: exact smallest and largest digits mean stay in the range, and touch both ends.

Count the codes in the range, then remove the ones missing an end, never removing any twice.

Make up a code for your own lock, and check its smallest and largest digits. Happy cracking!
