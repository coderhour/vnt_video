# Digit Sum Twenty-Five to Seventeen | AMC 8-Style Level 5

## The question

Add just one, and a digit sum falls from twenty-five to seventeen!

Hi, I'm Vantee.

Let S of n be the sum of the digits of n.

How many four-digit numbers n have S of n equal to twenty-five, and S of n plus one equal to seventeen?

Is it fifty-two, fifty-nine, sixty-two, sixty-six, or sixty-nine?

So n has four digits that add up to twenty-five. Add one, and the new digits add up to seventeen.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: watch the carry

Welcome back! Let's try a few numbers and watch what happens.

Twenty-three plus one is twenty-four. The digit sum goes from five to six. Up by one.

That's the usual story. Now try twenty-nine plus one. That makes thirty.

The digit sum goes from eleven to three. Down by eight!

Why? The nine turns into a zero. That's nine lost.

But the carry adds one to the tens digit. Lose nine, gain one: down by eight.

What about ninety-nine plus one? That's one hundred.

The digit sum goes from eighteen to one. Down by seventeen!

Two nines roll over. Lose nine twice, gain one. Eighteen minus one is seventeen.

Twenty-five down to seventeen is a drop of eight. So n ends in one nine, but not in two nines.

Take away that last nine. Twenty-five minus nine is sixteen, so the first three digits add up to sixteen.

The first digit can't be zero. And the third digit can't be nine, or we'd end in two nines.

Let's go by the first digit. If it's one, the next two digits add up to fifteen.

Nine and six, eight and seven, or seven and eight. Six and nine is out. That's three numbers.

If it's two, the next two add up to fourteen. The third digit can be five to eight: four numbers.

Each step up lets in one more pair. So first digits one to seven give three, four, five, up to nine.

If it's eight, the third digit can be zero to eight: nine numbers. If it's nine, zero to seven: eight.

Three, four, five, up to nine add up to forty-two. Now add the nine and the eight.

Fifty-nine numbers! That's choice B.

## Solution 2: count, then remove

Here's another way: count too many, then take some away.

First, let the third digit be anything, even a nine. The first three digits still add up to sixteen.

First digits one to seven now give four, five, six, up to ten. That's forty-nine.

First digits eight and nine still give nine and eight. The total is sixty-six.

But some of those end in two nines. They drop by seventeen or more, not eight.

There, the first two digits add up to sixteen minus nine: seven. The first can be one to seven: seven numbers.

Sixty-six minus seven is fifty-nine. Same answer!

When would you pick this one? When the numbers you don't want are easy to count.

## Common traps

Choice D, sixty-six, comes from forgetting to rule out a second nine right before the last one.

Try one thousand six hundred ninety-nine. Add one, and its digit sum falls from twenty-five to eight.

Choice E, sixty-nine, is what you'd get if you kept those, and let the first digit be zero too.

Eight and eight, seven and nine, nine and seven. But with a zero in front, none of them is a four-digit number!

Choice C, sixty-two, is what you'd get if you removed the seven with two nines, but left those three in.

Choice A, fifty-two, is what you'd get if you removed those seven numbers twice.

## Your turn: a variant

Your turn! How many three-digit numbers have digit sum nineteen, but digit sum eleven after you add one?

Pause the video and give it a try!

*(Pause and try it: 5 s countdown)*

## Variant: the answer

Nineteen down to eleven is a drop of eight. So n ends in one nine, but not in two nines.

Nineteen minus nine is ten, so the first two digits add up to ten.

The first digit can be anything from one to nine. That's nine numbers so far.

But one and nine makes one hundred ninety-nine. It ends in two nines, so take it out.

Eight numbers are left!

## Recap

When you add one, every nine at the end of a number rolls over to zero.

Each of those nines loses nine, and the carry adds just one back. So count the nines at the end!

Next time you add one, watch out for the nines!
