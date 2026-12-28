# Three in a Row from 1 to 10 | AMC 10-Style Level 4

## The question

Mia picks some of the numbers from one to ten. How many picks have three in a row?

Hi, I'm Vantee.

Today's AMC 10-style puzzle: start with the set of whole numbers from one to ten.

How many of its subsets contain three consecutive integers? The empty set counts as a subset.

Is it four hundred sixty-four, five hundred four, five hundred twelve, five hundred twenty, or five hundred sixty?

A subset is any pick of these numbers: all of them, some of them, or none at all.

We want picks with three neighbors together, like four, five, six. A longer run counts too.

But two, three, five, six doesn't count. The gap at four breaks it up.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: a streak table

Each number is in or out. Two choices, ten times over: one thousand twenty-four subsets.

A run of three can hide in many places. So let's count the subsets WITHOUT one, then subtract.

Call a subset good if it has no three in a row. We'll start with short sets and grow them.

Track the streak at the end of each good subset: zero, one, or two numbers in a row.

Now bring in the next number. Leaving it OUT works for any good subset. The streak drops to zero.

Putting it IN grows the streak: zero becomes one, and one becomes two.

Putting it in after a streak of two? That's three in a row. Not good, so it's thrown out!

With just the number one: one, one, zero. Two good subsets. Up to two: two, one, one. Four.

Up to three: four, two, one. That's seven. Only the pick with all three numbers is gone.

Up to four: seven, four and two make thirteen. Up to five: thirteen, seven and four make twenty-four.

Up to six: twenty-four, thirteen and seven, forty-four. Up to seven: forty-four, twenty-four, thirteen, eighty-one.

Up to eight: eighty-one, forty-four and twenty-four make one hundred forty-nine.

See the shortcut? From the fourth row on, each total adds the three totals before it.

Up to nine: one hundred forty-nine, eighty-one and forty-four make two hundred seventy-four.

Up to ten: two hundred seventy-four, one hundred forty-nine and eighty-one make five hundred four.

Careful! Those are the subsets WITHOUT three in a row. We want all the others.

One thousand twenty-four minus five hundred four is five hundred twenty. Choice D!

## Solution 2: where the first run starts

This time, count the subsets we want directly. Where does the FIRST three in a row start?

Start at one: one, two, three are in, and the other seven are free. One hundred twenty-eight ways.

Start at two: now one must be out, or the run would start sooner. Six are free. Sixty-four ways.

Start at three: two is out, one is free, and five more are free after the run. Sixty-four again.

Start at four: three is out. Two free in front and four free after. Sixty-four once more.

From five on, take care. The numbers in front must be good, or an earlier run sneaks in.

But our table counts those! Start at five: seven ways in front, times eight after. Fifty-six.

Start at six: thirteen times four, fifty-two. Start at seven: twenty-four times two, forty-eight.

Start at eight: forty-four ways in front, and nothing left after. Forty-four.

Now add all eight starts together. Five hundred twenty again!

The table alone is less work. This way is a great check, since there's nothing to subtract.

## Common traps

Five hundred four stops too early. It counts the subsets WITHOUT three in a row.

Five hundred twelve is half of all the subsets. That's what you'd get if you guessed half have a run.

What if you count runs of three or more by where they start, but never check for an EARLIER one?

One hundred twenty-eight, plus seven starts with sixty-four each, makes five hundred seventy-six.

But a subset like one, two, three, five, six, seven has two runs, so it gets counted twice.

Fifty-six subsets have two runs. Take away fifty-six ONCE, and you're back at five hundred twenty.

Take it away twice, and you'd get four hundred sixty-four. Those subsets are gone completely.

And five hundred sixty? You'd get it by then taking that four hundred sixty-four from all the subsets.

## Your turn: two in a row

Your turn! Take the numbers one to six. How many subsets have at least TWO numbers in a row?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Two in a row: the answer

Six numbers, in or out: sixty-four subsets. Count the ones with no neighbors, then subtract.

This table needs only two columns: a streak of zero, or a streak of one.

Up to one: one and one make two. Up to two: two and one make three.

Up to three: three and two make five. Up to four: five and three make eight.

Up to five: eight and five make thirteen. Up to six: thirteen and eight make twenty-one.

Sixty-four minus twenty-one leaves forty-three subsets!

## Recap

If a run can hide in many places, count the subsets without it, then subtract.

Sort the good subsets by how they end, and grow them one number at a time.

Happy solving!
