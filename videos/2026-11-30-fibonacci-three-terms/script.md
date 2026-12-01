# 100 = 89 + 8 + 3. How Many Like It? | AMC 10-Style Level 5

## The question

Use these coins, never two neighbours. How many amounts up to one hundred take exactly three?

Hi, I'm Vantee.

Here's the list, up to eighty-nine.

Every positive integer is a sum of different numbers from this list, in exactly one way,

if no two of them are neighbours in the list.

For example, one hundred is eighty-nine plus eight plus three.

For how many integers from one to one hundred does this sum have exactly three terms?

Choice A: thirty-six. B: thirty-nine. C: forty-one. D: forty-three. E: forty-five.

Each list number is used at most once, and neighbours like five and eight can't team up.

Careful: one and two are neighbours too. So are two and three.

Each amount has only one way. So instead of counting amounts, we count picks of three numbers.

Three non-neighbours with a sum of one hundred or less. Each such pick is one amount.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by the biggest

Welcome back! Let's make a table, sorted by the biggest number in the pick.

If the biggest is five or less, there's no room for two smaller non-neighbours.

Biggest eight: its neighbour five is out, so the others come from one, two, three.

One and two are neighbours, and so are two and three. Only one and three work. One pick.

Biggest thirteen: the others come from one, two, three, five.

One and three, one and five, two and five. Three picks.

Next, the biggest is twenty-one: one and three, one and five, one and eight, two and five, two and eight, three and eight. Six picks.

One, three, six. See a pattern? Each time, the pool of smaller numbers grows by one.

The new number pairs with every older one except its neighbour.

So we add two, then three, then four, then five: one, three, six, ten, fifteen.

Biggest thirty-four gives ten picks. Biggest fifty-five gives fifteen.

Their sums are safe: the largest is fifty-five plus twenty-one plus eight, eighty-four.

Now the biggest is eighty-nine. The other two must add to eleven or less.

Fifty-five is its neighbour, and thirteen or more is too big. So the pool is one, two, three, five, eight.

The non-neighbour pairs are the same six as before. The biggest, three plus eight, makes eleven.

All six fit! And eighty-nine plus eight plus three is our example, one hundred.

Add the table: one plus three plus six plus ten plus fifteen plus six.

That makes…

Forty-one! Choice C.

## Solution 2: the spacer trick

Here's a faster way. Ask one question first: is eighty-nine used?

Without eighty-nine, the biggest sum is fifty-five plus twenty-one plus eight, eighty-four.

That's under one hundred, so EVERY pick of three non-neighbours works.

So we just count picks of three non-neighbours from nine numbers in a row.

Here's the trick. After each of the first two picks, there must be a gap.

Pull out one gap spot after each of them. Nine spots shrink to seven.

Now ANY three of the seven spots work. Put the gaps back, and you get a different pick each time.

Three from seven is seven times six times five, over six. That's thirty-five.

And look: one plus three plus six plus ten plus fifteen is thirty-five too!

Add the six picks with eighty-nine. Thirty-five plus six is forty-one again!

When would you pick this one? When almost every pick fits, count them all at once.

## Common traps

Choice A, thirty-six, is what you'd get if eighty-nine only counted the example, one hundred.

Choice E, forty-five, is what you'd get if eighty-nine took all ten pairs from one, two, three, five, eight.

That forgets the neighbour rule: four of those pairs are neighbours, like two and three.

Choices B and D, thirty-nine and forty-three, are just two away from forty-one.

Two missed picks, or two extra ones, land there. A tidy table keeps you safe.

## Your turn: up to sixty

Your turn! Same list, same rules.

For how many integers from one to sixty does the sum have exactly three terms?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Up to sixty: the answer

Eighty-nine is too big. So ask: is fifty-five used?

Without it, the biggest sum is thirty-four plus thirteen plus five, fifty-two. Under sixty, so all picks work.

Three non-neighbours from eight numbers: spacers shrink eight spots to six. Three from six is twenty.

With fifty-five, the other two add to five or less. Only one and three work.

Twenty plus one. The answer is twenty-one!

## Recap

When each amount has exactly one way, count the picks instead of the amounts.

Sort the picks by their biggest number, or squeeze out the gaps and count all at once.

Keep that pencil moving!
