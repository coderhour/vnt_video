# When Do the Signs Flip? Add 1 to 100 | AMC 10 Sequences

## The question

Powers of minus one take turns: minus, plus.

But here, the first THREE are minus!

Take each k from one to one hundred. Its sign is minus one to the power floor of root k.

Add up all one hundred signed numbers. What do you get?

The floor of a number is the greatest integer less than or equal to it.

Hi, I'm Vantee.

An even power of minus one is plus one. An odd power is minus one.

Let's test the number seven. Root seven is a bit more than two, so its floor is two.

Two is even, so seven gets a plus.

Our goal: find every sign, then add it all up.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Cut at the squares

Welcome back! For one, two and three, the floor is one. One is odd, so all three are minus.

At four, the root reaches two. So four through eight are all plus.

At nine, the root reaches three, and the signs flip to minus again.

So the sign flips only at a perfect square. Let's cut the list there.

Now let's add up a block. Nine to fifteen is seven numbers in a row.

Nine plus fifteen is twenty-four. So are ten plus fourteen, and eleven plus thirteen.

So the average is the middle number, twelve. Seven times twelve is eighty-four.

Every block works this way: how many numbers, times the middle one.

Block one is three times two, which is six. Block two is five times six, which is thirty.

Block number m starts at m squared. The next square is two times m, plus one, steps away, so that's how many numbers it has.

Its middle is m steps later: m squared plus m. That's m times the next number.

So block four is nine times twenty, one hundred eighty. Block five is eleven times thirty, three hundred thirty.

Next come five hundred forty-six, eight hundred forty, and one thousand two hundred twenty-four.

Block nine ends at ninety-nine. It adds to one thousand seven hundred ten.

Now the signs. Pair each minus block with the plus block after it.

Thirty minus six is twenty-four. One hundred eighty minus eighty-four is ninety-six.

The next two pairs give two hundred sixteen and three hundred eighty-four.

Those four pairs add to seven hundred twenty.

Block nine is minus, with no partner. Taking it away leaves negative nine hundred ninety.

One hundred is ten squared, so it starts block ten. Ten is even, so it gets a plus.

Add one hundred, and we get negative eight hundred ninety. The answer is B!

## Solution 2: Match the blocks

Here's a faster way. Line up the middles of block two and block three.

Each number sits under one that's six bigger. Five matches times six is thirty.

Nine and fifteen have no match. They add twenty-four more.

So block three is bigger by fifty-four. That's six times three squared!

Is that just luck? The block before block m has two times m, minus one, numbers, and each match is two times m bigger.

Now add the two ends of block m. It always comes to six m squared!

So pair two with three, four with five, six with seven, and eight with nine.

In every pair, the bigger block is the minus one. So each pair gives minus six times a square.

Block one is left alone. It gives minus six, and that's minus six times one squared.

One plus nine plus twenty-five plus forty-nine plus eighty-one is one hundred sixty-five.

Minus six times one hundred sixty-five is negative nine hundred ninety.

Then one hundred joins in with its plus. Negative eight hundred ninety again!

When would you pick this one? When there are many blocks, because you only add a few squares.

## Common traps

Now the traps. Choice A, negative nine hundred ninety, forgets the last number, one hundred.

Choice C, negative seven hundred ninety, is what you'd get if you added one hundred twice.

Choice D, seven hundred twenty, stops after four pairs. It leaves out eighty-one to one hundred.

Choice E, eight hundred ninety, has every sign backwards. Check the first number: one gets a minus.

## Your turn: a variant

Your turn! Same sign rule, but this time k stops at forty. What's the sum?

Pause the video and give it a try!

*(Pause and try it: 5 s countdown)*

Thirty-six is six squared. So blocks one to five are complete, up to thirty-five.

Match them up: block one alone, two with three, and four with five.

One plus nine plus twenty-five is thirty-five. Minus six times thirty-five is negative two hundred ten.

Six is even, so thirty-six to forty are plus. Five times thirty-eight is one hundred ninety.

Negative two hundred ten plus one hundred ninety is negative twenty!

## Recap

When the sign depends on the floor of a root, cut the list at the perfect squares.

Add in blocks, pair up neighbors, then check what's left at the end.

See you at the next one!
