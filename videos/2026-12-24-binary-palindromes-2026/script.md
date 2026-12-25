# How Many Binary Palindromes to 2026?

## The question

Inside a computer, twenty-seven looks like this. It reads the same backwards!

How many numbers up to two thousand twenty-six do that?

Here's the full question. Take the positive integers up to two thousand twenty-six.

How many of them are palindromes when written in base two?

Hi, I'm Vantee.

Base two uses only ones and zeros. Each place is worth double the place to its right.

So twenty-seven is sixteen plus eight plus two plus one.

A palindrome reads the same both ways. The number twenty-seven does. The number twenty-six does not.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: length by length

Here's the key. In a palindrome, the back half is the front half in reverse.

Let's build one with five digits. The first digit can't be zero, so it must be one.

The second and third digits are free: each can be zero or one. Two times two is four ways.

The last two digits mirror the first two. There's no choice left!

Here are all four: seventeen, twenty-one, twenty-seven and thirty-one.

With six digits, the fourth digit copies the third. Still two free digits, so four ways again.

Now let's fill a table. With one digit, there's just the number one.

With two digits, there's just the number three.

Three digits have one free digit, and so do four digits. That's two ways each.

Every two lengths, we gain one more free digit. So the count doubles: four, eight, sixteen.

Add up the first ten lengths. That's sixty-two palindromes!

Do they all fit? Yes! The biggest ten-digit number in base two is only one thousand twenty-three.

The eleventh place is worth one thousand twenty-four. So our limit has eleven digits.

For eleven digits, the first is one, and the next five are free. That's thirty-two ways.

Sixty-two plus thirty-two is ninety-four. But wait! Do all thirty-two fit?

The biggest one is eleven ones in a row. That's two thousand forty-seven. Too big!

For the next biggest, we want to lose as little as possible. The middle one is worth thirty-two.

Any other one must change together with its mirror twin. That costs eighty or more.

So the next biggest is two thousand fifteen. It fits, and so does everything smaller.

Only one is too big. Ninety-four minus one is ninety-three. That's choice C!

## Solution 2: count the fronts

Here's a faster way. Let's pick a front, and hold it up to a mirror.

Take five as the front. Mirror it, but share the middle digit. We get twenty-one.

Or repeat that middle digit too. We get forty-five.

So every front makes two palindromes: one with an odd length, and one with an even length.

Fronts from one to thirty-one have at most five digits. So their palindromes have at most ten.

They all fit! Thirty-one fronts times two is sixty-two.

Now the six-digit fronts, thirty-two to sixty-three. Repeating the middle makes twelve digits. Too big!

Sharing the middle makes eleven digits. Let's compare those with our limit.

The first six digits of the limit are all ones. That's sixty-three.

Any smaller front gives a smaller number, so thirty-two to sixty-two all fit.

But the front sixty-three gives two thousand forty-seven. That's over the limit!

The fronts thirty-two through sixty-two are thirty-one more. Sixty-two plus thirty-one is ninety-three!

Pick this way when the limit is big. You only compare one front with the limit.

## Common traps

Choice A, sixty-two, stops at ten digits. The eleven-digit ones count too!

Choice D, ninety-four, forgets to throw out two thousand forty-seven.

Choice B, ninety-two, is what you'd get if you forgot the number one. One digit is a palindrome!

Choice E, one hundred twenty-four, is what you'd get if all sixty-two fronts made two.

But fronts from thirty-two up only make one that fits. The twelve-digit ones are too big.

## Your turn: a variant

Your turn! Let's change the limit to one hundred.

How many positive integers up to one hundred are palindromes in base two?

Comment your answer, then pause and work it out!

*(Pause and try it: 5 s countdown)*

One hundred has seven digits in base two. So fronts from one to seven make two each: fourteen.

Now the four-digit fronts, starting at eight. The front of one hundred is twelve.

Careful! Mirror twelve, and we get ninety-nine. It just fits!

Thirteen gives one hundred seven. Too big, and so are all the larger numbers.

So eight to twelve work. That's five of them. Fourteen plus five is nineteen!

## Recap

The front of a palindrome decides the back. So count the fronts, one length at a time.

Then check the biggest ones against the limit.

Keep that pencil moving!
