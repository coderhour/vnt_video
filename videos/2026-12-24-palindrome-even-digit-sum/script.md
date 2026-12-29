# 7-Digit Palindromes: Is the Sum Even? | AMC 8 Counting

## The question

Read this number backwards. It comes out the same!

Hi, I'm Vantee.

Here's today's AMC 8-style question.

A palindrome reads the same forwards and backwards, like three, four, zero, five, zero, four, three.

How many seven-digit palindromes have an even digit sum?

Choice A is four hundred fifty, B is nine hundred, C is two thousand two hundred fifty, D is four thousand five hundred, and E is nine thousand.

The digit sum is what you get when you add all seven digits.

Here, three plus four plus zero plus five plus zero plus four plus three is nineteen.

Nineteen is odd, so this palindrome doesn't count.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: look at the pairs

Welcome back! A seven-digit palindrome looks like a, b, c, d, c, b, a.

So we choose only four digits: a, b, c and d. The last three copy the first three.

Now add the digits. That's two a's, two b's, two c's, and one single d.

Two of the same digit make an even number. So all the pairs together add to something even.

Then add the middle digit. An even d keeps the total even, and an odd d makes it odd.

So the digit sum is even exactly when d is even.

## Solution 1: count the choices

The first digit, a, can't be zero, or the number would be shorter. So a has nine choices.

Digits b and c can be anything from zero to nine. That's ten choices each.

And d must be zero, two, four, six or eight. That's five choices.

Any choices go together, so we multiply. Nine times ten times ten is nine hundred.

Now times five, for the middle digit. The count is…

Four thousand five hundred palindromes! Choice D.

## Solution 2: find a partner

Here's another way. First count every seven-digit palindrome, whatever its digit sum.

That's nine times ten times ten times ten, or nine thousand.

Now give each one a partner: keep the outside digits, and change only the middle one.

Swap zero with one, two with three, four with five, six with seven, and eight with nine.

The digit sum moves by one, so one partner has an even sum, and the other has an odd sum.

So exactly half have an even sum. Half of nine thousand is four thousand five hundred. Same answer!

Pick this way when a small change always flips even to odd.

## Common traps

Choice E, nine thousand, counts every seven-digit palindrome, and never checks the digit sum.

Choice B, nine hundred, leaves out the middle digit. It's just nine times ten times ten.

Choice C, two thousand two hundred fifty, is what you'd get if you made c even as well.

But c shows up twice, and two c's are always even together. So c is free.

Choice A, four hundred fifty, is what you'd get if you forgot about c: nine times ten times five.

That counts five-digit palindromes with an even sum. Ours have seven digits.

## Your turn: nine digits

Your turn! How many nine-digit palindromes have an odd digit sum?

Pause the video, and give it a try!

*(Pause and try it: 5 s countdown)*

## Nine digits: the answer

Nine digits make four matching pairs, plus one middle digit.

The pairs add to something even, so this time the middle digit must be odd.

That's one, three, five, seven or nine. Five choices.

The first digit has nine choices, and the next three have ten each. That's nine thousand.

Now nine thousand times five is…

Forty-five thousand palindromes!

## Recap

The big idea: in a palindrome, matching digits pair up, and each pair adds to an even number.

So when there's a middle digit, it alone decides if the digit sum is even or odd.

Keep an eye out for palindromes on the clock today. Bye for now!
