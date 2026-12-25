# Add Up Every 4-Digit Palindrome? | AMC 8 Number Theory

## The question

Calculators down! Let's add up every four-digit palindrome there is.

Hi, I'm Vantee.

Here's today's AMC 8-style question.

A palindrome reads the same forward and backward, like three, five, five, three.

What is the sum of all four-digit palindromes?

Here are the five choices, all of them near half a million.

So the list starts with one thousand one, then one, one, one, one.

It goes all the way up to nine, nine, nine, nine. We want the total.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: add by place value

Welcome back! Every four-digit palindrome looks like a, b, b, a.

The a sits in the thousands and the ones. So it's worth one thousand one times a.

The b sits in the hundreds and the tens. So it's worth one hundred ten times b.

Check it: three, five, five, three is three thousand three, plus five hundred fifty.

Add the a parts first. Each first digit appears once for every b, zero to nine. That's ten times.

One plus two plus three, all the way up to nine, makes forty-five. Ten of those make four hundred fifty.

Times one thousand one, that's four hundred fifty thousand, four hundred fifty.

## Solution 1: the inner digits

Now the b parts. Each b appears once for every first digit, one to nine. That's nine times.

Zero up to nine makes forty-five again. Nine of those make four hundred five.

Times one hundred ten, that's forty-four thousand, five hundred fifty.

Put the two parts together, and the total is…

Four hundred ninety-five thousand! Choice C.

## Solution 2: pair them up

Here's a slicker way. Pair the smallest with the largest. They add to eleven thousand.

Move in one from each end: one, one, one, one and nine, eight, eight, nine. Eleven thousand again!

To find any partner, swap a for ten minus a, and swap b for nine minus b.

Then the a's add to ten, worth ten thousand ten. The b's add to nine, worth nine hundred ninety.

Together that's always eleven thousand. And b never equals nine minus b, so no palindrome is its own partner.

Nine first digits, times ten for b, is ninety palindromes. That's forty-five pairs.

Forty-five times eleven thousand is four hundred ninety-five thousand. Same answer!

Pick this way when every number has a partner, and all the pairs share one total.

## Common traps

Choice B, four hundred fifty thousand, four hundred fifty, adds the a parts and forgets the b parts.

Choice D is what you'd get if you took ninety times five thousand, five hundred fifty-five.

That says a and b both average five. But b starts at zero, so it averages four and a half.

Choice A is what you'd get if each of the forty-five pairs added to nine thousand, nine hundred ninety-nine.

Partners' first digits add to ten, not nine, because the first digit can't be zero.

Choice E is what you'd get if you took ninety-nine palindromes, with an average of five thousand five hundred.

But the first half runs from ten to ninety-nine. That's ninety, not ninety-nine.

## Your turn: only the even ones

Your turn! What is the sum of all the even four-digit palindromes?

Pause the video, and give it a try!

*(Pause and try it: 5 s countdown)*

## Even palindromes: the answer

The last digit is even, and it matches the first digit. So a is two, four, six or eight.

Each one goes with ten choices for b. That's forty palindromes.

Pair them as before. Ten minus an even digit is even, so every partner is on the list too.

Forty palindromes make twenty pairs, and each pair adds to eleven thousand. The sum is…

Two hundred twenty thousand in all!

## Recap

The big idea: don't add one number at a time. Count how often each digit lands in each place.

Or look for partners, so that every pair has the same total.

Next time a list looks too long to add, go partner hunting. Talk soon!
