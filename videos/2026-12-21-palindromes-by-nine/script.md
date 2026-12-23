# Five-Digit Palindromes Divisible by 9 | AMC 8-Style Level 5

## The question

Pearl's odometer reads two, five, four, five, two. Nine divides it exactly.

Hi, I'm Vantee.

Here's today's AMC 8-style question.

How many five-digit numbers read the same forwards and backwards, and are divisible by nine?

Choice A is ninety, B is ninety-nine, C is one hundred, D is one hundred ten, and E is nine hundred.

Numbers like that are palindromes. Each one looks like x, y, z, y, x.

A palindrome can't start with zero, or it would shrink to four digits.

The test for nine: add the digits. Pearl's add to eighteen, a multiple of nine.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: top up the middle

Welcome back! Add the digits of x, y, z, y, x. That's two x, plus two y, plus z.

The four outer digits give two x plus two y. Let's call that the outer sum.

Then the middle digit tops the outer sum up to a multiple of nine.

Try one and two outside. The outer sum is six, so the middle is three: one, two, three, two, one.

Try three and seven. The outer sum is twenty. Top up to twenty-seven with a seven.

The top-up is always somewhere from zero to eight. So usually, exactly one middle digit works.

Now try four and five. The outer sum is eighteen, already a multiple of nine!

So the middle digit can be zero, for eighteen. Or it can be nine, for twenty-seven.

Two middle digits! Four, five, zero, five, four and four, five, nine, five, four both work.

## Solution 1: count the bonus pairs

Let's count. The first digit has nine choices, and the second has ten. That's ninety pairs.

Each pair gets one middle digit, plus a bonus one when its outer sum is a multiple of nine.

The outer sum is even, from two up to thirty-six. The multiples of nine there: eighteen and thirty-six.

Eighteen means the pair adds to nine: one eight, two seven, up to nine zero. Nine pairs.

Thirty-six means they add to eighteen. Only nine nine does that. One more pair.

So ten pairs earn a bonus. Ninety numbers, plus ten bonus numbers, makes…

One hundred! Choice C.

## Solution 2: choose the inside first

Here's a sneakier way. Choose the inside digits first: y, then the middle digit z.

That's ten choices for y, times ten for z. One hundred inside pairs.

Now the outer digit x is doubled, giving two, four, six, eight, ten, twelve, fourteen, sixteen, or eighteen.

Divide each by nine. Leftovers: two, four, six, eight, one, three, five, seven, zero. Each exactly once!

So whatever leftover the inside leaves, exactly one outer digit makes it up. No exceptions.

Pick this way when one digit hits every leftover exactly once. Then just multiply.

## Common traps

Choice A, ninety, is the tempting one. It gives every pair just one middle digit.

That misses pairs like four and five, where zero and nine both fit in the middle.

Choice B, ninety-nine, is what you'd get if you found the nine pairs adding to nine, but not nine nine.

Choice D, one hundred ten, is what you'd get if each bonus pair got two extra numbers. Ninety plus twenty.

Choice E, nine hundred, is what you'd get if you counted every five-digit palindrome, with no nine test.

Here's the habit: when a digit tops up a total, check whether a second digit fits too.

## Your turn: palindromes starting with 5

Your turn! How many five-digit palindromes start with five and are divisible by nine?

Pause the video, and give it a try!

*(Pause and try it: 5 s countdown)*

The outer sum is ten plus two y. The middle digit tops it up.

That's one middle digit for each of the ten choices of y.

Bonus check: ten plus two y is even, from ten to twenty-eight. Only eighteen works, so y is four.

Then the middle can be zero or nine: five, four, zero, four, five and five, four, nine, four, five.

Ten numbers, plus one bonus. The count is…

Eleven!

## Recap

The big idea: fix the other digits, then let one digit top up the total to a multiple of nine.

Then check whether that digit has one choice, or two.

Spot a palindrome on a receipt this week? Add up its digits. Talk soon!
