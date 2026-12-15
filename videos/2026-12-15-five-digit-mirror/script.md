# 5 Random Digits: Make a Palindrome? | AMC 10-Style Level 5

## The question

Linus got two hundred eighty-seven over one thousand two hundred fifty. Nope!

Hi, I'm Vantee.

Today's AMC 10-style question: five digits, each picked at random from zero to nine, independently.

What's the probability you can rearrange them to read the same forwards and backwards?

Choice A: twenty-seven over two hundred fifty. Choice B: seventy-six over six hundred twenty-five.

Choice C: one over eight. Choice D: one over five. Choice E: two hundred eighty-seven over one thousand two hundred fifty.

A string that reads the same both ways is a palindrome, like three, seven, one, seven, three.

There are one hundred thousand equally likely strings. Order doesn't matter, only how many of each digit.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Count the patterns

Picture five slots. The first and last must match, and so must the second and fourth.

Only the middle slot has no partner.

So every digit shows up an even number of times, except one digit, which takes the middle.

Let's make a list: split five into counts with exactly one odd part.

Five. Four plus one. Three plus two. And two plus two plus one.

Three plus one plus one fails, because it has three odd counts.

All five the same: ten choices of digit, so ten strings.

Four plus one: ten for the big digit, nine for the single, five spots for it. Four hundred fifty.

Three plus two: ten for the triple, nine for the pair, ten ways to place the pair. Nine hundred.

Two plus two plus one: pick the two pair digits together, forty-five ways. Then eight for the single.

Arrange them: one hundred twenty orders, divided by two, and by two again. That's thirty.

Forty-five times eight times thirty is ten thousand eight hundred.

Add them all up: twelve thousand one hundred sixty good strings.

Out of one hundred thousand, that simplifies to…

Seventy-six over six hundred twenty-five! Choice B.

## Solution 2: Count different digits

Here's another way: sort the strings by how many different digits they use.

Just one digit: ten strings, and all of them work.

Two different digits: the counts are four and one, or three and two. Each has one odd count, so all work!

Pick the two digits, forty-five ways. Fill the slots: thirty-two, minus the two all-same strings. Thirty.

Forty-five times thirty is one thousand three hundred fifty.

Three different digits: three plus one plus one fails. Only two plus two plus one works: ten thousand eight hundred.

Four or five different digits means at least three odd counts. None work.

Ten, plus one thousand three hundred fifty, plus ten thousand eight hundred. Twelve thousand one hundred sixty again!

Pick this way when a whole group works at once, so you skip splitting it into cases.

## Common traps

Now Linus's slip: he picked the two pair digits in order, a first pair, then a second pair.

That's ninety ways, not forty-five, so the two plus two plus one strings count twice.

Twelve thousand one hundred sixty plus ten thousand eight hundred is twenty-two thousand nine hundred sixty. That's choice E.

Choice A, twenty-seven over two hundred fifty, counts only the two plus two plus one strings.

Choice C needs twelve thousand five hundred strings, and choice D needs twenty thousand. Neither fits.

## Your turn: a variant

Your turn! Now pick just four random digits, each from zero to nine.

What's the probability they can be rearranged to read the same both ways?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Four is even, so there's no middle slot. Every digit needs an even count.

Four of the same: ten strings. Two plus two: forty-five digit pairs, six orders each, two hundred seventy.

That's two hundred eighty out of ten thousand, which is…

Seven over two hundred fifty!

## Recap

Remember: digits can form a palindrome exactly when at most one digit has an odd count.

Next time you spot a license plate, try to scramble it into a palindrome. Happy counting!
