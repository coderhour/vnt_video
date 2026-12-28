# LCM and GCD, 45 Apart: Count the Pairs | AMC 10 GCD & LCM

## The question

Two numbers have an LCM and a GCD exactly forty-five apart. How many pairs do that?

Hi, I'm Vantee.

Here's the AMC 10-style question. Take two positive whole numbers, a and b, with a less than b.

For how many pairs is their least common multiple minus their greatest common divisor forty-five?

Choice A is six, B is eight, C is nine, D is ten, and E is eighteen.

GCD is another name for the GCF: the biggest number that goes into both a and b.

The LCM is the smallest number that both a and b go into.

Test ten and fifteen: the GCF is five, the LCM is thirty. Thirty minus five is twenty-five. Not a match.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: pull out the GCF

Welcome back! Call the GCF G. Then a is G times some number x, and b is G times some number y.

The leftovers, x and y, share no factor bigger than one, or the GCF would be bigger than G.

Look at ten and fifteen again. G is five, and the leftovers are two and three.

The leftovers share nothing, so the LCM needs both: G times x times y. Five times two times three is thirty.

So our LCM minus our GCF is G times x times y, take away one G. That has to be forty-five.

Pull out the G: it's G times a number that's one less than x times y. That makes forty-five.

So G goes into forty-five. It can only be one, three, five, nine, fifteen or forty-five.

If G is one, then x times y is one more than forty-five: forty-six.

Split it so nothing is shared: one and forty-six, or two and twenty-three. Those are our first pairs.

If G is three, forty-five over three is fifteen. One more makes sixteen, so x times y is sixteen.

Two and eight share a two, and four and four share a four. So only one and sixteen works.

Times three: three and forty-eight.

If G is five, forty-five over five is nine. One more makes ten: one and ten, or two and five.

Times five: five and fifty, or ten and twenty-five.

If G is nine, forty-five over nine is five. One more makes six: one and six, or two and three.

Times nine: nine and fifty-four, or eighteen and twenty-seven.

If G is fifteen, x times y is three plus one, four. Two and two share a two, so it's one and four.

Times fifteen: fifteen and sixty.

If G is forty-five, x times y is one plus one, two. So one and two: forty-five and ninety.

Two pairs, plus one, plus two, plus two, plus one, plus one. That makes…

Nine pairs! That's choice C.

## Solution 2: count prime blocks

Here's a second way to count the splits: prime blocks. Forty-six is two times twenty-three: two blocks.

Sixteen is two times two times two times two. All the twos stick together, so that's a single block.

Each block goes whole to x or whole to y. Break it up, and x and y would share that prime.

Two blocks with two homes each: four ways to place them.

But x is the smaller one, so swapping homes is the same pair. Four over two is two pairs.

Forty-six, ten and six each have two blocks, so two pairs each. That's six pairs.

Sixteen, four and two each have a single block, so one pair each. Six plus three makes nine again.

When would you pick this one? When the products have lots of factors to split.

## Common traps

Choice A, six, is what you'd get if you found one pair for each G. But forty-six, ten and six give two.

Choice B, eight, is what you'd get if you stopped at one and forty-six, and missed two and twenty-three.

Choice D, ten, is what you'd get if you let sixteen split into two and eight.

Times three, that's six and twenty-four. But their GCF is six, and twenty-four minus six is only eighteen.

Choice E, eighteen, is what you'd get if you counted every pair in both orders.

But the question says a is less than b, so each pair counts once.

## Your turn: a difference of 27

Your turn! Now the LCM minus the GCF is twenty-seven.

How many pairs of positive whole numbers work, with a less than b?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## A difference of 27: the answer

Now G goes into twenty-seven: one, three, nine or twenty-seven. So x times y is twenty-eight, ten, four or two.

Twenty-eight is four times seven, two blocks. So one and twenty-eight, or four and seven.

Ten splits as one and ten, or two and five. Times three: three and thirty, or six and fifteen.

Four is one block of twos: one and four. Times nine: nine and thirty-six.

Two gives twenty-seven and fifty-four. Two pairs, plus two, plus one, plus one makes…

Six pairs!

## Recap

The big idea: write both numbers as the GCF times leftovers that share nothing.

Then LCM minus GCF turns into a product, so you can try each factor.

Keep that pencil moving!
