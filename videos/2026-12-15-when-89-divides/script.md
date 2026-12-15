# 1, 4, 25, 169: When Does 89 Divide It?

## The question

A number machine prints one, then four, then keeps going.

Soon it's in the millions. When does eighty-nine divide it?

Hi, I'm Vantee.

Here's the question. Term one is one, and term two is four.

Each next term is seven times the term before, minus the one before that, minus two.

For how many n from one to one hundred is term n divisible by eighty-nine?

Choice A: five. B: eight. C: nine. D: ten. E: eleven.

Let's build a few terms. Seven times four, minus one, minus two, is twenty-five.

Next, seven times twenty-five, minus four, minus two, is one hundred sixty-nine.

These grow fast, and we need a hundred of them. We can't write them all out!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: A remainder table

Welcome back! We only need remainders by eighty-nine, so keep just those, with the same rule.

One hundred sixty-nine minus eighty-nine is eighty. So term four leaves eighty.

Term five: seven times eighty, minus twenty-five, minus two. That's five hundred thirty-three.

Take away five eighty-nines, which is four hundred forty-five. Eighty-eight is left.

Term six: seven times eighty-eight, minus eighty, minus two. That's five hundred thirty-four.

And five hundred thirty-four is six times eighty-nine. Remainder zero! Term six works.

Term seven: seven times zero, minus eighty-eight, minus two, is minus ninety.

Add two eighty-nines to make it positive. Eighty-eight again!

The same steps give eighty, twenty-five, four, and one.

Then term twelve is one, and term thirteen is four. That's how we started!

Each term only needs the two before it. So from here, everything repeats.

The remainders repeat every eleven terms.

Zero shows up at term six, then every eleven terms after that.

Six, seventeen, twenty-eight, thirty-nine, fifty, sixty-one, seventy-two, eighty-three, ninety-four.

The next one would be one hundred five. That's past one hundred.

That's nine values. The answer is C, nine!

## Solution 2: Hidden Fibonacci squares

Now a second view. Look at the real terms: one, four, twenty-five, one hundred sixty-nine.

They're all perfect squares! One squared, two squared, five squared, thirteen squared.

The next term is one thousand one hundred fifty-six, which is thirty-four squared.

One, two, five, thirteen, thirty-four. Have you seen those before?

They're Fibonacci numbers, where each number is the sum of the two before.

One, one, two, three, five, eight, thirteen, twenty-one, thirty-four, fifty-five, eighty-nine.

Our list uses every other one: places one, three, five, and so on.

This pattern holds for every term. Term six is eighty-nine squared, our zero from before!

Eighty-nine is prime, so it divides a square only when it divides the number multiplied by itself.

So which Fibonacci numbers are multiples of eighty-nine? Use remainders again.

Place eleven is eighty-nine, remainder zero. Place twelve is one hundred forty-four, remainder fifty-five.

From zero and fifty-five, the remainders add up like zero and one, just fifty-five times bigger.

Zero and one take eleven places to reach the next zero. So the same happens here.

Multiples of eighty-nine sit at every eleventh place: eleven, twenty-two, thirty-three, and so on.

Our terms use only odd places, up to place one hundred ninety-nine.

The odd multiples of eleven: eleven, thirty-three, fifty-five, seventy-seven, ninety-nine.

Then one hundred twenty-one, one hundred forty-three, one hundred sixty-five, one hundred eighty-seven.

Nine places, so nine terms. Same answer!

When would you pick this one? When the first few terms look like a famous list.

## Common traps

Now the traps. Ten is what you'd get if you saw remainder one come back at term eleven.

That looks like a gap of ten. But a repeat needs one, then four, and that starts at term twelve.

Five is what you'd get from a gap of twenty-two. That's the gap in Fibonacci places, not in terms.

Eight is what you'd get if you stopped at one hundred sixty-five and forgot one hundred eighty-seven.

And eleven is what you'd get if you answered with the gap instead of counting the terms.

## Your turn: a variant

Your turn! Same list. For how many n from one to fifty is term n divisible by thirteen?

Comment your answer, then pause and give it a go!

*(Pause and try it: 5 s countdown)*

Remainders by thirteen: one, four, twelve, zero, twelve, four, one, then one, four again.

So they repeat every seven terms, with zero at term four.

Four, eleven, eighteen, twenty-five, thirty-two, thirty-nine, forty-six. Seven values!

## Recap

Recap: when the terms explode, keep only the remainders, and watch for a repeat.

Or spot a famous list hiding inside, like squares of Fibonacci numbers.

Keep that pencil moving!
