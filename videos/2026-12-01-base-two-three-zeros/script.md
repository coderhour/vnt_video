# Same Zeros in Base 2 and Base 3? | AMC 10-Style Level 5

## The question

From one to two thousand twenty-four, do more than half the numbers end in the same number of zeros in base two and base three? Guess now!

Hi, I'm Vantee.

Today's AMC 10-style puzzle: for how many whole numbers n, from one to two thousand twenty-four,

does n end in the same number of zeros in base two as in base three?

Choice A: six hundred seventy-five. Choice B: seven hundred eighty-eight.

Choice C: eight hundred seven. Choice D: eight hundred ten. Choice E: eight hundred eleven.

So we write each number in two bases and compare the zeros at the END.

Five has no factor of two or three. It ends in no zeros in either base. That's a tie too!

Our goal: count every matching number from one to two thousand twenty-four.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: blocks of six

Welcome back! In base ten, each zero at the end is one factor of ten.

Three hundred is three times ten times ten: two tens, two zeros.

Base two works the same way. Each zero at the end is one factor of two.

Twelve is two times two times three. Two factors of two, so two zeros in base two.

In base three, each zero at the end is one factor of three. Twelve has one three, so one zero.

So a tie means n has exactly as many twos as threes.

Take thirty-six: two twos and two threes. Pair each two with a three. Every pair makes a six.

With k pairs, n is six to the k, times a leftover m with no factor of two or three.

Let's sort the ties by k. First, k equals zero: no twos and no threes at all.

In every block of six numbers, only two qualify, like one and five.

Two thousand twenty-four is three hundred thirty-seven full blocks of six, plus two extra numbers.

Three hundred thirty-seven blocks times two is six hundred seventy-four.

The extras are two thousand twenty-three and two thousand twenty-four. Only two thousand twenty-three qualifies.

So k equals zero gives six hundred seventy-five numbers.

Next, k equals one. Then n is six times m, and m can go up to three hundred thirty-seven.

That's fifty-six blocks of six, plus three hundred thirty-seven itself. One hundred twelve plus one is one hundred thirteen.

For k equals two, n is thirty-six times m, so m goes up to fifty-six.

Nine blocks give eighteen, and fifty-five makes nineteen.

For k equals three, n is two hundred sixteen times m. Then m is one, five or seven: three numbers.

For k equals four, one thousand two hundred ninety-six times one. Just one number.

Six to the fifth is seven thousand seven hundred seventy-six. Too big, so we stop.

Add the layers: six hundred seventy-five, plus one hundred thirteen, plus nineteen, plus three, plus one.

That's eight hundred eleven! Choice E.

Half of two thousand twenty-four is one thousand twelve. So fewer than half tie. Did you guess right?

## Solution 2: cross out, add back

Here's a second way to count each layer. Start with all two thousand twenty-four numbers.

Cross out the even numbers: one thousand twelve of them.

Cross out the multiples of three: six hundred seventy-four of them.

Multiples of six got crossed out twice, so add them back: three hundred thirty-seven.

Two thousand twenty-four, minus one thousand twelve, minus six hundred seventy-four, plus three hundred thirty-seven.

That's six hundred seventy-five, the same as before! The other layers match too.

When would you pick this way? When the blocks get long, like avoiding both five and seven.

## Common traps

Choice A, six hundred seventy-five, counts only the numbers with no twos and no threes.

That misses ties like six: one zero in base two, and one zero in base three.

Choice B, seven hundred eighty-eight, is what you'd get if you stopped after k equals one.

Choice C, eight hundred seven, is what you'd get if you stopped after k equals two.

Choice D, eight hundred ten, is what you'd get if you forgot one thousand two hundred ninety-six.

It's six to the fourth: four zeros in base two, and four zeros in base three!

## Your turn: bases 2 and 5

Your turn! Count the numbers from one to one hundred

that end in the same number of zeros in base two as in base five.

Hint: now each two pairs up with a five, and two times five is ten.

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Bases 2 and 5: the answer

Every block of ten has four numbers with no two and no five: one, three, seven and nine.

For k equals zero, ten blocks give forty numbers.

For k equals one, ten times m, with m up to ten. That's four more.

For k equals two, one hundred itself. One more.

So the answer is forty-five!

## Recap

Each zero at the end in base two is a factor of two. In base three, it's a factor of three.

Equal zeros means six to the k, times a number with no two or three. Count each layer, then add.

Now go try the variant again without me!
