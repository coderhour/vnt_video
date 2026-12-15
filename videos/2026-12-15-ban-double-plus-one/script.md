# Ban 2k and 2k+1: How Big Can the Set Get? | AMC 10-Style Level 5

## The question

Lysander's biggest allowed set from one to a hundred: call its size!

Hi, I'm Vantee.

In this AMC 10-style question, Lysander picks a set S of numbers from one to one hundred.

The rule: whenever k is in S, neither two k nor two k plus one is in S.

What is the largest number of elements S can have?

Choice A: fifty. Choice B: fifty-eight. Choice C: sixty-four.

Choice D: sixty-five. Choice E: sixty-six.

For example, if seven is in S, then fourteen and fifteen must stay out.

And if fourteen is in, seven can't join. We want S as big as possible.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: a family tree

Welcome back! Let's draw a family tree. Each number k gets two children: two k and two k plus one.

One sits on top. Its children are two and three. Two's children are four and five, and so on.

So the rule really says: never take a number together with its own parent.

Now look at fifty-one to one hundred. Their children would be over one hundred, so they have none.

A childless number clashes only with its parent.

If the parent is in the set S, swap it for the child.

The set keeps its size and stays legal. So taking every childless number never hurts!

Round one: take fifty-one to one hundred. That's fifty numbers.

Their parents are twenty-five to fifty. Cross those out.

Left over: one to twenty-four. Same trick! Thirteen to twenty-four now have no children left.

Round two: take thirteen to twenty-four, twelve numbers. Cross out their parents, six to twelve.

Left over: one to five. Three's children, six and seven, are crossed out, so three is childless too.

Round three: take three, four and five. Cross out one and two. Nothing is left!

Fifty plus twelve plus three. So the biggest set has…

Sixty-five elements! Choice D.

## Solution 2: pair them up

Could a cleverer set beat sixty-five? Let's prove it can't.

Each crossed-out number was crossed out because we took one of its children. Pair them up.

Twenty-five with fifty-one, fifty with one hundred, and so on. Every pair is a parent and its child, and no number is in two pairs.

Twenty-six crossed out in round one, seven in round two, two in round three. That's thirty-five pairs.

Any legal S holds at most one number from each pair. Thirty-five pairs use seventy numbers.

The other thirty can all be in S, at most. Thirty-five plus thirty is sixty-five. Our set hits it exactly!

When would you pick this one? When you must prove that nobody can do better.

## Common traps

Now the traps. Choice A, fifty, comes from taking only fifty-one to one hundred.

But one to twenty-four still had room for fifteen more.

Choice B, fifty-eight, comes from taking every other row of the tree, starting from the top.

One, four to seven, sixteen to thirty-one, sixty-four to one hundred: one plus four plus sixteen plus thirty-seven.

It's legal, but that bottom row holds only thirty-seven. Fifty numbers have no children!

Choice C, sixty-four. That's what you'd get if you took only four and five in round three: fifty plus twelve plus two.

Choice E, sixty-six, comes from taking all of thirteen to twenty-five in round two.

But fifty-one is already in, and two times twenty-five plus one is fifty-one. So twenty-five must stay out!

## Your turn: a variant

Your turn! Same rule, but now the numbers run from one to sixty. What's the largest size S can have?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## The variant: the answer

Round one: take thirty-one to sixty, thirty numbers. Cross out their parents, fifteen to thirty.

Round two: one to fourteen is left. Take eight to fourteen, seven numbers. Cross out four to seven.

Round three: take two and three, and cross out one. Thirty plus seven plus two gives…

Thirty-nine!

## Recap

The big idea: take every number with no children, cross out their parents, and repeat.

Sketch a number tree tonight and pick it from the bottom. Happy climbing!
