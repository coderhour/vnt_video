# Pair 1 to 10 So Every Sum Is Prime | AMC 10 Counting

## The question

Ten dancers wear the numbers one to ten.

A pair can dance only if its two numbers add up to a prime.

The numbers one to ten are split into five pairs, so that the two numbers in each pair add up to a prime.

In how many ways can this be done? The order of the pairs does not matter.

Is it twelve, eighteen, twenty, twenty-four, or twenty-six?

Hi, I'm Vantee.

Two and three can dance, because they add up to five, a prime.

One way means all ten dancers have a partner at the same time.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Make a Grid

Welcome back! The smallest sum we can make is one plus two, and that's three.

Two is the only even prime, and it's too small. So every prime sum here is odd.

Odd plus odd is even, and even plus even is even. So each pair mixes an odd number with an even one.

Let's draw a grid. Odd numbers go down the side, and even numbers go across the top.

Each box holds a sum, an odd number from three to nineteen. Only nine and fifteen are not prime.

So cross out every nine and every fifteen. The open boxes are good pairs.

For one full dance, pick an open box in every row, and never use a column twice.

Rows five and seven have the fewest open boxes, only three each. Let's start with row five.

And look at rows three and nine. They match! Both allow two, four, eight and ten. Let's call them twins.

Case one: five dances with two. Now seven can take four, ten or six.

If seven takes four, who dances with six? The twins refuse it, so number one must.

The twins share eight and ten. They can swap, so that's two ways.

If seven takes ten, number one takes six again, and the twins share four and eight. Two more ways.

If seven takes six, number one refuses eight, so it picks four or ten. Then the twins swap. That's four ways.

Two plus two plus four makes eight ways.

Case two: five dances with six. Now seven takes four or ten.

Three even numbers are left. Number one refuses eight, so it picks one of the other two.

Then the twins swap, so that's four ways. Seven had two choices, so we get eight ways again!

Case three: five dances with eight. First, let seven take four or ten.

The twins refuse six, so number one takes it. Then the twins swap. Two ways each time, so four ways.

If seven takes six, then two, four and ten are left, and nobody left refuses any of them!

Three times two times one is six ways. Four plus six makes ten ways.

Eight plus eight plus ten is twenty-six ways. Choice E!

## Solution 2: Pickiest Goes First

Here's a faster count. Let the even numbers be picky too!

Read down the columns. Six refuses three and nine. Eight refuses one and seven.

Two refuses only seven. Four and ten refuse only five, so they can go last.

Say five dances with two. Then six picks one or seven, and eight picks three or nine.

Four and ten fill the last two spots in two ways. Two times two times two is eight.

Say five dances with six. Then eight picks three or nine. Two has three dancers left, but refuses seven.

So two has two choices, and then four and ten fill in. That's eight again.

Say five dances with eight. If six picks seven, nobody left refuses anybody. That's six ways.

If six picks one, then two still refuses seven. Two times two is four ways. That's ten in all.

Eight plus eight plus ten is twenty-six. It matches!

When would you pick this one? When both sides have picky numbers, like six and eight here.

## Common Traps

Now the traps. Choice D, twenty-four, is what you'd get if you guessed eight ways for the third case too.

Choice C, twenty, is what you'd get if you missed the six ways with five and eight, seven and six.

Choice B, eighteen, counts the open boxes in the grid. Those are good pairs, not full dances.

Choice A, twelve, is four times three. That only counts how the twins can choose. The others matter too!

## Your Turn: A Variant

Your turn! Split the numbers one to eight into four pairs, so that every pair adds up to a prime.

In how many ways can you do it?

Pause the video now, and find the pickiest number first!

*(Pause and try it: 5 s countdown)*

Seven and eight are the pickiest, with two choices each. Let's start with seven: it takes four or six.

If seven takes four, let number one take two. Then three refuses six, so it takes eight, and five takes six. One way.

Or let number one take six. Then three and five share two and eight. Two more ways, so three.

If seven takes six, let number one take two. Then five refuses four, so it takes eight, and three takes four. One way.

Or let number one take four. Then three and five share two and eight. That makes three ways again.

Three plus three is six ways!

## Recap

The big idea: a prime bigger than two is odd, so match odd numbers with even numbers.

Then let the pickiest number choose first, and count case by case.

Keep that pencil moving!
