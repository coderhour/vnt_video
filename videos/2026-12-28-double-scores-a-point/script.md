# 63 Numbers. How Many Score 2? | AMC 10-Style Level 4

## The question

Double a number: win a point. Double it plus one: win nothing.

How many numbers up to sixty-three score exactly two?

Hi, I'm Vantee.

Today's AMC 10-style question. A function has f of one equal to zero.

f of two n is f of n plus one, and f of two n plus one is just f of n.

For how many integers n from one to sixty-three is f of n equal to two?

Is it ten, fifteen, twenty, twenty-one, or thirty-five?

Doubling adds a point. Doubling plus one keeps the score the same.

For example, two is one doubled, so f of two is one.

Three is one doubled, plus one, so f of three is still zero.

We want every n from one to sixty-three with a score of exactly two.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: walk the steps

Welcome back! Let's work backwards from one number, twenty-two.

Twenty-two is even: it's eleven doubled. That's a scoring step.

Eleven is odd: two times five, plus one. No point, so let's call it a quiet step.

Five is two times two, plus one: quiet again. And two is one doubled: a point.

So from one, we score to two, stay quiet to five and to eleven, then score to twenty-two.

We start at zero and score twice. So f of twenty-two is two!

Each number has just one path back: keep halving, dropping any remainder, until you reach one.

So a score of two means exactly two scoring steps. All the other steps are quiet.

How many steps fit up to sixty-three? Each step at least doubles the number.

Five quiet steps go one, three, seven, fifteen, thirty-one, sixty-three. Still allowed!

But six steps reach at least sixty-four. Too big! So at most five steps.

And we need at least two steps. So let's count paths with two, three, four or five steps.

Two steps: both must score. One, two, four. That's just one number.

Three steps: pick the spot for the one quiet step. Three ways: nine, ten and twelve.

Four steps: two score and two are quiet. Pick which two of the four steps score: six ways.

They land on nineteen, twenty-one, twenty-two, twenty-five, twenty-six and twenty-eight.

Five steps: pick two of the five spots for the scoring steps.

That's five times four, over two, since order doesn't matter. Ten ways.

Each path ends on its own number. One plus three plus six plus ten. That's twenty: choice C!

## Solution 2: think base two

Here's a faster way: write the numbers in base two.

Doubling in base two puts a zero on the end, just like times ten in base ten.

Doubling plus one puts a one on the end.

Twenty-two in base two is one, zero, one, one, zero. After the leading one: zero, one, one, zero.

That's score, quiet, quiet, score: the same path we walked! Each zero is worth one point.

So f of n is the number of zeros when you write n in base two.

Sixty-four is a one followed by six zeros. So smaller numbers have at most six binary digits.

The first digit is always a one. So both zeros must go in the places after it.

Two, three, four or five places give one, three, six and ten ways. Twenty again!

When would you pick this one? When a rule uses two n and two n plus one, think base two.

## Common traps

Now the traps. Choice A, ten, is what you'd get if you only counted the numbers with five steps.

Choice B, fifteen, is what you'd get if you put two zeros in any of six places, even the first.

But the first digit can't be zero, and shorter numbers have fewer places.

Choice D, twenty-one, is what you'd get if you also counted n equals one. But its score is zero!

Choice E, thirty-five, is what you'd get if you added six steps. But those all pass sixty-three.

## Your turn: score five

Your turn! Same function, but now n goes from one to two hundred fifty-five.

For how many of them is f of n equal to five?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Eight steps reach at least two hundred fifty-six. Too big! So at most seven steps.

Five steps must score, so it's quicker to pick spots for the quiet ones.

Five steps: none are quiet. One way, and it lands on thirty-two.

Six steps: one is quiet. Pick its spot: six ways.

Seven steps: two are quiet. Seven times six, over two: twenty-one ways.

One plus six plus twenty-one. The answer is twenty-eight!

## Recap

Big idea: doubling, and doubling plus one, build a number's base-two digits one at a time.

So turn each number into its path, and count the paths instead.

Happy solving!
