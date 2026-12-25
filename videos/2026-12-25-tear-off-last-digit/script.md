# Delete a Digit: Does It Still Divide? | AMC 10 Number Theory

## The question

Tear the last digit off your ticket number.

If what's left divides the whole number, you win!

The whole number N can be anything from ten to nine thousand nine hundred ninety-nine.

Delete its units digit, the last digit. So three hundred sixty-five becomes thirty-six.

For how many of these numbers is N divisible by the number that's left?

Choice A: nine hundred ninety. Choice B: one thousand eight. Choice C: one thousand twenty-two.

Choice D: one thousand thirty. Choice E: one thousand eighty.

Hi, I'm Vantee.

Does three hundred sixty-five win? Ten times thirty-six is three hundred sixty, with five left over. No!

Now use forty-eight. Tear off the eight, and four is left. Four times twelve is forty-eight. Winner!

We want to count all the winning tickets.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Big and small tickets

Let's split a ticket into its tens and its last digit.

Three hundred sixty-five is thirty-six tens, plus five. Let's call thirty-six the stub.

Ten stubs make three hundred sixty. So the stub always divides that part.

That means only the last digit matters. To win, the stub must divide the last digit!

And zero is fine. Zero is zero times anything, so nothing is left over.

Start with the big tickets, from one hundred up. Their stubs are ten or more.

But the last digit is nine or less. Can such a big stub ever divide it?

Only if that digit is zero. From one to nine, the digit is too small to hold even one stub.

So big winners end in zero, like three hundred sixty. Each stub gives exactly one winner.

The big stubs go from ten to nine hundred ninety-nine. That's nine hundred ninety-nine, minus the first nine.

So there are nine hundred ninety big winners.

Next, the small tickets, from ten to ninety-nine. Now the stub is a single digit, so let's make a list.

Stub one divides every digit, so all ten tickets win, from ten to nineteen.

Take stub two. It needs an even digit: zero, two, four, six or eight. That's five winners.

Stub three takes zero, three, six or nine: four winners. Stub four takes zero, four or eight: three winners.

From stub five to stub nine, only zero and the stub itself work. That's two winners each.

Ten plus five plus four plus three, plus five twos, makes thirty-two small winners.

Nine hundred ninety plus thirty-two is one thousand twenty-two. The answer is C!

## Solution 2: Sort by the last digit

Here's another way. This time, let's sort the tickets by their last digit.

If the last digit is zero, every ticket wins. The stub can be anything from one to nine hundred ninety-nine.

That's nine hundred ninety-nine winners in one go!

If the last digit isn't zero, the stub must be one of that digit's divisors.

Take the digit six. Its divisors are one, two, three and six.

So the winners ending in six are sixteen, twenty-six, thirty-six and sixty-six.

So let's count the divisors of each digit from one to nine.

One has one divisor. Two and three have two each. Four has three. Five has two.

Six has four. Seven has two. Eight has four. Nine has three. The total is twenty-three.

Nine hundred ninety-nine plus twenty-three is one thousand twenty-two again!

Pick solution one when size rules out most cases. Pick solution two when divisors are quick to list.

## Common traps

Choice A, nine hundred ninety, is what you'd get if you count the big tickets and skip the small ones.

Choice B, one thousand eight, is what you'd get if you add only small tickets like forty and forty-four.

There are eighteen of those. But twelve, twenty-four and forty-eight win too.

Choice D, one thousand thirty, would need forty small winners. Our full list has only thirty-two.

Choice E, one thousand eighty, is what you'd get if every two-digit ticket is a winner.

But twenty-three loses, because two doesn't divide three.

## Your turn: a variant

Your turn! Now the ticket numbers go from ten to two thousand twenty-six.

Delete the last digit again. How many tickets are divisible by what's left?

Pause and work it out, then comment what you got!

*(Pause and try it: 5 s countdown)*

Sort by the last digit. The biggest ticket ending in zero is two thousand twenty, with stub two hundred two.

So every stub from one to two hundred two gives one winner. That's two hundred two winners.

The other winners are all two-digit tickets, so all twenty-three of them are still here.

Two hundred two plus twenty-three makes two hundred twenty-five winners!

## Recap

Remember: a stub always divides its tens part. So it only has to divide the last digit.

And a stub of ten or more can only divide one digit: zero!

Happy solving!
