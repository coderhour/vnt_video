# 50 Jerseys, No Sum Divisible by 7 | AMC 10 Number Theory

## The question

Fifty players wear jerseys one to fifty.

But if two numbers add up to a multiple of seven, they can't be teammates!

So we choose a set of numbers from one to fifty.

No two different numbers in the set may have a sum divisible by seven.

What is the largest possible size of the set?

Choice A: twenty-two. Choice B: twenty-three. Choice C: twenty-four. Choice D: twenty-nine. Choice E: thirty.

Hi, I'm Vantee.

Three and four can't be teammates, because three plus four is seven.

Ten and eleven can't either. They make twenty-one, and that's three times seven.

But three and ten are fine. Thirteen is not a multiple of seven.

We want the biggest team with no clash at all.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Seven columns

Let's line up the jerseys in seven columns, like a calendar.

Each step down a column adds seven. So a whole column shares the same remainder when you divide by seven.

Column one is one, eight, fifteen and so on. They all leave remainder one.

The last column holds the multiples of seven. They leave remainder zero.

Now look at eight plus thirteen. That's seven plus one, and seven plus six.

The extra sevens don't matter. Only the remainders, one and six, decide if there's a clash.

So which columns clash? The ones whose remainders add up to seven.

One clashes with six. Two clashes with five. Three clashes with four.

Pick anyone from column one, and nobody from column six can join.

So each clashing pair of columns gives us players from only one side.

The last column is special. Two multiples of seven always add up to a multiple of seven.

That column clashes with itself! So at most one of its players can join.

Next, let's count. Seven full rows use up forty-nine jerseys, so every column has seven.

But jersey fifty is left over! It lands in column one, so that column has eight.

Column one beats column six, eight to seven. Take column one.

Two and five are tied, and so are three and four. Let's take columns two and three.

Last, add one multiple of seven. Eight plus seven plus seven plus one is twenty-three.

Does this team really work? We kept remainders one, two and three, and a single zero.

Add any two of them. The smallest sum is one, and the biggest is six.

We never hit zero or seven, so nobody clashes. The answer is twenty-three, choice B!

## Solution 2: Pair up rivals

Here's another way, and it needs no remainders. Let's pair up rivals.

In the first row, pair one with six, two with five, and three with four. Each pair makes seven.

In the second row, pair eight with thirteen, nine with twelve, and ten with eleven. Each pair makes twenty-one.

Each new row adds fourteen to every pair's sum. So the sum stays a multiple of seven.

Seven rows, with three pairs in each row, make twenty-one pairs.

Two rivals can't both join. So we get at most twenty-one players from these pairs.

Who is left? The multiples of seven, where only one can join. And jersey fifty, who got no partner.

So at most twenty-one plus one plus one. That's twenty-three again!

Pairing rivals proves that no team can be bigger. The columns show how to build the team.

## Common traps

Choice A, twenty-two, is what you'd get if you forget that fifty makes column one longer.

Choice C, twenty-four, is what you'd get if you keep two multiples of seven. But seven plus fourteen is twenty-one.

Choice D, twenty-nine, is what you'd get if you keep all seven multiples of seven.

Choice E, thirty, is what you'd get if you keep columns one, two, three and four, plus one multiple of seven.

But columns three and four are rivals, so they can't both play.

## Your turn: a variant

Your turn! Now the jerseys go from one to sixty.

This time, no two teammates may add up to a multiple of eight. How big can the team be?

Pause and work it out. Watch for one sneaky column!

*(Pause and try it: 5 s countdown)*

Use eight columns. One clashes with seven, two clashes with six, and three clashes with five.

Here's the sneaky one. Four plus four is eight, so column four clashes with itself!

Seven full rows reach fifty-six. The last four jerseys land in columns one, two, three and four.

So columns one, two and three have eight players each. Their rivals have only seven each.

Add one player from column four, and one multiple of eight. No two of these players clash.

Three times eight is twenty-four, and two more makes twenty-six!

## Recap

Remember: sort by remainder, then find the groups that clash.

Take the bigger group from each clashing pair. If a group clashes with itself, take just one.

See you at the next one!
