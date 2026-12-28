# Color a Hexagon's 6 Triangles | AMC 8-Style Level 5

## The question

Red, blue or green: color this hexagon so that neighbors never match.

Hi, I'm Vantee.

Here's today's AMC 8-style puzzle. Lines from the center cut a hexagon into six triangles.

Each triangle is red, blue or green. Regions that share a border must be different colors.

Regions that meet at only one point may be the same color. And not every color has to be used.

How many colorings are there? Forty-eight, sixty-four, sixty-six, ninety-six, or one hundred ninety-two?

Let's number the triangles one to six, going around. Each one shares a border with two others.

And triangle six sits right next to triangle one, too.

The hexagon stays still, so colorings that only match after a turn count separately.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: odd triangles first

Let's color triangles one, three and five first. They only meet at the center point, so they may match.

Then triangle two sits between one and three, four between three and five, and six between five and one.

Case one: all three odd triangles are the same color. That's three ways.

Then each even triangle sits between two matching colors, so it has two colors to pick from.

Three times two times two times two makes twenty-four.

Case two: the odd triangles use exactly two colors.

Repeated color: three ways. Other color: two. Which odd triangle gets it: three. That's eighteen.

Now one even triangle sits between matching colors: two choices. The other two have just one each.

Eighteen times two is thirty-six.

Case three: all three odd triangles differ. That's three times two times one, six ways.

Every even triangle is stuck between two different colors, so it has one choice. Still six.

Add up the cases: twenty-four plus thirty-six plus six. That gives…

Sixty-six! That's choice C.

## Solution 2: cut the hexagon open

Here's another way. Cut between triangles six and one, and unroll the hexagon into a row.

Triangle one has three choices, and each next one has two choices. Three times two to the fifth is ninety-six rows.

But in some rows, triangles six and one match. In the hexagon, they share a border. Not allowed!

How many? Glue the two matching triangles into one. That leaves a ring of five triangles!

So a ring of six equals a row of six, minus a ring of five.

Start small. Three triangles in a ring all touch, so three times two times one, six ways.

Ring of four: a row of four is three times two cubed, twenty-four. Minus six, that's eighteen.

Ring of five: a row of five is three times two to the fourth, forty-eight. Minus eighteen, that's thirty.

Ring of six: ninety-six minus thirty is…

Sixty-six again!

When would you pick this one? For more triangles, or an odd number, where cases get messy.

## Common traps

Now the traps. Choice D, ninety-six, treats the ring as a row, so triangle six could match triangle one.

Choice E, one hundred ninety-two, is what you'd get if you doubled once too often: three times two to the sixth.

Choice B, sixty-four: that's what you'd get if every triangle had two choices, even triangle one.

Choice A, forty-eight: that's what you'd get if the last triangle always had only one choice.

But triangle six has two choices whenever triangles one and five match.

## Your turn: seven triangles

Your turn! Now a shape with seven sides is cut into seven triangles, all meeting at its center.

Same three colors, same border rule. How many colorings are there?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Seven triangles: the answer

Seven is odd, so triangles seven and one are both odd, and they touch. Odds first gets messy.

So cut it open. A row of seven is three times two to the sixth, one hundred ninety-two.

Rows with matching ends glue into a ring of six. We just counted those: sixty-six.

One hundred ninety-two minus sixty-six is…

One hundred twenty-six colorings!

## Recap

Big idea: a ring is a row whose ends touch. Count the rows, then drop those with matching ends.

Now draw a hexagon and try a coloring yourself. May your neighbors never clash!
