# 4 Picks, No Neighbors: How Many Even Sums? | AMC 10 Counting

## The question

Four numbers, no two neighbors. Even sums and odd sums? Not half and half!

Here's the question. Four different numbers are chosen from one to sixteen.

No two of them are consecutive. How many such choices have an even sum?

Here are your five choices.

Hi, I'm Vantee.

Two, five, nine, fourteen works. No two sit side by side, and the sum is thirty, even.

But two, five, six, fourteen is out, because five and six are neighbors.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: squeeze, then count odds

Welcome back! The no-neighbor rule is a pain. Let's squeeze it away.

From smallest to biggest, take off zero, one, two and three.

Two, five, nine, fourteen becomes two, four, seven, eleven.

Each gap was at least two. It shrinks by one, so it's still at least one.

So the new numbers are still all different, and neighbors are fine now.

The biggest was at most sixteen, so now it's at most thirteen.

Going back, add zero, one, two and three. Three, four, eight, thirteen becomes three, five, ten, sixteen.

So each no-neighbor pick matches exactly one ordinary group of four from one to thirteen.

Does the squeeze change the sum? We took off zero plus one plus two plus three. That's six.

Six is even, so even stays even and odd stays odd. Thirty became twenty-four: still even!

So now we count groups of four from one to thirteen with an even sum.

One to thirteen has seven odd numbers and six even ones.

A sum is even when it has an even count of odd numbers: zero, two or four of them.

Zero odds: four of the six evens. In order, six times five times four times three.

Each group shows up in twenty-four orders: four times three times two times one. That gives fifteen.

Two odds: seven times six over two is twenty-one. Two evens: six times five over two is fifteen.

Twenty-one times fifteen is three hundred fifteen.

Four odds: seven times six times five times four, over twenty-four, is thirty-five.

Fifteen plus three hundred fifteen plus thirty-five is three hundred sixty-five! Choice C.

## Solution 2: partner swap

Here's a clever second way. Squeeze first, just like before.

Groups of four from one to thirteen: thirteen times twelve times eleven times ten, over twenty-four. Seven hundred fifteen!

Now give the numbers partners: one with two, three with four, up to eleven with twelve. Thirteen is alone.

Take two, three, four, nine. Find the first pair where we chose just one partner.

That's one and two: we have two, but not one. Swap two for its partner, one.

The sum drops by one, from eighteen to seventeen. Even flips to odd!

Swap back, and odd flips to even. Always use the first split pair, so the swap back undoes it.

So these groups come in couples: one even, one odd.

Which groups have no split pair? Only groups made of whole pairs, like one, two, seven, eight.

Thirteen can't join one: the other three numbers can't make whole pairs.

Two whole pairs out of six: six times five over two is fifteen groups.

Each pair adds to an odd number, and two odds make an even. So all fifteen are even!

Even sums beat odd sums by fifteen. Add fifteen to seven hundred fifteen, then halve.

Seven hundred thirty over two is three hundred sixty-five again! Choice C.

When would you pick this way? When you only need even versus odd, and the total is easy.

## Common traps

Choice A, three hundred fifty, counts the odd sums: seven hundred fifteen minus three hundred sixty-five.

Choice B, three hundred fifty-eight, is half of seven hundred fifteen, rounded up. But the even sums are ahead by fifteen!

Choice D, three hundred eighty-five, is what you'd get picking the all-even group from seven numbers, not six.

That makes thirty-five instead of fifteen, and the total grows by twenty.

Choice E, seven hundred fifteen, counts every pick, even sums and odd sums together.

## Your turn: three numbers

Your turn! Now choose three different numbers from one to eleven.

Again, no two are consecutive. How many choices have an even sum?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

## Three numbers: the answer

Squeeze: take off zero, one and two. Now it's any three numbers from one to nine.

But careful! We took off three in total. Three is odd, so even and odd swap!

An even sum before means an odd sum after. So count odd sums from one to nine.

One to nine has five odd numbers and four even ones.

One odd with two evens: five times six, which is thirty. Three odds: five times four times three over six, ten.

Thirty plus ten is forty! Forget the flip, and you'd count forty-four instead.

## Recap

The big idea: squeeze out the no-neighbor rule, then check what the squeeze did to the sum.

Take off an even total, and even stays even. Take off an odd total, and they swap!

Keep checking those sums, and see you at the next one!
