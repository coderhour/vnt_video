# k² Times 10 Choose k, All Added Up | AMC 10 Counting

## The question

This sum, or thirty thousand: which is bigger? Guess first!

Lock in your guess. We'll find out soon.

Here's an AMC 10-style counting question.

Find one squared times ten choose one, plus two squared times ten choose two,

and so on, all the way up to ten squared times ten choose ten.

Hi, I'm Vantee.

Ten choose k counts the ways to pick k kids out of ten.

Each term multiplies that count by k squared.

So we need ten terms, for k from one to ten, added together.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: a table

Welcome back! Let's make a table, with one row for each k.

First, the ten choose k numbers. They come from row ten of Pascal's triangle.

They are ten, forty-five, one hundred twenty, two hundred ten, and two hundred fifty-two.

Then they come back down: two hundred ten, one hundred twenty, forty-five, ten, and one.

It's a mirror, because picking k kids is the same as picking the ten minus k left out.

Now multiply each one by k squared.

One times ten is ten. Four times forty-five is one hundred eighty.

Nine times one hundred twenty is one thousand eighty.

Sixteen times two hundred ten is three thousand three hundred sixty.

Twenty-five times two hundred fifty-two is six thousand three hundred.

The rest are seven thousand five hundred sixty, five thousand eight hundred eighty,

two thousand eight hundred eighty, eight hundred ten, and one hundred.

The first five products add to ten thousand nine hundred thirty.

The last five add to seventeen thousand two hundred thirty.

Total: twenty-eight thousand one hundred sixty. That's choice D!

So thirty thousand was bigger, but only just. Did you guess right?

It works, but that's ten big multiplications. Let's find a smarter way.

## Solution 2: a club story

Here's a story. There are ten kids, and any group of them can form a club.

The club picks a captain and a snack leader. One kid may do both jobs.

A club of k kids has k choices for captain, and k choices for snack leader.

That's k times k, or k squared, ways to fill the two jobs.

Ten choose k counts the clubs with k kids. So each term counts one club size.

The whole sum counts every club, with its two jobs filled.

Now count the same things in a different order: first the jobs, then the club.

Case one: one kid does both jobs. There are ten choices for that kid.

Each of the other nine kids is either in the club or out. That's two to the ninth, five hundred twelve.

Ten times five hundred twelve is five thousand one hundred twenty.

Case two: two different kids. Ten choices for captain, then nine for snack leader. That's ninety.

Now only eight kids are left to say in or out. Two to the eighth is two hundred fifty-six.

Ninety times two hundred fifty-six is twenty-three thousand forty.

Add the two cases: twenty-eight thousand one hundred sixty again!

When would you pick this one? When the table gets long.

With a hundred kids, the table has a hundred rows. The story still has just two cases.

## Common traps

Choice A, five thousand one hundred twenty, is only case one. Case two got dropped.

Choice B, twenty-three thousand forty, is only case two. It forgets that one kid may do both jobs.

Choice C, twenty-five thousand six hundred, is what you'd get from one hundred job pairs, all times two hundred fifty-six.

But when one kid does both jobs, nine kids are left to say in or out, not eight.

Choice E, fifty-six thousand three hundred twenty, is what you'd get with one extra kid saying in or out in each case.

That's ninety times five hundred twelve, plus ten times one thousand twenty-four. Way too many!

## Your turn: a variant

Your turn! Now there are six kids. Find one squared times six choose one,

plus two squared times six choose two, and so on, up to six squared times six choose six.

Pause the video and try it. Jobs first!

*(Pause and try it: 5 s countdown)*

One kid does both jobs: six choices, times two to the fifth. That's one hundred ninety-two.

Two different kids: six times five, times two to the fourth. That's four hundred eighty.

Total: six hundred seventy-two!

Check with a table: six, sixty, one hundred eighty, two hundred forty, one hundred fifty, and thirty-six.

They add to six hundred seventy-two too. Nice work!

## Recap

A k squared can mean two jobs, where one kid may do both.

Fill the jobs first. Then every other kid just says in or out.

You have got this!
