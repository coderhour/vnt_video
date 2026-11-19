# 12 × 21 = 252, a Palindrome. 13 × 31? | AMC 8 Number Theory

## The question

Twelve times twenty-one is two hundred fifty-two, a palindrome! Thirteen times thirty-one? Nope.

Here's the AMC 8-style question. A two-digit number n has no zero digit.

Reverse its digits to get m. For how many such n is n times m a palindrome?

Choice A is two, B is three, C is four, D is six, and E is eight.

Hi, I'm Vantee.

A palindrome reads the same forwards and backwards, like five hundred sixty-five.

We count the numbers themselves, not the products. So twelve and twenty-one would count separately.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by size

Welcome back! Let's sort the products by size.

The smallest is eleven times eleven, one hundred twenty-one. The biggest is ninety-nine times ninety-nine, nine thousand eight hundred one.

So every product has three digits or four.

We list each pair once, smaller digit first.

The smaller digit is one. Eleven times eleven is one hundred twenty-one. Twelve times twenty-one is two hundred fifty-two.

Thirteen through sixteen give four hundred three, five hundred seventy-four, seven hundred sixty-five, and nine hundred seventy-six.

Seventeen times seventy-one is one thousand two hundred seven. Too big, and bigger digits only make it bigger.

The smaller digit is two. Twenty-two times twenty-two is four hundred eighty-four. Twenty-three times thirty-two is seven hundred thirty-six.

Twenty-four times forty-two is one thousand eight. Too big. With both digits three or more, it's at least one thousand eighty-nine.

Now read each one backwards. Only one hundred twenty-one, two hundred fifty-two and four hundred eighty-four pass!

## Solution 1: four digits

Four-digit palindromes hide a secret. Write one as x, y, y, x. It's one thousand one times x, plus one hundred ten times y.

One thousand one is eleven times ninety-one. One hundred ten is eleven times ten. So it's a multiple of eleven!

Eleven is prime. So if it goes into n times m, it must go into n or into m.

Two-digit multiples of eleven are eleven, twenty-two, up to ninety-nine. Both digits match, so m equals n!

Eleven and twenty-two give three-digit products. So check thirty-three times thirty-three, up to ninety-nine times ninety-nine.

Their products run from one thousand eighty-nine to nine thousand eight hundred one. Read each one backwards: not one palindrome!

So the winners are eleven, twelve, twenty-one and twenty-two. The answer is four! Choice C.

## Solution 2: multiply in columns

Here's a faster way to FIND the winners. Multiply in columns, and hold off on carrying.

Call the digits of n a and b. Then m has digits b and a.

Ones column: b times a. Hundreds column: a times b. The same! The middle column gets a times a, plus b times b.

So the columns already read the same both ways. If nothing carries, the product is a palindrome!

Only digits one and two pass. The sums are two, five and eight.

Thirteen times thirty-one shows the danger. The columns are three, ten, three. The ten carries, and we get four hundred three. The ends no longer match.

When would you pick this one? Columns find the winners fast. The size check from Solution 1 proves nothing else sneaks in.

## Common traps

Choice A, two, counts only twelve and twenty-one, the numbers with different digits. Eleven and twenty-two count too!

Choice B, three, is what you'd get if you counted products. But two hundred fifty-two came from two numbers.

Choice D, six, is what you get if you say at most ten, instead of at most nine. Then thirteen and thirty-one sneak in.

Choice E, eight, is what you get if you only check the end digits. Then fifty-nine, ninety-five, seventy-eight and eighty-seven sneak in.

## Your turn: n times n

Your turn! Same kind of n, but multiply n by ITSELF. For how many n is n times n a palindrome?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

Columns first. Hundreds: a times a. Tens: two times a times b. Ones: b times b.

No carries? The ends must match, so a equals b. And two times a times a stays under ten: eleven and twenty-two.

Carries can surprise us, so sort by size. Four digits: n is thirty-three to ninety-nine again. All failed.

Three digits: n goes up to thirty-one, since thirty-two times thirty-two is one thousand twenty-four.

Check them all. Only one hundred twenty-one, four hundred eighty-four, and twenty-six times twenty-six, six hundred seventy-six!

So the answer is three! Twenty-six carries, and still makes a palindrome.

## Recap

The big idea: with no carries, n times its reverse is always a palindrome. With carries, check by size.

Grab a pencil and flip a few numbers yourself. Happy multiplying!
