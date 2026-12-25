# 1, 2 and 3 Work. How Many Others? | AMC 10 LCM Problem

## The question

Put in one, two or three for n, and this equation is true every time.

But put in four, and it breaks!

For how many whole numbers n, from one to one hundred, is this equation true?

Two times the LCM of n and eighteen equals three times the LCM of n and twelve.

Choice A: sixty-four. Choice B: sixty-six. Choice C: seventy-two. Choice D: seventy-five. Choice E: eighty-nine.

Hi, I'm Vantee.

The LCM is the least common multiple: the smallest number that both numbers divide into evenly.

We want to count every n that makes the two sides equal.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Balance the primes

Let's start by testing. When n is one, the two LCMs are eighteen and twelve.

Two times eighteen is thirty-six. Three times twelve is thirty-six, too. It works!

When n is four, the LCMs are thirty-six and twelve.

Two times thirty-six is seventy-two. Three times twelve is still thirty-six. Broken!

What did the four do? Let's look at prime factors.

Eighteen is two times three times three. Twelve is two times two times three.

For each prime, the LCM copies whichever number has more of it.

And two numbers are equal exactly when every prime appears equally often in both.

Let's count factors of two. First, say n is odd.

The left LCM has one, and the two in front adds another. That makes two.

The right LCM has two already, and the three in front adds none. Balanced!

If n has just one factor of two, neither LCM changes its count. Still balanced.

Now say n has two or more. Both LCMs copy n. Then the left side has one extra!

Two or more factors of two means a multiple of four. So n can't be a multiple of four.

Now count factors of three. If n has none, or just one, the left LCM has two.

The right LCM has one, and the three in front adds another. Balanced!

But if n has two or more, both LCMs copy n. Now the right side has one extra.

So n can't be a multiple of nine, either.

Any other prime, like five or seven, comes only from n. Both sides copy it equally.

So let's cross out numbers. One hundred divided by four is twenty-five multiples of four.

Nine times eleven is ninety-nine, so there are eleven multiples of nine.

But thirty-six and seventy-two are on both lists. We subtracted them twice, so add two back.

One hundred minus twenty-five, minus eleven, plus two is…

Sixty-six! The answer is choice B.

## Solution 2: Swap LCM for GCF

Here's a slick second way. To get an LCM, multiply the two numbers, then divide by their GCF.

Why divide? Multiplying counts the shared factors twice, and the GCF removes the extra copy.

On the left, two times eighteen times n gives thirty-six n on top.

On the right, three times twelve times n gives thirty-six n, too!

The tops match, so the bottoms must match. The two GCFs have to be equal.

Let's list the divisors of eighteen and twelve. They share one, two, three and six.

If n is a multiple of four, its GCF with twelve is four or twelve. Eighteen can't match that.

If n is a multiple of nine, its GCF with eighteen is nine or eighteen. Twelve can't match that.

For any other n, both GCFs are the biggest shared divisor that goes into n. So they're equal!

That's the same rule, so it's sixty-six again. Use this way when the tops match.

## Common traps

Choice A, sixty-four, forgets to add back thirty-six and seventy-two.

Choice D, seventy-five, crosses out only the multiples of four.

Choice E, eighty-nine, crosses out only the multiples of nine. Both primes have to balance!

Choice C, seventy-two, is what you'd get from three blocks of thirty-six, with twenty-four good numbers each.

But three blocks reach one hundred eight. That counts six good numbers past one hundred.

## Your turn: new numbers

Your turn! Two times the LCM of n and twelve equals three times the LCM of n and eight.

How many n from one to one hundred work this time?

Pause the video, and find out which numbers break it!

*(Pause and try it: 5 s countdown)*

Two times twelve is twenty-four. Three times eight is twenty-four. So the GCFs must match again.

Twelve and eight share the divisors one, two and four.

The extra divisors of twelve are all multiples of three. The only extra divisor of eight is eight.

So cross out thirty-three multiples of three, and twelve multiples of eight.

Four numbers are on both lists, so add four back. That leaves fifty-nine. Great work!

## Recap

To compare two LCMs, check one prime at a time.

And when you cross out two lists, add back the numbers on both.

See you at the next one!
