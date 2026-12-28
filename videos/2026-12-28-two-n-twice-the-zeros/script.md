# Twice as Many Zeros: How Often? | AMC 10 Number Theory

## The question

Ten factorial ends in two zeros. Twenty factorial ends in four. Twice as many!

Hi, I'm Vantee.

Here's the question. n factorial means one times two times three, all the way up to n.

For how many whole numbers n, from one to one hundred, does this happen?

The factorial of two n ends in exactly twice as many zeros as n factorial.

Here are the five choices. Take a good look.

So we sort every n into two groups. Doubling works, or it doesn't.

Eight factorial ends in one zero, but sixteen factorial ends in THREE. So eight doesn't work.

Our job: count how many numbers, from one to one hundred, land in the works group.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the fives

Welcome back! Each zero at the end is a factor of ten, and ten is two times five.

A factorial has way more twos than fives. So we just count the fives.

Every multiple of five gives one five. That's n over five, rounded down.

Every multiple of twenty-five gives one extra five. That's n over twenty-five, rounded down.

The factorial of two n goes up to two hundred. So it also gets a one hundred twenty-five term.

Now the key question. Does doubling n double each rounded-down term?

Eight over five is one, remainder three. Double it: sixteen over five is three. Not two, but THREE!

The remainder three doubled to six. Six is at least five, so it spills one extra five.

Now try seven. The remainder two doubles to four. No spill, so one becomes exactly two.

So the fives term doubles exactly when the remainder is zero, one or two.

For twenty-five, the remainder must be twelve or less. Double thirteen, and it spills.

A term never comes out short. So for exactly twice the zeros, no term may spill.

Up to one hundred, n factorial has no one hundred twenty-five term. Twice nothing is nothing.

So two n must stay under one hundred twenty-five. That means n is at most sixty-two.

Let's lay out the numbers in rows of twenty-five, and keep only the ones that pass.

Rule one: the remainder by five is zero, one or two. Keep three columns out of every five.

Rule two: the remainder by twenty-five is twelve or less. Keep the left part of each row.

Rule three: n is at most sixty-two. Cross out everything after that.

One and two count too. Two factorial and four factorial have no zeros, and twice zero is zero.

The first row keeps eight, since n starts at one. The next two rows keep nine each.

Eight plus nine plus nine is twenty-six! Choice B.

## Solution 2: base five

Here's a faster way. Write n in base five, with ones, fives and twenty-fives.

Thirty-seven is twenty-five, plus two fives, plus two ones. In base five, that's one, two, two.

Rule one says the ones digit is at most two.

Rule two then says the fives digit is at most two. Three fives would already pass twelve.

And sixty-two in base five is two, two, two. So every digit is zero, one or two.

Three choices for each of three digits. Three times three times three is twenty-seven.

Drop zero, zero, zero, since n starts at one. Twenty-six again!

When would you pick this one? When doubling meets fives, think base five, with no carries.

## Common traps

Twenty-four is what you'd get if you skipped one and two. But they count!

Thirty is what you'd get if you kept every n whose last digit is zero, one or two.

But seven works too. We need the remainder by five, not the last digit.

Thirty-six is what you'd get if you used rules one and two, but forgot rule three.

Eighty passes both, but double it and you get one hundred sixty. That spills an extra five.

Sixty is what you'd get if you stopped after rule one. Rule two throws out more, like fifteen.

## Your turn: triple it

Your turn! Now triple n, and let n go from one to two hundred.

How many n make the factorial of three n end in exactly three times as many zeros as n factorial?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

## Triple it: the answer

Three times the remainder must stay under five. So the remainder by five is zero or one.

By twenty-five, the remainder must be eight or less. Three times nine is too big.

By one hundred twenty-five, it must be forty-one or less. Three times forty-two is too big.

Three n is at most six hundred, so there's no six hundred twenty-five term.

So every base-five digit is zero or one. Up to two hundred, there are four digits.

Two times two times two times two is sixteen. The biggest is one hundred fifty-six, so all fit.

Drop the zero, and that's fifteen!

## Recap

The big idea: count the fives, as a sum of rounded-down terms.

Doubling keeps a term exactly double when its remainder is less than half the divisor. No spills!

Next time you double, check what's left over. Keep that pencil moving!
