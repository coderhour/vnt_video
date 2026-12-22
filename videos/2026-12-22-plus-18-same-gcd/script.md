# Add 18, Keep the GCD? | AMC 10 Number Theory

## The question

The G C D of seven and six hundred is one.

Add eighteen, and the G C D jumps to twenty-five!

Hi, I'm Vantee.

Today's AMC 10-style question: for how many positive integers n, up to six hundred,

is the G C D of n and six hundred equal to the G C D of n plus eighteen and six hundred?

Choice A: one hundred twenty. Choice B: one hundred eighty. Choice C: two hundred twenty-five.

Choice D: two hundred forty. Choice E: two hundred seventy-six.

The G C D is the biggest number that divides both. Try n equals one: both G C Ds are one. It works!

Try n equals two: the G C Ds are two and twenty. That fails.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: prime by prime

Welcome back! Six hundred is eight, times three, times twenty-five.

Eight holds all its twos, three holds its three, and twenty-five holds its fives.

So a G C D with six hundred splits into three parts: the twos, the threes and the fives.

Like sixty: it shares four with eight, three with three, five with twenty-five. Four times three times five is sixty!

So the two G C Ds match exactly when all three parts match. Let's check one prime at a time.

Start with the threes. Eighteen is a multiple of three.

So n and n plus eighteen are both multiples of three, or neither is. The threes always match!

Now the twos. If n is odd, n plus eighteen is odd too. No twos at all, so they match.

If n is even, compare what n and n plus eighteen share with eight.

If n is two, the parts are two and four. If n is four, they're four and two.

If n is six, they're two and eight. If n is eight, they're eight and two.

Other even numbers act like one of these four, since the pattern repeats every eight. So n must be odd.

Last, the fives. Eighteen is NOT a multiple of five, so n and n plus eighteen can't both be.

If just one of them is, its fives part is at least five, while the other number's fives part is one. No match.

So neither may be a multiple of five. First, n can't end in zero or five.

Second, n plus eighteen can't end in zero or five, so n can't end in two or seven.

Put it together. If n is odd, it ends in one, three, five, seven or nine.

Cross out five and seven. That leaves one, three and nine: three in every block of ten numbers.

Six hundred numbers make sixty blocks of ten. Sixty times three is one hundred eighty.

The answer is one hundred eighty, choice B!

## Solution 2: the gap trick

Now a slicker way to find the same rule. Suppose both G C Ds equal some number g.

Then g divides n and n plus eighteen, so it divides the gap between them: eighteen.

It divides six hundred too. The biggest number dividing eighteen and six hundred is six.

So g is one, two, three or six. That means no four and no five inside either G C D.

And that's enough: then each G C D is the G C D with six, and eighteen is a multiple of six.

So neither n nor n plus eighteen may be a multiple of four or of five.

An even n that dodges four, like six, hits a multiple of four after adding eighteen: twenty-four. So n is odd.

Now count with fractions. Half of the six hundred numbers are odd: three hundred.

Five odd numbers in a row, like one, three, five, seven, nine, hit every remainder when divided by five.

Two of the five fail: n is a multiple of five, or n plus eighteen is. So we keep three out of five.

Three hundred times three over five is one hundred eighty. Same answer!

When would you pick this one? When the gap is small, it shrinks the possible G C Ds fast.

## Common traps

First, a quick test. Whether n works depends only on its last digit.

So the answer is sixty times a whole number: not two hundred twenty-five, and not two hundred seventy-six.

Choice A, one hundred twenty, is what you'd get if you also threw out the multiples of three.

But three works: three and twenty-one both share exactly three with six hundred.

Choice C, two hundred twenty-five, is what you'd get if multiples of eight were allowed too.

But eight shares eight with six hundred, while twenty-six shares only two.

Choice D, two hundred forty, is what you'd get by checking n for fives, but forgetting n plus eighteen.

Then seven sneaks in. But seven plus eighteen is twenty-five, just like our opening!

## Your turn: a variant

Your turn! For how many positive integers n, up to two hundred,

is the G C D of n and two hundred equal to the G C D of n plus six and two hundred?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Two hundred is eight times twenty-five, and the gap is six.

Even n fails again. If n is two, n plus six is eight, and the parts for twos are two and eight. If n is four, n plus six is ten: four and two.

For the fives, n can't end in five, and n plus six can't end in five, so n can't end in nine.

That leaves one, three and seven. Twenty blocks of ten, times three, is sixty!

## Recap

Split the G C D prime by prime, and check each part on its own.

And remember the gap trick: a shared divisor must divide the difference.

Happy solving!
