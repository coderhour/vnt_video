# Digit Sum 13 for 2026: Which Bases? | AMC 10 Number Bases

## The question

In base four, the digits of 2026 add to thirteen.

Which other bases do that?

Hi, I'm Vantee.

Today's AMC 10-style puzzle: for how many bases b, at least two,

is the sum of the digits of two thousand twenty-six, written in base b, equal to thirteen?

Choice A: three. Choice B: four. Choice C: five. Choice D: six. Choice E: eight.

In base b, each place is worth b times the place to its right. Every digit is less than b.

A digit can be big. In base twenty, fifteen is one single digit. We draw it in a box.

Our goal: count every base where the digits of two thousand twenty-six add up to thirteen.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by digit count

Welcome back! Let's sort the bases by how many digits two thousand twenty-six gets.

Above base two thousand twenty-six, it's one single digit, and that sum is far too big.

Forty-five squared is two thousand twenty-five. So from base forty-six up, there are exactly two digits.

Call them a and c. Then two thousand twenty-six is a times b, plus c.

Now subtract the digit sum, a plus c, which should be thirteen.

The c cancels out. So two thousand thirteen is a times b, minus a. That's a times b minus one.

Two thousand thirteen is three times eleven times sixty-one.

Its divisors: one, three, eleven, thirty-three, sixty-one, one hundred eighty-three, six hundred seventy-one, two thousand thirteen.

The digit a is at most thirteen, since a plus c is thirteen. So a is one, three or eleven.

If a is one, b minus one is two thousand thirteen. Base two thousand fourteen, digits one and twelve.

If a is three, it's base six hundred seventy-two, with digits three and ten.

If a is eleven, it's base one hundred eighty-four, with digits eleven and two.

Every digit is less than its base. That's three bases so far!

Now the small bases, forty-five and below. Here the number has three digits or more.

Here's the trick. A bundle of b is a group of b minus one, plus one extra.

Bigger places work too. b squared minus one is b minus one, times b plus one.

So every place is worth a multiple of b minus one, plus one.

A digit three in a place means three copies, so three extra ones.

So two thousand twenty-six is a multiple of b minus one, plus the digit sum.

So again, b minus one must divide two thousand thirteen.

Below forty-six, b minus one is one, three, eleven or thirty-three. That's bases two, four, twelve and thirty-four.

Base two has eight ones and three zeros. The sum is eight. No.

Base four: one, three, three, two, two, two. That's thirteen. Yes!

Base twelve: one, two, zero, ten. That's thirteen too. Yes!

Base thirty-four has three digits: one, twenty-five, twenty. They add to forty-six. No.

Two small ones plus three big ones. The answer is five! That's choice C.

## Solution 2: the remainder rule

Here's a faster way. In base ten, you may know the trick called casting out nines.

Two thousand twenty-six has digit sum ten. Divide each by nine, and both leave one.

It works because ten, a hundred and a thousand are each a multiple of nine, plus one.

In base b, the same rule uses b minus one. So b minus one divides two thousand thirteen.

That gives all eight candidate bases in one list.

But the rule is needed, not enough. Base sixty-two gives thirty-two and forty-two. That's seventy-four!

Check all eight, and exactly five pass. Five again!

When would you pick this way? When the base is unknown, but the digit sum is given.

## Common traps

Choice B, four, is what you'd get if you missed base two thousand fourteen.

There, twelve is one single digit. One plus twelve is thirteen, so it counts!

Choice A, three, is what you'd get if you only checked the two-digit bases.

Choice E, eight, counts every base on the list without checking the digit sums.

Bases two, thirty-four and sixty-two pass the rule, but their sums are eight, forty-six and seventy-four.

Choice D, six, would let one of those three slip in.

## Your turn: 100

Your turn! For how many bases b is the digit sum of one hundred equal to nine?

Hint: one hundred minus nine is ninety-one, which is seven times thirteen.

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## 100: the answer

Ninety-one has divisors one, seven, thirteen and ninety-one. So test bases two, eight, fourteen and ninety-two.

Base two: one, one, zero, zero, one, zero, zero. The sum is three, not nine.

Base eight: one, four, four. That's nine. Yes!

Base fourteen: seven, two. Base ninety-two: one, eight. Both make nine. Yes!

So the answer is three!

## Recap

A number and its base-b digit sum leave the same remainder when divided by b minus one.

That gives a short list of bases. Then check each one, because the rule alone isn't enough.

Keep exploring, and see you soon!
