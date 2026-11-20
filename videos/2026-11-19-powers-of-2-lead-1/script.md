# Powers of 2: Why Does 1 Keep Leading? | AMC 8 Number Theory

## The question

Of these thirty powers of two, more start with one than with any other digit.

Here's an AMC 8-style question. Take two to the first, two to the second, and so on, up to two to the thirtieth.

How many of these thirty numbers have one as their first digit?

The choices are seven, eight, nine, ten, and eleven.

Hi, I'm Vantee.

Each power of two is double the one before. Two, four, eight, sixteen, and so on.

The first digit is the one on the far left. Sixteen starts with one. Thirty-two starts with three.

So we count the powers whose far-left digit is a one.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: double and list

Welcome back! Let's make a list. Start at two and keep doubling.

Here's the trick: put powers with the same number of digits in the same row.

Two, four, eight: one digit. Sixteen, thirty-two, sixty-four: two digits.

One hundred twenty-eight, two hundred fifty-six, five hundred twelve: three digits.

Then one thousand twenty-four starts the four-digit row. Keep doubling, row by row, up to two to the thirtieth.

Now circle every number that starts with one.

Sixteen, one hundred twenty-eight, and one thousand twenty-four. That's three.

Then two to the fourteenth, seventeenth, twentieth, twenty-fourth, twenty-seventh and thirtieth. That's six more.

Three plus six is nine! Choice C.

And our opening fact checks out. Six start with two, and no other digit gets more than three.

## Solution 2: one per row

Look at the rows again. Each one has exactly ONE circle, and it's always the first number. Why?

Take one thousand twenty-four, the first four-digit power. The one before, five hundred twelve, is under one thousand.

Double a number under one thousand, and you get under two thousand. A four-digit number under two thousand starts with one!

Same with sixteen. The one before, eight, is under ten. So sixteen is under twenty.

The next power doubles one thousand or more, so it's two thousand or more. The numbers only grow: no more ones.

And doubling never skips a row. A three-digit number doubles to under two thousand: four digits at most.

So every row gets exactly one circle, except the one-digit row.

That row starts at two, not with a doubling from a shorter row. So two, four and eight have no one.

Now we just need the number of digits in two to the thirtieth.

Two to the tenth is one thousand twenty-four. Two to the thirtieth is that, times itself, times itself again.

That comes to one billion, seventy-three million, and a bit more. Ten digits!

So the rows run from two digits to ten digits. Ten minus two, plus one, is nine rows. Nine circles!

When would you pick this one? When the list is too long to write. Just find the last power's digits.

## Common traps

Choice A, seven, is what you would get by doubling only the first digit. Two, four, eight, then sixteen gives one.

Then two, four, eight, one again: a one every fourth power, up to two to the twenty-eighth. That's seven.

But two to the fifth is thirty-two. It starts with three, not two. The other digits matter!

Choice B, eight, is ten digits minus two digits. But rows two through ten make NINE rows. Count the rows!

Choice D, ten, gives every row a circle, the one-digit row too. But two, four and eight have no one.

Choice E, eleven, makes the slip from D, AND gives two to the thirtieth eleven digits: rows one to eleven. It has ten.

## Your turn: a variant

Your turn! Go a little further: two to the first, all the way up to two to the thirty-fifth.

How many of these thirty-five numbers start with one?

Pause, work it out, and put your answer in the comments!

*(Pause and try it: 5 s countdown)*

Thirty-five is thirty plus five. So two to the thirty-fifth is two to the thirtieth, times two to the fifth: thirty-two.

A bit over one billion, times thirty-two, is over thirty-two billion, but under a hundred billion. That's eleven digits.

The eleven-digit row's first number, two to the thirty-fourth, made it in. It's half: about seventeen billion.

So the rows run from two digits to eleven digits. Eleven minus two, plus one, is ten!

## Recap

The big idea: sort the powers of two into rows by how many digits they have.

From two digits on, each row's first number starts with one, and the rest of that row doesn't.

So from two to the first up to any power, count the last power's digits and take away one.

Keep doubling, keep wondering, and I'll see you next time!
