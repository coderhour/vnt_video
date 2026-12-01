# Base 6 Digits Add to 10: How Many? | AMC 10-Style Level 5

## The question

Base-six digits adding to ten. More even numbers, or more odd ones?

Guess now!

How many positive integers less than six to the fourth, one thousand two hundred ninety-six,

have base-six digits that add up to ten, and are divisible by ten?

Is it twenty-one, thirty-six, seventy-three, one hundred four, or one hundred forty-six?

Hi, I'm Vantee.

Less than six to the fourth means at most four digits in base six.

Each digit is zero to five, and the four digits must add up to ten.

The ten we divide by is our ordinary number ten.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: five for free, then count

Welcome back! Divisible by ten means two things: divisible by five, and even.

Five first. Six is five plus one. Thirty-six is thirty-five plus one.

And two hundred sixteen is two hundred fifteen plus one. Each place is a multiple of five, plus one.

That means a number and its digit sum leave the same remainder after dividing by five.

Our digit sum is ten, a multiple of five. So every such number is divisible by five. For free!

Check one: two, three, four, one in base six is five hundred sixty-five. Five divides it.

Now even. Every place except the last one is a multiple of six, and six is even.

So the number is even exactly when its last digit is even: zero, two, or four.

The number five hundred sixty-five is odd, because its last digit is one. It doesn't count.

Let's make a list by the last digit. Call the first three digits a, b, and c.

Last digit zero: a plus b plus c must be ten. Last digit two: eight. Last digit four: six.

To count three digits, fix the first one, then count pairs for the other two.

How many pairs of digits make each sum? Sum zero: just one way, zero plus zero.

Each step up adds one more way, up to six ways for sum five.

Past five it shrinks again, since no digit can go over five. Sum ten has only five plus five.

Sum ten: a runs from zero to five, so the pairs need sums ten down to five.

That's one plus two plus three plus four plus five plus six: twenty-one.

Sum eight: pairs need sums eight down to three. Three, four, five, six, five, four: twenty-seven.

For sum six, the pairs need sums from six down to one. Five, six, five, four, three, two: twenty-five.

Twenty-one plus twenty-seven plus twenty-five is seventy-three.

The answer is seventy-three, choice C!

## Solution 2: the mirror trick

Back to your guess: more evens or more odds? Let's hold up a mirror.

Swap every digit d for five minus d. Two, three, four, one becomes three, two, one, four.

The four new digits add up to twenty minus ten. That's ten again!

And the last digit flips: five minus an even digit is odd, and five minus an odd digit is even.

So every even number gets exactly one odd partner. Evens and odds tie!

So the answer is half of ALL the numbers whose digits add up to ten.

To count them all, share ten stars among four digits, using three bars.

Thirteen spots, choose three for the bars: two hundred eighty-six ways.

But no digit can be six or more. Give one digit six stars first, then share the other four.

That's seven choose three, thirty-five ways, for each of four digits: one hundred forty to remove.

Only one digit can go that high, since six plus six is twelve, more than ten.

Two hundred eighty-six minus one hundred forty is one hundred forty-six. Half is seventy-three!

When would you pick this one? When a flip swaps the two kinds you are counting.

## Common traps

Choice A, twenty-one, counts only the numbers that end in zero.

Reading ten as base-six ten, which means six, gives that too. But endings two and four are even as well.

Choice B, thirty-six, is too small. It's the count of multiples of twenty, not ten.

Choice D, one hundred four, is over half of one hundred forty-six. The mirror rules that out.

Choice E, one hundred forty-six, forgets the even rule. It counts every digit sum of ten.

## Your turn: a variant

Your turn! How many positive integers less than four to the fourth, two hundred fifty-six,

have base-four digits that add up to six, and are divisible by six?

Pause the video and give this one a try!

*(Pause and try it: 5 s countdown)*

Four is three plus one, so a digit sum of six makes every one a multiple of three.

Four is even, so we just need an even last digit: zero or two.

Last digit zero: the other three add to six. Fix the first: one plus two plus three plus four, ten.

Last digit two: they add to four. That's three plus four plus three plus two, twelve.

Ten plus twelve is twenty-two! The mirror agrees: forty-four numbers in all, and half is twenty-two.

## Recap

Remember: in base six, a number and its digit sum share their remainder after dividing by five.

In any base, that works for one less than the base. Then sort by the last digit, and count.

Now go try the variant again without me!
