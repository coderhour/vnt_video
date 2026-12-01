# Three Clues, One Sum of Squares | AMC 10-Style Level 5

## The question

Three secret numbers lock this safe. You get three clues.

The code is their sum of squares. Can you crack it?

Hi, I'm Vantee.

Today's AMC 10-style puzzle has three real numbers, x, y and z.

Clue one: x squared minus y times z equals three.

Clue two: y squared minus z times x equals four.

Clue three: z squared minus x times y equals five.

What is x squared plus y squared plus z squared? Choice A, one over four.

Choice B, forty-seven over twelve. Choice C, ninety-seven over twelve.

Choice D, twenty-five over three. Or choice E, forty-nine over four.

Each clue is one number squared, minus the other two multiplied. We want the three squares added up.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: subtract the clues

Welcome back! Our strategy: subtract one clue from another, and see what's left.

Clue one minus clue two: x squared minus y squared, plus z x minus y z, equals minus one.

x squared minus y squared is x minus y, times x plus y.

And z x minus y z is z times x minus y. Both pieces share x minus y!

Pull it out: x minus y, times x plus y plus z, is minus one. Call that sum S.

Clue two minus clue three: y minus z, times S, is four minus five. That's minus one again.

Clue three minus clue one: z minus x, times S, is five minus three, which is two.

Now add all three clues. Left side: the three squares, minus x y, minus y z, minus z x.

Right side: three plus four plus five, which is twelve.

Here's a classic fact: that left side is one over two times the three squared differences, added up.

Expand x minus y squared, y minus z squared and z minus x squared. Each square appears twice.

Each product appears as minus two of it. Halve everything, and you get our left side!

From the subtractions, the differences are minus one over S, minus one over S, and two over S.

Squared, that's one, one and four, each over S squared. Together, six over S squared.

Half of that is three over S squared, and it equals twelve. So S squared is one over four!

So S is one over two, or minus one over two. Take one over two first.

Then x minus y is minus one divided by one over two: minus two.

And y minus z is minus two as well. So x is y minus two, and z is y plus two.

Their sum is three times y, and that's one over two. So y is one over six.

Then x is minus eleven over six, and z is thirteen over six.

Check clue one: one hundred twenty-one over thirty-six, minus thirteen over thirty-six, is three!

Square and add: one hundred twenty-one, plus one, plus one hundred sixty-nine, all over thirty-six.

That's two hundred ninety-one over thirty-six, which is ninety-seven over twelve. Choice C!

With S equals minus one over two, every sign flips, and the squares stay the same.

## Solution 2: two facts, no numbers

Here's a faster way. We never need x, y and z themselves!

Call the sum of the squares P. Call x y plus y z plus z x by the letter Q.

Adding the clues gave us fact one: P minus Q equals twelve.

Fact two: S squared is P plus two times Q. So P plus two times Q is one over four.

Double fact one, then add fact two. The Q parts cancel, and we're left with three times P.

Three times P is twenty-four plus one over four, ninety-seven over four. So P is ninety-seven over twelve!

When would you pick this one? When the question asks for a total, not for each number.

## Common traps

Choice A, one over four, is S squared: the sum squared, not the sum of the squares.

Choice B, forty-seven over twelve, comes from Q. But Q is MINUS forty-seven over twelve.

Choice E, forty-nine over four, is twelve plus one over four.

That's what you'd get if you wrote P as twelve plus Q, then used S squared in place of Q.

Choice D, twenty-five over three, is what you'd get if S squared came out as one, not one over four.

Then three times P would be twenty-four plus one. So P would be twenty-five over three.

## Your turn: a new safe

Your turn! Now x squared minus y z is one, y squared minus z x is two, and z squared minus x y is four.

What is x squared plus y squared plus z squared?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## The new safe: the answer

Add the clues: P minus Q is one plus two plus four, which is seven.

Subtract them: the differences times S are minus one, minus two and three.

Their squares add to fourteen. Half of that, over S squared, equals seven. So S squared is one!

Then three times P is fourteen plus one, fifteen. So P is five!

Check: the numbers are minus one, zero and two. Squared and added, that's five.

## Recap

When subtracting clues leaves a shared factor like x plus y plus z, find that sum first.

Then find each number, or combine two facts to get the total in one step.

Happy solving!
