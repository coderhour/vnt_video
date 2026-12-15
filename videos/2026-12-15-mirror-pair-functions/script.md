# Mirror Pairs: How Many Functions?

## The question

Is this count closer to twenty-six, or to eight hundred thirty-two? Guess now!

Both are traps.

How many functions f, from the numbers one to ten back to themselves, follow two rules?

Rule one: f of f of n equals n.

Rule two: f of eleven minus n equals eleven minus f of n.

Choice A: twenty-six. Choice B: eighty-one. Choice C: one hundred forty-two.

Choice D: three hundred twelve. Choice E: eight hundred thirty-two.

Hi, I'm Vantee.

So f sends each number from one to ten to one of those ten numbers.

Rule one: use f twice, and you land right back where you started.

Rule two is about mirror partners, two numbers that add up to eleven.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Count by cases

Let's start with rule two. Put the ten numbers into mirror pairs that add to eleven.

One and ten, two and nine, three and eight, four and seven, five and six. Five pairs.

Say f sends one to three. Rule two sends ten, eleven minus one, to eleven minus three: eight.

So whole pairs move: the pair one, ten lands on the pair three, eight!

Now rule one. f sends one to three, so f of three must send it back to one.

The same goes for eight: f of eight is ten. The pair three, eight goes back home.

So each pair either stays home, or swaps places with exactly one other pair.

How many ways can a pair stay home? Take the pair one, ten.

Both numbers stay put, or the two flip: one goes to ten, and ten goes to one. Two ways.

How many ways can two pairs swap? Take one, ten, and three, eight.

One goes to three, or one goes to eight. After that, both rules force the rest. Two ways.

Count by swaps. No swaps: every pair stays home, two ways each. Two to the fifth is thirty-two.

One swap: choose two of the five pairs to swap. Five times four over two is ten.

That swap has two ways, and the three home pairs have two ways each.

Ten times two times eight is one hundred sixty.

Two swaps: one pair stays home. That's five ways to pick it.

Of the other four, the smallest pair picks its swap partner. That's three ways.

Each swap has two ways, and the home pair has two: eight in all.

Five times three times eight is one hundred twenty.

Three swaps would need six pairs, and we only have five.

Add the cases: thirty-two, plus one hundred sixty, plus one hundred twenty.

The answer is three hundred twelve. Choice D!

That's closer to twenty-six than to eight hundred thirty-two. Did your guess win?

## Solution 2: Add one pair at a time

Here's a second way: build up one pair at a time, and follow the first pair.

It stays home in two ways. Then count the ways for all the other pairs.

Or it swaps with one of the other pairs, in two ways. Then count the pairs that are left.

One pair alone has two ways. Two pairs: two times two, plus one partner times two. That's six.

Three pairs: two times six, plus two partners times two times two. That's twenty.

Four pairs: two times twenty, plus three partners times two times six. That's seventy-six.

Five pairs: two times seventy-six, plus four partners times two times twenty.

One hundred fifty-two plus one hundred sixty is three hundred twelve again!

When would you pick this one? When the set is big. Each new pair is one quick step.

## Common traps

Twenty-six only counts how the pairs match up: one, plus ten, plus fifteen. Nothing to choose inside a pair.

Eighty-one gives each swap two ways, but each home pair only one: one plus twenty plus sixty.

One hundred forty-two does the opposite: thirty-two plus eighty plus thirty.

Eight hundred thirty-two gives every pair two ways, even swapped ones: thirty-two times twenty-six.

Two swapped pairs share just two ways between them, not four.

## Your turn: a variant

Your turn! Use the numbers one to eight, with mirror partners that add up to nine.

Same two rules, plus one more: f of n is never n.

Pause the video and count them. Then comment your answer!

*(Pause and try it: 5 s countdown)*

No number may stay put, so a home pair must flip. Just one way now.

No swaps: one way. One swap: six choices of two pairs, times two. That's twelve.

Two swaps: three ways to team up four pairs, times two times two. Twelve again.

One plus twelve plus twelve is twenty-five!

## Recap

When a function must respect pairs, first decide what it does to the pairs.

Then count the choices inside each pair, and between pairs that swap.

Now go try the variant again without me!
