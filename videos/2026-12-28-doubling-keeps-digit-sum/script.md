# Can Doubling Keep the Digit Sum? | AMC 10-Style Level 4

## The question

Take a number and its double. Which one has the bigger digit sum?

Hi, I'm Vantee.

Today's AMC 10-style question: for how many three-digit numbers N,

is the digit sum of two N equal to the digit sum of N?

Is it thirty-five, forty-five, seventy, eighty, or one hundred?

For example, one hundred thirty-five doubles to two hundred seventy. Both digit sums are nine: a tie!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the carries

Welcome back! A small digit, zero to four, doubles to a single digit. Four becomes eight.

A big digit, five to nine, doubles to two digits. Seven becomes fourteen.

The ten in fourteen carries over as a one. Ten became one, so the digit sum drops by nine.

A carry never starts another one: each place shows at most eight, and eight plus one is nine.

Test it on three hundred forty-five. Its digit sum is twelve.

Double each digit: six, eight, ten. Together that's twenty-four, twice twelve.

The five is a big digit, so there's one carry. Twenty-four minus nine is fifteen.

Check: the double is six hundred ninety. Six plus nine plus zero: fifteen!

The rule: the digit sum of two N is twice the digit sum of N, minus nine for each big digit.

So which one is bigger? It depends: each big digit pulls the double down by nine.

For a tie, twice the digit sum, minus the nines, must equal the digit sum itself.

Take one digit sum away from each side. The digit sum must be nine times the number of big digits.

Zero big digits would need a digit sum of zero: impossible! So N has one, two or three.

One big digit: the digit sum must be nine. Let's list them by first digit.

First digit one: the last two add to eight, in nine ways. First digit two: eight ways. And so on.

Nine plus eight, all the way down to one: forty-five numbers with digit sum nine.

Two big digits would add to ten or more, too much. But some of the forty-five have NO big digit.

All small digits adding to nine: four, four, one in three orders, and four, three, two in six orders.

Plus three, three, three. That's ten all-small numbers. Forty-five minus ten: thirty-five.

Two big digits: the digit sum must be eighteen. First digit one: the last two add to seventeen, in two ways.

Each step up in the first digit adds one more way, up to ten ways when it's nine.

Two plus three, all the way up to ten: fifty-four numbers with digit sum eighteen.

One big digit falls short: nine plus four plus four is seventeen. No big digits: twelve at most.

But three big digits can: five, five, eight, then five, six, seven, and six, six, six.

In all their orders, that's ten again. Fifty-four minus ten: forty-four.

Three big digits: digit sum twenty-seven. Only nine hundred ninety-nine!

Thirty-five, plus forty-four, plus one. That's eighty: choice D!

## Solution 2: think nine first

Another way: a number and its digit sum leave the same remainder when divided by nine.

That's because ten, one hundred and one thousand are each a multiple of nine, plus one.

So if N and two N tie, they leave the same remainder. Their difference, N itself, is a multiple of nine!

Three-digit multiples of nine run from twelve nines to one hundred eleven nines: one hundred numbers.

Their digit sums are multiples of nine too: nine, eighteen or twenty-seven. Now hunt for the misfits.

All small digits, like three, three, three: no carries, so the digit sum doubles. Ten misfits.

Digit sum eighteen, all big, like six, six, six: three carries, not two. Ten more misfits.

Every other multiple of nine has just the right number of big digits. One hundred minus twenty: eighty again!

When would you pick this one? To compare digit sums, think nine first.

## Common traps

Now the traps. Choice A, thirty-five, stops after one big digit.

Choice B, forty-five, stops at digit sum nine, all-small numbers included.

Choice C, seventy, guesses thirty-five again for two big digits, and forgets nine hundred ninety-nine.

Choice E, one hundred, counts every multiple of nine and forgets the twenty misfits.

## Your turn: nine less

Your turn! For how many three-digit numbers N is the digit sum of two N exactly nine LESS than the digit sum of N?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Nine less: the answer

Now twice the digit sum, minus the nines, equals the digit sum minus nine.

So the digit sum must be nine times one LESS than the number of big digits.

No big digits: nothing drops. One big digit would need a digit sum of zero: impossible!

Two big digits need a digit sum of nine, but they already add to ten or more: too much!

Three big digits need eighteen. That's our ten all-big numbers!

So the answer is ten!

## Recap

Big idea: each carry costs the digit sum nine. So just count the big digits!

Now go try the variant again without me!
