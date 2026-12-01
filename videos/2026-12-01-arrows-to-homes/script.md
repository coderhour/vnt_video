# Twice Same as Once: How Many Functions?

## The question

Do this function twice, and you get the same as doing it once.

Yet it still moves numbers around!

Here's an AMC 10-style counting question.

How many functions f, from the set one to five to itself, satisfy this rule?

f of f of x equals f of x, for every x.

Choice A: one hundred fifty-six. Choice B: one hundred ninety-one.

Choice C: one hundred ninety-six. Choice D: two hundred twenty-five.

Choice E: two hundred forty-three.

Hi, I'm Vantee.

Each number from one to five gets an output, also from one to five.

The rule says applying f twice gives the same result as applying it once.

We count every function that obeys the rule for all five inputs.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Pick the homes

Let's draw each function as arrows. Every number sends one arrow to its output.

With no rule, there are five to the fifth: three thousand one hundred twenty-five functions.

Now the key step. Say f sends x to y.

Then f of y is f of f of x. The rule says that equals f of x, which is y.

So f of y equals y. The number y points to itself!

Let's call a number that points to itself a home.

Every output is a home, so every arrow lands on a home.

So each number is either a home, or points straight at a home.

And every picture like that works. One step reaches a home, and the next step stays put.

Let's make a list by the number of homes.

One home: five ways to pick it, and everyone points there. That's five.

Two homes: ten ways to pick them. The other three numbers each pick one of the two.

That's two times two times two, which is eight. Ten times eight is eighty.

Three homes: ten ways, and the other two numbers have three choices each. Ten times nine is ninety.

Four homes: five ways, and the last number picks one of four. That's twenty.

Five homes: everyone points to itself. Just one way.

Add them up: five plus eighty plus ninety plus twenty plus one.

That's one hundred ninety-six. The answer is C!

## Solution 2: Teams and captains

Here's the same picture as a sports day: teams with captains.

Each home is a captain, and every player points to their own team's captain.

So first split the five numbers into teams, then pick a captain for each team.

One team of five: one way to split, and five possible captains. That's five.

Teams of four and one: five ways to pick the loner, and four captains for the big team. Twenty.

Three and two: ten ways to pick the pair, then three times two captains. Sixty.

Three, one and one: ten ways to pick the trio, and three captains. Thirty.

Two, two and one: five ways to pick the loner, then three ways to pair up the other four.

Fifteen splits, times two times two captains, gives sixty.

Two, one, one and one: ten ways to pick the pair, and two captains. Twenty.

Five teams of one: one way, and everyone captains themselves.

Five, twenty, sixty, thirty, sixty, twenty and one add to one hundred ninety-six again!

Counting homes is quicker, and teams make a great double-check.

Pick teams when a problem already talks about groups with leaders.

## Common traps

Choice B, one hundred ninety-one, leaves out the five functions that have one home.

They send every number to the same place, and they still obey the rule.

Choice A, one hundred fifty-six, is forty short of our total.

You'd get that if only two others got to choose: ten times two times two is forty.

But ten pairs of homes, times eight ways each, really is eighty.

Choices D and E, two hundred twenty-five and two hundred forty-three, are too many.

Every function has exactly one set of homes, so our cases miss nothing and never overlap.

## Your turn: a variant

Your turn! Same rule, but now f goes from the set one to four, to itself.

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

One home: four ways. Two homes: six ways, times two times two. That's twenty-four.

Three homes: four ways, times three. That's twelve. Four homes: just one.

Four plus twenty-four plus twelve plus one is forty-one!

## Recap

Remember: if f of f equals f, every output points to itself.

So pick the homes first, then send every other number to a home.

Happy solving!
