# Reverse a Multiple of 7: Still One?

## The question

One hundred sixty-eight is a multiple of seven.

Flip it to eight hundred sixty-one. It's STILL a multiple of seven!

Here's the AMC 10-style question. Take three-digit numbers whose units digit is not zero.

How many are multiples of seven, and still multiples of seven when the digits are reversed?

Is it twelve, fourteen, sixteen, eighteen, or twenty-four?

Hi, I'm Vantee.

So each number has to pass the test twice: once forwards, and once backwards.

One hundred twelve is seven times sixteen. But its flip, two hundred eleven, leaves one. So it fails.

And no zero at the end. Seven hundred would flip to zero, zero, seven, which is just seven.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: flip and subtract

Welcome back! Call the digits a, b, c. The number is one hundred a, plus ten b, plus c.

Its flip is one hundred c, plus ten b, plus a.

If both are multiples of seven, their difference is too. So let's subtract!

The middle part cancels. That leaves ninety-nine times the gap between the two end digits.

Ninety-eight is a multiple of seven, but ninety-nine is one more. So seven must divide the gap itself.

Two digits are at most nine apart. So the gap is zero or seven. Two cases!

Gap zero first. The ends match, so the number is its own flip. One test is enough!

Let's call it a mirror number: a, b, a. It equals one hundred one a, plus ten b.

Now peel off the sevens. One hundred one is ninety-eight plus three. Ten is seven plus three.

The ninety-eight and the seven are safe. What's left is three a plus three b.

That's three times their sum. Three has no factor of seven, so a plus b must be a multiple of seven.

The first digit isn't zero, and two digits add to eighteen at most. So the sum is seven or fourteen.

Sum seven: the first digit runs from one to seven, and b fills in the rest. That's seven numbers.

Sum fourteen: b is at most nine, so the first digit runs from five to nine. That's five more.

That makes twelve numbers that match their flip! But we're not done. The gap can also be seven.

Take one hundred sixty-one. Add seven, and we get one hundred sixty-eight. Still a multiple of seven!

Now its ends are seven apart. So the difference with its flip is fine, and the flip works too.

Every gap-seven number is a mirror number with its last digit moved by seven. Which digits can move?

One can go up to eight, and two up to nine. Eight can drop to one, and nine to two.

Seven would drop to zero, and that's not allowed. Three, four, five and six have no room to move.

So four mirror numbers get one twin each. Twelve plus four is…

Sixteen, choice C!

## Solution 2: use remainders

Here's another way. Divide by seven: one hundred leaves two, and ten leaves three.

So two a plus three b plus c leaves the same remainder as our whole number.

Test one hundred sixty-eight. Two plus eighteen plus eight is twenty-eight. It passes!

For the flip, a and c trade places. Subtract the two sums, and only a minus c is left.

So c equals a, or it's seven away. Either way, c leaves the same remainder as a.

Swap a in for c. We get three a plus three b, so a plus b is seven or fourteen.

Now let's go row by row. First digit one: b is six, and c is one or eight. Two numbers.

First digit two: b is five, and c is two or nine. Two again. Three and four give just one each.

Five, six and seven have two choices for b. Eight and nine have two choices for c. Two each.

Add up all nine rows. Sixteen again!

When would you pick this one? When you want a quick test for one number, with no long division.

## Common traps

Choice A, twelve, counts only the mirror numbers. It misses the four twins.

Choice B, fourteen, is what you'd get if you moved the last digit up by seven, but never down.

Choice D, eighteen, also counts seven hundred and seven hundred seventy. Both end in zero!

Choice E, twenty-four, is what you'd get if all twelve mirror numbers had a twin. Only four do.

## Your turn: a variant

Your turn! Let's trade seven for thirteen. The units digit still can't be zero.

How many three-digit numbers are multiples of thirteen both forwards AND backwards?

Pause here and work it out!

*(Pause and try it: 5 s countdown)*

Subtract: ninety-nine times the gap. The prime thirteen isn't in ninety-nine, so it divides the gap.

But two digits are at most nine apart. So the gap is zero, and only mirror numbers can work.

One hundred one is ninety-one plus ten. Ninety-one is seven thirteens, so ten a plus ten b is left.

Thirteen doesn't divide ten, so it divides a plus b. The only sum that fits is thirteen.

The first digit runs from four to nine. That's six numbers!

## Recap

When a number and its flip share a divisor, subtract them. The difference has that divisor too.

With three digits, you always get ninety-nine times the gap. That ties the two end digits together.

Happy solving!
