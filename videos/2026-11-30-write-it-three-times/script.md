# Write n Three Times: Divisible by n²? | AMC 10 Number Theory

## The question

Guess first! Thirteen three times, or forty-seven three times?

Hi, I'm Vantee.

Take a positive whole number n, less than one thousand. Write it three times in a row.

For example, forty-seven becomes four seven four seven four seven.

For how many such n is that big number divisible by n squared?

The choices: three, four, five, six, or seven.

So n can have one, two or three digits. Anything from one to nine hundred ninety-nine.

Our goal: count every n whose tripled number is a multiple of n squared.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: pull out n

Welcome back! Let's use place value. Look at four seven four seven four seven.

It's forty-seven times ten thousand, plus forty-seven times one hundred, plus forty-seven.

Pull out the forty-seven: forty-seven times ten thousand one hundred one.

Every two-digit n works the same way: the big number is n times ten thousand one hundred one.

One digit? It's n times one hundred eleven. Take five times one hundred eleven. That is five hundred fifty-five.

Three digits? Then the multiplier is one million, one thousand, one.

Now the key step. The big number is n times a multiplier. We need n times n.

One n is already there. So the multiplier must be divisible by n. That's all!

Back to our guess. Forty-seven into ten thousand one hundred one leaves a remainder. So forty-seven fails.

But ten thousand one hundred one is thirteen times seven hundred seventy-seven. So thirteen works!

Now factor each multiplier. One hundred eleven is three times thirty-seven.

Which one-digit values of n divide it? Just one and three. Thirty-seven is too long, with two digits.

Ten thousand one hundred one: its digits add to three, so divide by three. That gives three thousand three hundred sixty-seven.

That's seven times four hundred eighty-one, and four hundred eighty-one is thirteen times thirty-seven.

Now build two-digit divisors: thirteen, thirty-seven, three times seven is twenty-one, three times thirteen is thirty-nine.

And seven times thirteen is ninety-one. Three times thirty-seven is one hundred eleven, too big. That's five.

Last, one million, one thousand, one. Its digits add to three, so three divides it.

It's three times three hundred thirty-three thousand, six hundred sixty-seven. And that number is prime.

So its only divisors are one, three, and two huge numbers. None has three digits.

Total: two, plus five, plus zero. The answer is…

Seven!

## Solution 2: the nines trick

Here's a faster way to factor those multipliers: use nines.

Ninety-nine times ten thousand one hundred one is nine hundred ninety-nine thousand, nine hundred ninety-nine. Six nines!

And six nines is nine hundred ninety-nine times one thousand one.

Nine hundred ninety-nine is twenty-seven times thirty-seven.

Next, one thousand one splits into seven times eleven times thirteen.

Now divide by ninety-nine, which is nine times eleven. What's left: three, seven, thirteen, thirty-seven!

Same trick for one hundred eleven: nine hundred ninety-nine over nine. That's three times thirty-seven.

When would you pick this one? When you know nine hundred ninety-nine and one thousand one by heart.

## Common traps

Choice B, four, is what you'd get if the multiplier were always one hundred eleven: one, three, thirty-seven, one hundred eleven.

But forty-seven times one hundred eleven is just five thousand two hundred seventeen. The multiplier grows with the digits.

Choice A, three, counts only the primes that work: three, thirteen, thirty-seven.

But one, twenty-one, thirty-nine and ninety-one count too.

Choice C, five, is just the two-digit list. Don't forget the one-digit numbers, one and three.

Choice D, six, is what you'd get if you dropped n equals one. But one hundred eleven is a multiple of one squared.

## Your turn: write it twice

Your turn! Same question, but write n just twice. So forty-seven becomes four thousand seven hundred forty-seven.

For how many positive n below one thousand is that number divisible by n squared?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Write it twice: the answer

Now the multipliers are eleven, one hundred one, and one thousand one.

One digit: eleven is prime, so only n equals one.

Two digits: one hundred one is prime too. No two-digit divisor.

Three digits: one thousand one is seven times eleven times thirteen. Eleven times thirteen is one hundred forty-three!

Seven times eleven, and seven times thirteen, have only two digits. So the count is…

Two! One, and one hundred forty-three.

## Recap

Big idea: writing n over and over makes n times a multiplier, like ten thousand one hundred one.

So n squared divides it exactly when n divides the multiplier. Then factor, and keep the right lengths.

Keep exploring, and see you next time!
