# AMC 10 Core Strategy: Count with Restrictions

## The strategy

Three colors, ten squares, and no two neighbors may match. How many ways?

Don't list them. Build them!

Hi, I'm Vantee.

Today's strategy is counting with restrictions. It shows up again and again in contest problems.

## When to use it

Signal one: the question says next to each other, or never next to each other.

Signal two: someone is fussy. Words like only, must, or can't be first.

Signal three: one rule that repeats everywhere, like in every row, or for all neighbors.

## How it works

Step one: find the fussiest rule. A fussy person or seat gets placed first.

Step two: pick the tool. Must be together? Glue them into one block.

Must be apart? Line up the others first, then use the gaps between them.

Step three: go slot by slot, and multiply the choices.

Step four: check that no choice changes how many choices come next.

Let's try it. Three cats and two dogs, all different, line up. The dogs can't be next to each other.

The dogs must be apart, so line up the cats first. Three times two times one: six ways.

Three cats make four gaps: two between the cats, and one at each end.

The first dog picks any of the four gaps. The second dog picks one of the other three.

Different gaps means there's always a cat between them.

Six times four times three is seventy-two ways.

Why can we trust the multiplying? Whichever gap the first dog takes, the second dog still has three.

And each allowed line gets built exactly once: one order for the cats, one gap for each dog.

## Example 1: the car

Example one. Mom, Dad, Mia, Leo and Zoe ride in a car. Two seats in front, three in back.

Only Mom or Dad can drive, and Leo must sit in the back. How many ways can they sit?

The signal: only, and must. So, fussiest first!

The driver's seat: Mom or Dad. Two choices.

Next is Leo. He has three back seats. Three choices.

Nobody else has a rule. Three people, three seats: three times two times one, six ways.

Two times three times six is thirty-six ways.

What if Mia sat down before Leo? In the back, she leaves him two seats. In front, she leaves him three.

Now the count changes! Seat Leo first, and it's always three.

## Example 2: the parade

Example two is contest-style. Seven different floats drive in a line, one behind another.

The band float must be right next to the dragon, and also right next to the pirate ship.

The clown float can't be first or last. How many orders are possible?

Pause the video and try it.

*(Pause and try it: 5 s countdown)*

The signal: right next to. That means glue!

The band touches both, so it's in the middle. Dragon, band, ship, or ship, band, dragon: two ways.

Glue those three into one block. Now we line up five things: the block, and four single floats.

Who is the fussiest now? The clown. Not first, not last, so it has three spots out of five.

The other four things fill the other four spots: four times three times two times one, twenty-four ways.

Two times three times twenty-four is one hundred forty-four. The answer is B!

Choice A, seventy-two, forgets that the block can flip around.

C, two hundred forty, forgets the clown: two times all one hundred twenty orders of five things.

D, two hundred eighty-eight, flips the dragon and the ship separately. But they can't both be in front of the band.

E, four hundred thirty-two, allows all six orders inside the block. Then the band isn't always in the middle.

## Example 3: the grid

Example three is a challenge. Our grid has two rows and five columns. Color each square blue, orange or purple.

Squares that share a side never match, and this time, the middle column has no blue. How many colorings?

Pause the video and try it.

*(Pause and try it: 5 s countdown)*

The signals: one fussy column, and a rule that repeats everywhere.

Fussiest first: the middle column. It uses orange and purple, one of each. Two ways.

Say it's orange over purple. In the next column, the top square can be blue or purple.

If the top is blue, the bottom must be orange. One choice.

If the top is purple, the bottom can be blue or orange. Two choices.

One, or two? The count changes, so we can't multiply square by square.

So make the slot bigger: a whole column at once. One plus two is three ways.

And it's three every time! Each finished column has two different colors. Only the color names change.

Work outward from the middle. Four columns, three ways each: three to the fourth is eighty-one.

Two times eighty-one is one hundred sixty-two. The answer is C!

Choice A, thirty-two, gives each new column only two ways. It misses the swap: purple over orange, beside orange over purple.

B, eighty-one, forgets that the middle column can go two ways.

D, three hundred twenty-four, starts with two times two. That lets the two middle squares match.

E, four hundred eighty-six, answers our opening question. With no blue, the middle column has two ways, not six.

## Common traps

Three traps. Trap one: forgetting the gaps at the ends. With only the two inside gaps, you'd get twelve, not seventy-two.

Trap two: starting with the easy slot. Make an even three-digit number from the digits one to five, all different.

Start at the front, and the last digit could have two choices, one, or none.

Start with the last digit: two or four. Then four choices, then three. Twenty-four numbers!

Trap three: not all together isn't the same as all apart. These three dogs aren't all together, but two still touch.

Also, learn when NOT to use this. For at least one, it's often faster to count the opposite: that's complementary counting.

And if the two dogs look the same, their order doesn't matter. Just choose two of the four gaps: that's combinations.

## Pro tips

Three quick tips. For two dogs, glue checks gaps. Two dogs glued together: forty-eight lines. Apart: seventy-two.

Together, that's one hundred twenty, which is every line of five animals.

Tip two: count the orders allowed inside the block. With no rule, three things have six. Our band block had two.

Tip three: if the count keeps changing, try another order, or a bigger slot. Still changing? Split it into cases.

## Last video's challenge

Before we wrap up: last video's challenge!

x and y can trade places, so name the sum s and the product p. Then s plus p is five, and s squared minus two p is fourteen.

Put in five minus s for p: s squared plus two s is twenty-four. So s is four or minus six.

With minus six, p is eleven. But thirty-six is less than four times eleven, so x and y aren't real. The sum is four. The answer is D!

## Your challenge

Now here's your challenge!

Five adults and three children sit in a row of eight chairs. Mr. and Mrs. Lee, two of the adults, sit side by side. Each child has an adult on both sides. How many seatings?

Comment your letter below. I'll reveal the answer in the next video!

## Summary

To sum up. The signals: next to each other, a fussy person or seat, or a rule that repeats everywhere.

The steps: fussiest first. Glue what's together, use gaps for what's apart, and go slot by slot.

Then check that each count stays the same, whatever you picked before.

Don't list them, build them! Keep counting, and see you next time!
