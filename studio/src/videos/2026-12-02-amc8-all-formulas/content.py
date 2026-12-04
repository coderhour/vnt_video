"""Single source for "Every AMC 8 Formula in One Video" (EN) and its Chinese cut (-zh).

python3 content.py  -> writes narration.json here and in ../2026-12-02-amc8-all-formulas-zh/

Each formula = 3 scenes:
  fNN       card: formula big + when to use       (chapter "N. Name")
  fNN-ex    one quick example: question, answer   (data.rows = working on screen, data.answer = the chip)
  fNN-trap  the trap: wrong move in red + why     (data.wrong = the red row, data.right = the fix)
Data is per language (text) + shared (TeX). Numbers are checked in verify.py (same folder).
Chinese: write digits in the caption text; numbers >= 100 are spoken as Chinese numerals (to_zh_say), and the
narration.json "captions" map shows the digit form on screen.
"""
import json
import re
from pathlib import Path

HERE = Path(__file__).parent
SLUG = '2026-12-02-amc8-all-formulas'

GROUPS = {
    'alg': ('Numbers & Algebra', '数与代数'),
    'geo': ('Geometry', '几何'),
    'cnt': ('Counting & Probability', '计数与概率'),
    'nt': ('Number Theory', '数论'),
}

# lesson = the full Core Formula video (its frame is shown beside the card; zh cut uses <lesson>-zh when it exists)
F = []


def f(key, group, lesson, name, tex, card, ex, trap):
    F.append(dict(key=key, group=group, lesson=lesson, name=name, tex=tex, card=card, ex=ex, trap=trap))


# card = {'en': [line, line], 'zh': [...], 'when_en', 'when_zh'}
# ex   = {'en': [question, answer], 'zh': [...], 'q_en', 'q_zh' (question text on screen), 'rows': [tex], 'answer': tex}
# trap = {'en': [...], 'zh': [...], 'wrong': tex (red), 'right': tex (green fix) or None, 'why_en', 'why_zh',
#         optional 'q_en', 'q_zh': the trap's own question on screen, when it isn't the example's question}

# ───────────────────────────── Numbers & Algebra ─────────────────────────────
f('percent', 'alg', '2026-11-11-percent-change', ('Percent change', '百分比变化'),
  [r'\text{new} = \text{old}\times\left(1 \pm \dfrac{p}{100}\right)'],
  dict(en=['Percent change. Up p percent means times one plus p over one hundred. Down means times one minus.',
           'Two changes in a row? Multiply them, each on the amount right before it.'],
       zh=['百分比变化。增加百分之p，就是乘以1加百分之p；减少百分之p，就是乘以1减百分之p。',
           '连续变化两次？把两次相乘，每次都以变化前的数量为准。'],
       when_en='Changes in a row multiply', when_zh='连续变化要相乘'),
  dict(en=['A game costs one hundred dollars. First it goes up twenty-five percent, then down twenty percent. What does it cost now?',
           'Up twenty-five percent is times five over four: one hundred twenty-five. Down twenty percent is times four over five: back to one hundred!'],
       zh=['一款100元的游戏，先涨价25%，再降价20%。现在多少钱？',
           '涨25%是乘以四分之五：125元。降20%是乘以五分之四：又回到100元！'],
       q_en='$100 game: up 25%, then down 20%. New price?', q_zh='100元的游戏：先涨25%，再降20%。现价？',
       rows=[r'100\times\dfrac{5}{4} = 125', r'125\times\dfrac{4}{5} = 100'], answer=r'\$100'),
  dict(en=['Trap: adding the percents. Up twenty-five, down twenty, is up five percent: one hundred five. Wrong!'],
       zh=['陷阱：把百分比直接相加。涨25%、降20%，算成涨5%，得到105元。错！'],
       wrong=r'+25\% - 20\% = +5\% \;\Rightarrow\; 105', right=r'\times\dfrac{5}{4}\times\dfrac{4}{5} = \times 1',
       why_en='Percents multiply, they don\'t add', why_zh='百分比要相乘，不能相加'))

f('ratio', 'alg', '2026-11-11-ratio-parts', ('Ratio', '比例'),
  [r'a:b = m:n', r'a = \dfrac{m}{m+n}\times\text{total}'],
  dict(en=['Ratios. If a to b is m to n, split the total into m plus n equal blocks.',
           'Then a gets m blocks, and b gets n blocks.'],
       zh=['比例。如果a比b等于m比n，就把总数平均分成m加n份。', 'a占m份，b占n份。'],
       when_en='Draw the blocks', when_zh='画出份数'),
  dict(en=['Red and blue marbles are in the ratio two to five. There are thirty-five marbles. How many are blue?',
           'Two plus five is seven blocks. Thirty-five over seven is five per block. Blue is five blocks: twenty-five!'],
       zh=['红球和蓝球的比是2比5，一共35个球。蓝球有几个？',
           '2加5是7份。35除以7，每份5个。蓝色的球占5份：25个！'],
       q_en='Red : blue = 2 : 5, 35 marbles. Blue?', q_zh='红 : 蓝 = 2 : 5，共35个。蓝球？',
       rows=[r'2 + 5 = 7 \text{ blocks}', r'35 \div 7 = 5', r'5\times 5 = 25'], answer='25'),
  dict(en=['Trap: two over five of thirty-five is fourteen. Wrong! Two over five compares red to blue, not red to all.'],
       zh=['陷阱：35的五分之二是14。错！五分之二是红比蓝，不是红球占总数的几分之几。'],
       wrong=r'\dfrac{2}{5}\times 35 = 14', right=r'\text{red} = \dfrac{2}{7}\times 35 = 10',
       why_en='Out of the whole: m over m + n', why_zh='占总数：m除以(m+n)'))

f('mean', 'alg', '2026-11-11-mean-sum', ('Mean and sum', '平均数与总和'),
  [r'\text{sum} = \text{mean}\times\text{count}'],
  dict(en=['Mean and sum. The sum equals the mean times the count.',
           'See an average? Turn it into a sum first.'],
       zh=['平均数与总和。总和等于平均数乘以个数。', '看到平均数？先把它变成总和。'],
       when_en='Average? Find the sum', when_zh='看到平均，先求总和'),
  dict(en=['Four tests average eighty. What score on test five makes the average eighty-two?',
           'Four times eighty is three hundred twenty. Five times eighty-two is four hundred ten. So you need ninety!'],
       zh=['4次考试平均80分。第5次考几分，平均分才能变成82分？',
           '4乘80是320。5乘82是410。所以要考90分！'],
       q_en='4 tests average 80. Test 5 = ? for an 82 average', q_zh='4次平均80分，第5次考几分平均变82？',
       rows=[r'4\times 80 = 320', r'5\times 82 = 410', r'410 - 320 = 90'], answer='90'),
  dict(en=['Trap: averaging two averages. Three kids average ten, and two kids average twenty. The mean of all five is NOT fifteen.',
           'Find the sums. Thirty plus forty is seventy. Over five kids: fourteen.'],
       zh=['陷阱：把两个平均数再平均。3个孩子平均10，2个孩子平均20，5个人的平均数不是15。',
           '先求总和：30加40等于70，除以5个人：14。'],
       q_en='3 kids average 10, 2 kids average 20. Average of all 5?', q_zh='3个孩子平均10，2个孩子平均20。5人平均？',
       wrong=r'\dfrac{10 + 20}{2} = 15', right=r'\dfrac{3\times 10 + 2\times 20}{5} = 14',
       why_en='Add totals, not averages', why_zh='人数相同才能直接平均'))

f('rate', 'alg', '2026-11-11-distance-rate-time', ('Distance, rate, time', '路程、速度、时间'),
  [r'd = r\times t', r'\text{average speed} = \dfrac{\text{total distance}}{\text{total time}}'],
  dict(en=['Distance equals rate times time.',
           'Average speed is total distance over total time. Never the average of the speeds.'],
       zh=['路程等于速度乘以时间。', '平均速度等于总路程除以总时间，不是速度的平均数。'],
       when_en='Total distance ÷ total time', when_zh='总路程 ÷ 总时间'),
  dict(en=['You bike twelve miles at twelve miles per hour, then twelve miles back at six. What is your average speed?',
           'There takes one hour. Back takes two hours. Twenty-four miles in three hours: eight miles per hour!'],
       zh=['你以时速12英里骑车12英里，再以时速6英里骑回来。平均速度是多少？',
           '去程1小时，回程2小时。3小时骑了24英里：时速8英里！'],
       q_en='12 mi at 12 mph, back at 6 mph. Average speed?', q_zh='12英里，去程时速12，回程时速6。平均速度？',
       rows=[r'12\div 12 = 1\text{ h}', r'12\div 6 = 2\text{ h}', r'24\div 3 = 8'], answer=r'8\text{ mph}'),
  dict(en=['Trap: averaging the speeds. Twelve and six average to nine. Wrong! The slow part takes longer, so it counts more.'],
       zh=['陷阱：把两个速度平均。12和6的平均是9。错！慢的那段用时更长，所以占的分量更大。'],
       wrong=r'\dfrac{12 + 6}{2} = 9', right=r'\dfrac{24}{3} = 8',
       why_en='The slow part lasts longer', why_zh='慢的那段用时更长'))

f('exponents', 'alg', '2026-11-19-laws-of-exponents', ('Laws of exponents', '指数运算法则'),
  [r'a^m\cdot a^n = a^{m+n}', r'(a^m)^n = a^{mn}', r'a^0 = 1'],
  dict(en=['Laws of exponents. Same base multiplied: add the exponents. A power of a power: multiply the exponents.',
           'And any nonzero number to the power zero is one.'],
       zh=['指数运算法则。同底数相乘，指数相加；幂的乘方，指数相乘。', '任何不为0的数的0次方都等于1。'],
       when_en='Same base first', when_zh='先化成同底数'),
  dict(en=['Write two cubed, times four squared, as a power of two.',
           'Four is two squared, so four squared is two to the fourth. Two cubed times two to the fourth is two to the seventh!'],
       zh=['把2的3次方乘以4的2次方，写成2的几次方？',
           '4是2的平方，所以4的平方是2的4次方。2的3次方乘2的4次方，等于2的7次方！'],
       q_en=r'Write $2^3\cdot 4^2$ as a power of 2', q_zh=r'把 $2^3\cdot 4^2$ 写成2的几次方？',
       rows=[r'4^2 = (2^2)^2 = 2^4', r'2^3\cdot 2^4 = 2^{3+4}'], answer=r'2^7'),
  dict(en=['Trap: multiplying the exponents. Two cubed times two to the fourth is NOT two to the twelfth. Same base, multiply? Add the exponents.'],
       zh=['陷阱：把指数相乘。2的3次方乘2的4次方，不是2的12次方。同底数相乘，指数要相加。'],
       wrong=r'2^3\cdot 2^4 = 2^{12}', right=r'2^3\cdot 2^4 = 2^{7}',
       why_en='Multiply → add the exponents', why_zh='同底相乘 → 指数相加'))

f('repeating', 'alg', '2026-11-19-repeating-decimals', ('Repeating decimals', '循环小数'),
  [r'0.\overline{a} = \dfrac{a}{9}', r'0.\overline{ab} = \dfrac{ab}{99}'],
  dict(en=['Repeating decimals. One repeating digit goes over nine.',
           'A two-digit block repeating forever goes over ninety-nine.'],
       zh=['循环小数。一位数字循环，就写成它除以9。', '两位数字一起循环，就写成它除以99。'],
       when_en='One 9 per repeating digit', when_zh='循环几位，分母就几个9'),
  dict(en=['Write zero point three six three six, going on forever, as a fraction.',
           'Thirty-six over ninety-nine. Divide both by nine: four over eleven!'],
       zh=['把循环小数0.3636写成分数。', '99分之36，上下同时除以9，等于11分之4！'],
       q_en=r'$0.\overline{36}$ as a fraction?', q_zh=r'$0.\overline{36}$ 写成分数？',
       rows=[r'0.\overline{36} = \dfrac{36}{99}', r'= \dfrac{36\div 9}{99\div 9}'], answer=r'\dfrac{4}{11}'),
  dict(en=['Trap: thirty-six over one hundred is zero point three six, which stops. A repeating block goes over nines.'],
       zh=['陷阱：36除以100是0.36，它不循环。循环的部分要除以9、99。'],
       wrong=r'0.\overline{36} = \dfrac{36}{100}', right=r'\dfrac{36}{100} = 0.36\ \text{(stops)}',
       why_en='Repeating → nines, not tens', why_zh='循环 → 分母用9，不用10'))

f('place-value', 'alg', '2026-11-19-place-value-digits', ('Place value', '位值原理'),
  [r'\overline{ab} = 10a + b', r'\overline{ba} - \overline{ab} = 9(b - a)'],
  dict(en=['Place value. A two-digit number with digits a and b is ten a plus b.',
           'So flipping its digits changes it by nine times the difference of the digits.'],
       zh=['位值原理。十位是a、个位是b的两位数，等于10a加b。', '所以把两个数字对调，差是9乘以两个数字的差。'],
       when_en='Digits → 10a + b', when_zh='数字 → 10a + b'),
  dict(en=['Flip a two-digit number, and it grows by thirty-six. How far apart are its two digits?',
           'Nine times the gap is thirty-six, so the digits differ by four. Like fifteen and fifty-one!'],
       zh=['把一个两位数的两个数字对调，它变大了36。两个数字相差多少？',
           '9乘以差等于36，所以两个数字相差4。比如15和51！'],
       q_en='Flip the digits: the number grows by 36. Digit gap?', q_zh='对调两个数字，数变大36。数字相差几？',
       rows=[r'9(b - a) = 36', r'b - a = 4', r'51 - 15 = 36\ \checkmark'], answer='4'),
  dict(en=['Trap: reading a b as a times b. Fifteen is not one times five. Digits a b mean ten a plus b.'],
       zh=['陷阱：把ab当成a乘b。15不是1乘5。数字ab表示10a加b。'],
       wrong=r'\overline{ab} = a\times b', right=r'\overline{ab} = 10a + b',
       why_en='Each place is worth ten times more', why_zh='每一位都比右边大10倍'))

f('arith-series', 'alg', '2026-11-12-arithmetic-series', ('Arithmetic sequences', '等差数列'),
  [r'a_n = a_1 + (n-1)d', r'S = \dfrac{n\,(a_1 + a_n)}{2}'],
  dict(en=['Arithmetic sequences. The nth term is the first term, plus n minus one steps.',
           'The sum is the number of terms, times first plus last, over two.'],
       zh=['等差数列。第n项等于首项，加上n减1个公差。', '求和：项数乘以首项加末项的和，再除以2。'],
       when_en='Count the terms first', when_zh='先数清项数'),
  dict(en=['Add up the odd numbers from one to thirty-nine.',
           'Take thirty-nine minus one, divide by two, then add one: twenty terms. Twenty times forty, divided by two: four hundred!'],
       zh=['求1到39所有奇数的和。', '39减1，除以2，再加1：一共20项。20乘40，除以2：400！'],
       q_en='1 + 3 + 5 + … + 39 = ?', q_zh='1 + 3 + 5 + … + 39 = ?',
       rows=[r'n = \dfrac{39 - 1}{2} + 1 = 20', r'S = \dfrac{20\times(1 + 39)}{2}'], answer='400'),
  dict(en=['Trap: thirty-nine minus one is thirty-eight, divided by two is nineteen. Add one! The first term counts too.'],
       zh=['陷阱：39减1再除以2，是19。还要加1！第一项也要算上。'],
       wrong=r'n = \dfrac{39 - 1}{2} = 19', right=r'n = 19 + 1 = 20',
       why_en='Gaps + 1 = terms', why_zh='间隔数 + 1 = 项数'))

# ───────────────────────────── Geometry ─────────────────────────────
f('angle-sums', 'geo', '2026-11-12-angle-sums', ('Angle sums', '内角和'),
  [r'\text{triangle: } 180^\circ', r'n\text{-gon: } (n-2)\times 180^\circ', r'\text{outside angles: } 360^\circ'],
  dict(en=['Angle sums. A triangle\'s angles add to one hundred eighty. For an n-sided polygon, the angles add to n minus two, times one hundred eighty.',
           'The outside angles of any convex polygon add to three hundred sixty.'],
       zh=['内角和。三角形内角和180度；n边形的内角和是n减2，乘以180度。', '任何凸多边形的外角和都是360度。'],
       when_en='n − 2 triangles inside', when_zh='能分成n−2个三角形'),
  dict(en=['Each inside angle of a regular octagon is how many degrees?',
           'Eight minus two is six. Six times one hundred eighty is one thousand eighty. Over eight: one hundred thirty-five!'],
       zh=['正八边形的每个内角是多少度？', '8减2是6。6乘180是1080。再除以8：135度！'],
       q_en='Each angle of a regular octagon?', q_zh='正八边形每个内角？',
       rows=[r'(8 - 2)\times 180^\circ = 1080^\circ', r'1080^\circ\div 8'], answer=r'135^\circ'),
  dict(en=['Trap: n times one hundred eighty. That would make each angle one hundred eighty: a straight line! It\'s n minus two triangles.'],
       zh=['陷阱：用n乘180。那每个角都是180度，成一条直线了！是n减2个三角形。'],
       wrong=r'8\times 180^\circ \div 8 = 180^\circ', right=r'(8-2)\times 180^\circ\div 8 = 135^\circ',
       why_en='Fan out triangles from one corner', why_zh='从一个顶点出发分三角形'))

f('parallel', 'geo', '2026-11-19-parallel-lines-angles', ('Parallel lines and angles', '平行线与角'),
  [r'\text{same-looking angles are equal}', r'\text{small} + \text{big} = 180^\circ'],
  dict(en=['Parallel lines. A line crossing two parallel lines makes only two angle sizes.',
           'Angles that look alike are equal. A small one and a big one add to one hundred eighty.'],
       zh=['平行线。一条直线穿过两条平行线，只会形成两种大小的角。', '看起来一样的角相等；一个小角加一个大角等于180度。'],
       when_en='Two sizes only', when_zh='只有两种大小'),
  dict(en=['One angle is seventy degrees. What is the angle on the same side, between the parallel lines?',
           'One is small and one is big, so they add to one hundred eighty. One hundred eighty minus seventy: one hundred ten!'],
       zh=['一个角是70度。在两条平行线之间、同一边的那个角是多少度？', '一个小角，一个大角，加起来是180度。180减70：110度！'],
       q_en='One angle is 70°. The same-side inside angle?', q_zh='一个角70度，同旁内角是多少？',
       rows=[r'70^\circ + x = 180^\circ'], answer=r'110^\circ'),
  dict(en=['Trap: no parallel lines, no rule. Look for the parallel marks before you match any angles.'],
       zh=['陷阱：没有平行线，这个规律就不成立。先找平行标记，再去对应角。'],
       wrong=r'\text{not parallel} \Rightarrow \text{equal?}', right=None,
       why_en='Check for parallel marks first', why_zh='先确认是平行线'))

f('triangle-area', 'geo', '2026-11-11-triangle-area', ('Triangle area', '三角形面积'),
  [r'A = \dfrac{1}{2}\,b\,h'],
  dict(en=['Triangle area. One half, times base, times height.',
           'The height meets the base at a right angle. It can even land outside the triangle.'],
       zh=['三角形面积。二分之一，乘底，乘高。', '高要和底垂直，甚至可以落在三角形外面。'],
       when_en='Height ⟂ base', when_zh='高 ⟂ 底'),
  dict(en=['A triangle has base eight. Its top corner is five units up, past the right end of the base. What is its area?',
           'The height still counts, even outside. One half, times eight, times five: twenty!'],
       zh=['一个三角形底是8，顶点在底的右端外侧，高5。面积是多少？', '高落在外面也照样算。二分之一乘8乘5：20！'],
       q_en='Base 8, top corner 5 up, past the end. Area?', q_zh='底8，顶点在外侧，高5。面积？',
       rows=[r'\dfrac{1}{2}\times 8\times 5'], answer='20'),
  dict(en=['The trap is using a slanted side as the height. The height must stand straight up from the base, at a right angle.'],
       zh=['陷阱：把斜边当成高。高必须垂直于底。'],
       wrong=r'h = \text{slanted side}', right=r'h \perp b',
       why_en='Height meets base at 90°', why_zh='高和底成90度'))

f('trapezoid', 'geo', '2026-11-12-trapezoid-area', ('Trapezoid area', '梯形面积'),
  [r'A = \dfrac{1}{2}\,(b_1 + b_2)\,h', r'\text{parallelogram: } A = b\,h'],
  dict(en=['Trapezoid area. Average the two parallel sides, then multiply by the height.',
           'A parallelogram is just base times height.'],
       zh=['梯形面积。上底加下底，除以2，再乘以高。', '平行四边形就是底乘高。'],
       when_en='Average the parallel sides', when_zh='上下底取平均'),
  dict(en=['A trapezoid has parallel sides six and ten, and height five. What is its area?',
           'Six plus ten is sixteen. Half of that is eight. Eight times five: forty!'],
       zh=['一个梯形的上底6，下底10，高5。面积是多少？', '6加10是16，一半是8。8乘5：40！'],
       q_en='Parallel sides 6 and 10, height 5. Area?', q_zh='上底6，下底10，高5。面积？',
       rows=[r'\dfrac{6 + 10}{2} = 8', r'8\times 5'], answer='40'),
  dict(en=['Trap: forgetting the half gives eighty. Two copies of a trapezoid make one parallelogram, so one is half.'],
       zh=['陷阱：忘了除以2，就得到80。两个梯形拼成一个平行四边形，所以一个梯形是一半。'],
       wrong=r'(6 + 10)\times 5 = 80', right=r'\dfrac{1}{2}\times 80 = 40',
       why_en='Two trapezoids = one parallelogram', why_zh='两个梯形 = 一个平行四边形'))

f('pythagorean', 'geo', '2026-11-11-pythagorean-theorem', ('Pythagorean theorem', '勾股定理'),
  [r'a^2 + b^2 = c^2', r'(3,4,5)\quad(5,12,13)\quad(8,15,17)'],
  dict(en=['The Pythagorean theorem. In a right triangle, a squared plus b squared equals c squared.',
           'Learn the famous triples: three four five, five twelve thirteen, and eight fifteen seventeen.'],
       zh=['勾股定理。直角三角形中，a的平方加b的平方等于c的平方。', '记住常见勾股数：3、4、5，5、12、13，还有8、15、17。'],
       when_en='Right triangles only', when_zh='只用于直角三角形'),
  dict(en=['A rectangle is nine by twelve. How long is its diagonal?',
           'Nine, twelve is three, four, times three. So the diagonal is five times three: fifteen!'],
       zh=['一个长方形长12、宽9。对角线有多长？', '9和12是3和4的3倍。所以对角线是5的3倍：15！'],
       q_en='A 9 by 12 rectangle. Diagonal?', q_zh='9 × 12 的长方形，对角线？',
       rows=[r'(9, 12, ?) = (3, 4, 5)\times 3', r'9^2 + 12^2 = 225 = 15^2'], answer='15'),
  dict(en=['Trap: adding to a triple. Four, five, six is NOT a right triangle. Triples scale by multiplying, never by adding.'],
       zh=['陷阱：给勾股数加同一个数。4、5、6不是直角三角形。勾股数只能同乘，不能同加。'],
       wrong=r'4^2 + 5^2 = 41 \ne 6^2', right=r'(6, 8, 10) = (3, 4, 5)\times 2',
       why_en='Multiply, don\'t add', why_zh='同乘可以，同加不行'))

f('circle', 'geo', '2026-11-12-circle-area-circumference', ('Circle area and circumference', '圆的面积和周长'),
  [r'A = \pi r^2', r'C = 2\pi r', r'\text{ring: } \pi\,(R^2 - r^2)'],
  dict(en=['Circles. Area is pi r squared. Circumference is two pi r.',
           'A ring is pi times the big radius squared, minus the small radius squared.'],
       zh=['圆。面积是π乘半径的平方，周长是2乘π乘半径。', '圆环面积是π乘以大半径的平方减小半径的平方。'],
       when_en='Radius, not diameter', when_zh='用半径，不是直径'),
  dict(en=['A circle has circumference ten pi. What is its area?',
           'Two pi r is ten pi, so r is five. The area is pi times five squared: twenty-five pi!'],
       zh=['一个圆的周长是10π。它的面积是多少？', '2πr等于10π，所以r是5。面积是π乘5的平方：25π！'],
       q_en=r'Circumference $10\pi$. Area?', q_zh=r'周长 $10\pi$，面积？',
       rows=[r'2\pi r = 10\pi \Rightarrow r = 5', r'\pi\times 5^2'], answer=r'25\pi'),
  dict(en=['Trap: the diameter as r. Use ten as r, and you get one hundred pi: four times too much. Cut it in half first!'],
       zh=['陷阱：把直径当半径。用10当r，就得到100π，大了4倍！先除以2。'],
       wrong=r'\pi\times 10^2 = 100\pi', right=r'\pi\times 5^2 = 25\pi',
       why_en='r = d ÷ 2', why_zh='r = d ÷ 2'))

f('sectors', 'geo', '2026-11-12-arcs-and-sectors', ('Arcs and sectors', '弧长与扇形'),
  [r'\text{arc} = \dfrac{\theta}{360}\cdot 2\pi r', r'\text{sector} = \dfrac{\theta}{360}\cdot \pi r^2'],
  dict(en=['Arcs and sectors. A slice with angle theta is theta over three hundred sixty of the whole circle.',
           'So the arc is that fraction of two pi r, and the sector is that fraction of pi r squared.'],
       zh=['弧长与扇形。圆心角的度数除以360，就是这一块占整个圆的几分之几。', '弧长就是整个圆周长的这一份，扇形面积就是整个圆面积的这一份。'],
       when_en='A fraction of the pizza', when_zh='整块披萨的几分之几'),
  dict(en=['A sector of a radius-six circle has a ninety-degree angle. What is its area?',
           'Ninety over three hundred sixty is one fourth. One fourth of thirty-six pi: nine pi!'],
       zh=['圆的半径是6，圆心角是90度的扇形，面积是多少？', '90除以360是四分之一。36π的四分之一：9π！'],
       q_en=r'Radius 6, angle $90^\circ$. Sector area?', q_zh=r'半径6，圆心角 $90^\circ$，扇形面积？',
       rows=[r'\dfrac{90}{360} = \dfrac{1}{4}', r'\dfrac{1}{4}\times 36\pi'], answer=r'9\pi'),
  dict(en=['Trap: one fourth of two pi r is three pi. That\'s the arc length, not the area!'],
       zh=['陷阱：2πr的四分之一是3π。那是弧长，不是面积！'],
       wrong=r'\dfrac{1}{4}\times 12\pi = 3\pi', right=r'\text{area: }\dfrac{1}{4}\times 36\pi = 9\pi',
       why_en='Arc: 2πr. Area: πr²', why_zh='弧长用2πr，面积用πr²'))

f('similar', 'geo', '2026-11-12-similar-triangles', ('Similar shapes and scale', '相似与比例'),
  [r'\text{lengths}\times k', r'\text{area}\times k^2', r'\text{volume}\times k^3'],
  dict(en=['Similar shapes. If every length is k times bigger, the area is k squared times bigger.',
           'And the volume is k cubed times bigger.'],
       zh=['相似图形。如果每条边都放大k倍，面积就放大k的平方倍。', '体积放大k的立方倍。'],
       when_en='Same angles → scaled copy', when_zh='角相等 → 放大的复制品'),
  dict(en=['A photo is enlarged to three times as wide and three times as tall. How many times bigger is its area?',
           'Lengths times three, so the area is times three squared: nine times!'],
       zh=['一张照片的长和宽都放大到3倍。面积变成原来的几倍？', '边长乘3，面积乘3的平方：9倍！'],
       q_en='Photo: 3× wider, 3× taller. Area?', q_zh='照片长宽都放大3倍，面积？',
       rows=[r'k = 3', r'k^2 = 9'], answer=r'9\times'),
  dict(en=['Trap: scaling area like a length. Three times the sides is NOT three times the area. Area uses k squared.'],
       zh=['陷阱：面积也按边长放大。边长3倍，面积不是3倍，要用k的平方。'],
       wrong=r'\text{area}\times 3', right=r'\text{area}\times 3^2 = 9',
       why_en='Area: k². Volume: k³', why_zh='面积k²，体积k³'))

f('volume', 'geo', '2026-11-12-prism-cylinder-volume', ('Prism and cylinder volume', '柱体体积'),
  [r'V = B\,h', r'\text{cylinder: } V = \pi r^2 h'],
  dict(en=['Prisms and cylinders. Volume is base area times height.',
           'For a cylinder, that\'s pi r squared h.'],
       zh=['棱柱和圆柱。体积等于底面积乘高。', '圆柱的底面积是π乘r的平方，再乘高h。'],
       when_en='Same shape all the way up', when_zh='上下一样粗'),
  dict(en=['A can has radius three and height ten. What is its volume?',
           'The base is pi times three squared: nine pi. Times ten: ninety pi!'],
       zh=['一个罐子半径3，高10。体积是多少？', '底面积是π乘3的平方：9π。乘10：90π！'],
       q_en='Can: radius 3, height 10. Volume?', q_zh='罐子：半径3，高10。体积？',
       rows=[r'B = \pi\times 3^2 = 9\pi', r'9\pi\times 10'], answer=r'90\pi'),
  dict(en=['Trap: the diameter, six, as r. That gives three hundred sixty pi: four times too big!'],
       zh=['陷阱：把直径6当成r，就得到360π，大了4倍！'],
       wrong=r'\pi\times 6^2\times 10 = 360\pi', right=r'\pi\times 3^2\times 10 = 90\pi',
       why_en='Halve the diameter', why_zh='直径先除以2'))

# ───────────────────────────── Counting & Probability ─────────────────────────────
f('multiplication', 'cnt', '2026-11-12-multiplication-principle', ('Multiplication principle', '乘法原理'),
  [r'\text{steps in a row: } m\times n', r'\text{separate cases: } m + n'],
  dict(en=['The multiplication principle. Steps in a row? Multiply the choices.',
           'Separate cases? Add them.'],
       zh=['乘法原理。分步完成？把每步的选择数相乘。', '分类完成？把各类相加。'],
       when_en='Steps ×, cases +', when_zh='分步相乘，分类相加'),
  dict(en=['How many three-digit numbers have only odd digits?',
           'Five odd digits for each place. Five times five times five: one hundred twenty-five!'],
       zh=['各位数字都是奇数的三位数有多少个？', '每一位都有5个奇数可选。5乘5乘5：125个！'],
       q_en='3-digit numbers with all odd digits?', q_zh='各位都是奇数的三位数有几个？',
       rows=[r'5\times 5\times 5'], answer='125'),
  dict(en=['Trap: how many three-digit numbers are there? Ten times ten times ten, one thousand? No! A number can\'t start with zero. Nine choices first, then ten and ten: nine hundred.'],
       zh=['陷阱：三位数一共有几个？10乘10乘10，1000个？不对，首位不能是0。首位9种，后两位各10种：900个。'],
       q_en='How many 3-digit numbers are there?', q_zh='三位数一共有几个？',
       wrong=r'10\times 10\times 10 = 1000', right=r'9\times 10\times 10 = 900',
       why_en='No leading zero', why_zh='首位不能是0'))

f('combinations', 'cnt', '2026-11-12-combinations', ('Combinations', '组合'),
  [r'\dbinom{n}{k} = \dfrac{n!}{k!\,(n-k)!}', r'\text{handshakes: } \dfrac{n(n-1)}{2}'],
  dict(en=['Combinations. Choosing k from n when order doesn\'t matter is n choose k.',
           'Count the ordered lists, then divide by k factorial: the ways to order each group.'],
       zh=['组合。从n个里选k个、不计顺序，就是n选k。', '先按顺序数，再除以k的阶乘，也就是每组的排列数。'],
       when_en='Order doesn\'t matter', when_zh='不计顺序'),
  dict(en=['Seven friends each shake hands once with each other. How many handshakes are there?',
           'Seven times six is forty-two ordered pairs. Each handshake is counted twice: twenty-one!'],
       zh=['7个朋友，每两人握一次手。一共握几次？', '7乘6是42个有序对。每次握手算了两遍：21次！'],
       q_en='7 friends, everyone shakes once. Handshakes?', q_zh='7个朋友两两握手，共几次？',
       rows=[r'\dbinom{7}{2} = \dfrac{7\times 6}{2}'], answer='21'),
  dict(en=['Trap: dividing when order DOES matter. A president and a vice president from seven kids is seven times six: forty-two.'],
       zh=['陷阱：有分工时还用组合，得到21。正班长和副班长不一样，顺序有关：7乘6，42种。'],
       q_en='Pick a president and a vice president from 7 kids?', q_zh='7个孩子里选正、副班长，有几种？',
       wrong=r'\dbinom{7}{2} = 21', right=r'7\times 6 = 42',
       why_en='Jobs → order matters', why_zh='有分工 → 有顺序'))

f('pie', 'cnt', '2026-11-12-inclusion-exclusion', ('Inclusion–exclusion', '容斥原理'),
  [r'|A\cup B| = |A| + |B| - |A\cap B|'],
  dict(en=['Inclusion-exclusion. A or B equals A, plus B, minus both.',
           'The overlap got counted twice, so take it away once.'],
       zh=['容斥原理。A或B的个数，等于A加B，减去两者都有的。', '重叠部分被数了两遍，所以要减掉一次。'],
       when_en='Overlap counted twice', when_zh='重叠被数两遍'),
  dict(en=['From one to thirty, how many numbers are multiples of two or three?',
           'Fifteen multiples of two. Ten of three. Five of six were counted twice. Fifteen plus ten, minus five: twenty!'],
       zh=['1到30中，是2的倍数或3的倍数的数有几个？', '2的倍数15个，3的倍数10个，6的倍数5个被数了两遍。15加10减5：20个！'],
       q_en='1 to 30: multiples of 2 or 3?', q_zh='1到30中，2或3的倍数有几个？',
       rows=[r'15 + 10 - 5'], answer='20'),
  dict(en=['The trap: just adding gives twenty-five. That counts six, twelve, eighteen, twenty-four and thirty twice.'],
       zh=['陷阱：直接相加得25。这样6、12、18、24、30都被数了两遍。'],
       wrong=r'15 + 10 = 25', right=r'15 + 10 - 5 = 20',
       why_en='Subtract the overlap once', why_zh='重叠减一次'))

f('probability', 'cnt', '2026-11-12-probability-complement', ('Probability and the complement', '概率与对立事件'),
  [r'P = \dfrac{\text{favorable}}{\text{total}}', r'P(\text{not }A) = 1 - P(A)'],
  dict(en=['Probability. Favorable over total, when the outcomes are equally likely.',
           'And the chance of NOT A is one minus the chance of A.'],
       zh=['概率。等可能时，概率等于有利结果数除以总数。', '"A不发生"的概率，等于1减去A发生的概率。'],
       when_en='"At least one"? Use the opposite', when_zh='"至少一个"？算对立事件'),
  dict(en=['Flip three coins. What is the chance of at least one head?',
           'The opposite is all tails: one over eight. One minus one over eight: seven over eight!'],
       zh=['抛3枚硬币，至少一个正面的概率是多少？', '对立事件是全是反面：八分之一。1减八分之一：八分之七！'],
       q_en='3 coins. P(at least one head)?', q_zh='抛3枚硬币，至少一个正面的概率？',
       rows=[r'P(\text{TTT}) = \dfrac{1}{8}', r'1 - \dfrac{1}{8}'], answer=r'\dfrac{7}{8}'),
  dict(en=['Trap: the wrong opposite. The opposite of at least one head is NO heads, not at least one tail.'],
       zh=['陷阱：对立事件找错了。"至少一个正面"的对立是"没有正面"，不是"至少一个反面"。'],
       wrong=r'\text{opposite} = \text{at least one T}', right=r'\text{opposite} = \text{no H}',
       why_en='Opposite = none at all', why_zh='对立 = 一个都没有'))

f('grid', 'cnt', '2026-11-19-grid-rectangles', ('Rectangles in a grid', '数长方形'),
  [r'\text{rectangles in } m\times n = \dbinom{m+1}{2}\dbinom{n+1}{2}'],
  dict(en=['Rectangles in a grid. Each one is two vertical lines and two horizontal lines.',
           'An m by n grid has m plus one choose two, times n plus one choose two.'],
       zh=['数长方形。每个长方形由两条竖线和两条横线确定。', 'm乘n的方格里，有m加1取2，乘以n加1取2个长方形。'],
       when_en='Pick 2 lines each way', when_zh='横竖各选2条线'),
  dict(en=['How many rectangles are in a three by three grid?',
           'Four lines each way. Four choose two is six. Six times six: thirty-six!'],
       zh=['3乘3的方格里有多少个长方形？', '横竖各4条线。4选2是6。6乘6：36个！'],
       q_en='Rectangles in a 3 × 3 grid?', q_zh='3 × 3 方格中有几个长方形？',
       rows=[r'\dbinom{4}{2}\times\dbinom{4}{2} = 6\times 6'], answer='36'),
  dict(en=['Trap: counting only the nine small squares. Bigger ones count too: the squares alone are nine plus four plus one, fourteen.'],
       zh=['陷阱：只数了9个小正方形。大的也算：光正方形就有9加4加1，14个。'],
       wrong=r'3\times 3 = 9', right=r'\text{squares: } 9 + 4 + 1 = 14',
       why_en='Every size counts', why_zh='各种大小都要数'))

f('painted', 'cnt', '2026-11-19-painted-cubes', ('Painted cubes', '涂色立方体'),
  [r'\text{3 faces: } 8', r'\text{2 faces: } 12(n-2)', r'\text{1 face: } 6(n-2)^2', r'\text{0 faces: } (n-2)^3'],
  dict(en=['Painted cubes. Paint an n by n by n cube, then cut it into little cubes.',
           'The eight corners have three painted faces. The inside, n minus two cubed, has none.'],
       zh=['涂色立方体。把n乘n乘n的大立方体涂色，再切成小立方体。', '8个角块有三面涂色；里面的n减2的立方个，一面都没涂。'],
       when_en='Peel off the outer layer', when_zh='剥掉最外层'),
  dict(en=['A five by five by five cube is painted, then cut into little cubes. How many have no paint?',
           'Peel off the outer layer, and a three by three by three cube is left: twenty-seven!'],
       zh=['5乘5乘5的立方体涂色后切开。没有涂色的小立方体有几个？', '剥掉最外层，剩下3乘3乘3：27个！'],
       q_en='5 × 5 × 5, painted and cut. No paint?', q_zh='5 × 5 × 5涂色后切开，无色的有几个？',
       rows=[r'(5 - 2)^3 = 3^3'], answer='27'),
  dict(en=['Trap: four cubed, sixty-four. Each edge loses TWO cubes, one at each end. So it\'s n minus two, not n minus one.'],
       zh=['陷阱：算成4的立方，64。每条棱两头各去掉一个，所以是n减2，不是n减1。'],
       wrong=r'(5 - 1)^3 = 64', right=r'(5 - 2)^3 = 27',
       why_en='Both ends are painted', why_zh='两头都涂了色'))

f('pigeonhole', 'cnt', '2026-11-19-pigeonhole-principle', ('Pigeonhole principle', '抽屉原理'),
  [r'n + 1 \text{ pigeons, } n \text{ holes} \Rightarrow \text{two share}'],
  dict(en=['The pigeonhole principle. Put n plus one pigeons in n holes, and two must share.',
           'For "how many to be sure", think about the worst case first.'],
       zh=['抽屉原理。n加1只鸽子放进n个笼子，一定有两只在同一个笼子里。', '问"至少要几个才能保证"，先想最坏的情况。'],
       when_en='"To be sure" → worst case', when_zh='"保证" → 最坏情况'),
  dict(en=['A drawer has red, blue and green socks. How many must you grab to be sure of a matching pair?',
           'Worst case: one of each color, three socks. The next one must match. Four!'],
       zh=['抽屉里有红、蓝、绿三种袜子。至少拿几只，才能保证有一双同色的？', '最坏情况：每种颜色各一只，3只。下一只一定配对。4只！'],
       q_en='Red, blue, green socks. Grab how many for a sure pair?', q_zh='红蓝绿三色袜子，至少拿几只保证配对？',
       rows=[r'\text{worst: } 1 + 1 + 1 = 3', r'3 + 1'], answer='4'),
  dict(en=['Trap: answering two is hoping for luck. "To be sure" means it works even in the worst case.'],
       zh=['陷阱：答2只是在碰运气。"保证"的意思是最坏情况也成立。'],
       wrong=r'2\ \text{(lucky)}', right=r'4\ \text{(always)}',
       why_en='Sure = even the worst case', why_zh='保证 = 最坏情况也行'))

# ───────────────────────────── Number Theory ─────────────────────────────
f('divisibility', 'nt', '2026-11-12-divisibility-rules', ('Divisibility rules', '整除规律'),
  [r'3, 9:\ \text{digit sum}', r'4:\ \text{last 2 digits}\quad 8:\ \text{last 3}', r'11:\ \text{alternating sum}'],
  dict(en=['Divisibility rules. By three or nine: check the digit sum. By four: the last two digits.',
           'By eight: the last three digits. By eleven: the alternating digit sum.'],
       zh=['整除规律。被3或9整除：看数字和。被4整除：看末两位。', '被8整除：看末三位。被11整除：看奇偶位数字和的差。'],
       when_en='Test, don\'t divide', when_zh='判断，不用真的去除'),
  dict(en=['Is seven thousand two hundred thirty-six divisible by nine?',
           'Seven plus two plus three plus six is eighteen. Eighteen is a multiple of nine, so yes!'],
       zh=['7236能被9整除吗？', '7加2加3加6等于18。18是9的倍数，所以能！'],
       q_en='Is 7236 divisible by 9?', q_zh='7236能被9整除吗？',
       rows=[r'7 + 2 + 3 + 6 = 18', r'18 = 9\times 2'], answer=r'\text{Yes}'),
  dict(en=['Trap: six needs two tests. It must be even AND have a digit sum divisible by three. Fifteen passes one, so it fails.'],
       zh=['陷阱：被6整除要过两关：是偶数，并且数字和是3的倍数。15只过了一关，所以不行。'],
       q_en='Is 15 divisible by 6?', q_zh='15能被6整除吗？',
       wrong=r'15:\ 1 + 5 = 6 \Rightarrow 6 \mid 15?', right=r'15 \text{ is odd} \Rightarrow 6 \nmid 15',
       why_en='6 = 2 and 3', why_zh='6 = 2 和 3'))

f('gcd-lcm', 'nt', '2026-11-12-gcd-lcm', ('GCD and LCM', '最大公因数与最小公倍数'),
  [r'\gcd:\ \text{smaller powers}\quad \text{lcm}:\ \text{bigger powers}', r'\gcd(a,b)\cdot\text{lcm}(a,b) = a\,b'],
  dict(en=['G C D and L C M. Factor into primes. The G C D takes the smaller powers. The L C M takes the bigger ones.',
           'And for two numbers, G C D times L C M equals the two numbers multiplied.'],
       zh=['最大公因数和最小公倍数。先分解质因数：公因数取较小的次数，公倍数取较大的次数。', '两个数的最大公因数乘最小公倍数，等于这两个数的乘积。'],
       when_en='Prime factors first', when_zh='先分解质因数'),
  dict(en=['Buses leave every twelve minutes and every eighteen minutes. Both leave now. When do they leave together again?',
           'Twelve is two squared times three. Eighteen is two times three squared. Bigger powers: four times nine, thirty-six minutes!'],
       zh=['两路公交车分别每12分钟和每18分钟发一班，现在同时发车。多少分钟后再次同时发车？',
           '12是2的平方乘3，18是2乘3的平方。取较大的次数：4乘9，36分钟！'],
       q_en='Buses every 12 and 18 min. Together again?', q_zh='每12分钟、每18分钟一班，何时再同时发车？',
       rows=[r'12 = 2^2\cdot 3,\quad 18 = 2\cdot 3^2', r'\text{lcm} = 2^2\cdot 3^2'], answer=r'36\text{ min}'),
  dict(en=['Trap: twelve times eighteen is two hundred sixteen. That\'s a common multiple, but not the LEAST one.'],
       zh=['陷阱：12乘18等于216。它是公倍数，但不是最小的。'],
       wrong=r'12\times 18 = 216', right=r'\text{lcm} = 36',
       why_en='Least, not just common', why_zh='要最小的公倍数'))

f('divisor-count', 'nt', '2026-11-12-divisor-count', ('Number of divisors', '因数个数'),
  [r'n = p^a q^b \Rightarrow (a+1)(b+1)'],
  dict(en=['Number of divisors. Write n as primes to powers. Add one to each power, then multiply.',
           'Each prime\'s power can be anything from zero up to its exponent: that\'s the plus one.'],
       zh=['因数个数。把n分解成质数的幂，每个指数加1，再相乘。', '每个质数的次数可以从0取到它的指数，所以要加1。'],
       when_en='Add one to each exponent', when_zh='每个指数加1'),
  dict(en=['How many divisors does seventy-two have?',
           'Seventy-two is two cubed times three squared. Four times three: twelve divisors!'],
       zh=['72有多少个因数？', '72等于2的3次方乘3的2次方。4乘3：12个因数！'],
       q_en='How many divisors does 72 have?', q_zh='72有几个因数？',
       rows=[r'72 = 2^3\cdot 3^2', r'(3 + 1)(2 + 1)'], answer='12'),
  dict(en=['Trap: forgetting the plus one gives six. The power zero counts too: that\'s how one divides everything.'],
       zh=['陷阱：忘了加1，就得到6。次数为0也算：所以1是每个数的因数。'],
       wrong=r'3\times 2 = 6', right=r'(3 + 1)(2 + 1) = 12',
       why_en='Power 0 counts', why_zh='0次方也算'))

f('units-digits', 'nt', '2026-11-12-units-digits', ('Units digits of powers', '幂的个位数'),
  [r'\text{last digits of } a^n \text{ repeat}', r'\text{cycle length} \le 4'],
  dict(en=['Units digits. The last digit of a power repeats in a cycle, at most four long.',
           'Find the cycle, then use the remainder of the exponent.'],
       zh=['幂的个位数。乘方的个位数会循环，周期最多4。', '找出周期，再看指数除以周期的余数。'],
       when_en='Find the cycle', when_zh='找周期'),
  dict(en=['What is the units digit of three to the twentieth power?',
           'The cycle for three is three, nine, seven, one. Twenty is a multiple of four, so it lands on the end of the cycle: one!'],
       zh=['3的20次方的个位数是几？', '3的个位循环是3、9、7、1。20是4的倍数，正好走到循环的最后：1！'],
       q_en=r'Units digit of $3^{20}$?', q_zh=r'$3^{20}$ 的个位数？',
       rows=[r'3,\ 9,\ 7,\ 1,\ 3,\ 9,\ \dots', r'20 \div 4 = 5 \text{ R } 0'], answer='1'),
  dict(en=['Trap: remainder zero means the LAST digit of the cycle, not the first. Three to the twentieth ends in one, not three.'],
       zh=['陷阱：余数是0，对应循环的最后一个，不是第一个。3的20次方个位是1，不是3。'],
       wrong=r'\text{R } 0 \Rightarrow 3', right=r'\text{R } 0 \Rightarrow 1\ \text{(last in cycle)}',
       why_en='Remainder 0 = end of cycle', why_zh='余0 = 周期末尾'))

f('diff-squares', 'nt', '2026-11-12-difference-of-squares', ('Difference of squares', '平方差公式'),
  [r'a^2 - b^2 = (a - b)(a + b)'],
  dict(en=['Difference of squares. a squared minus b squared equals a minus b, times a plus b.',
           'It turns a big subtraction into an easy product.'],
       zh=['平方差公式。a的平方减b的平方，等于a减b乘以a加b。', '它能把很大的减法，变成简单的乘法。'],
       when_en='Two squares subtracted', when_zh='两个平方相减'),
  dict(en=['Work out fifty-one squared minus forty-nine squared.',
           'Fifty-one minus forty-nine is two. Fifty-one plus forty-nine is one hundred. Two times one hundred: two hundred!'],
       zh=['计算51的平方减49的平方。', '51减49等于2，51加49等于100。2乘100：200！'],
       q_en=r'$51^2 - 49^2 = \;?$', q_zh=r'$51^2 - 49^2 = \;?$',
       rows=[r'(51 - 49)(51 + 49)', r'2\times 100'], answer='200'),
  dict(en=['Trap: a squared minus b squared is NOT a minus b, all squared. That would give two squared, only four.'],
       zh=['陷阱：a的平方减b的平方，不等于a减b的平方。那样会算成2的平方：4。错！'],
       wrong=r'51^2 - 49^2 = (51 - 49)^2 = 4', right=r'(51 - 49)(51 + 49) = 200',
       why_en='Minus × plus', why_zh='差 × 和'))

assert len(F) == 29, len(F)

INTRO = dict(
    en=['Twenty-nine formulas, one video, and a cheat sheet at the end to screenshot.',
        "Hi, I'm Vantee.",
        'For each one: the rule, a quick example, and the trap that costs points. Grab a pencil!'],
    zh=['29个公式，一个视频讲完，最后还有一张速查表，记得截图！',
        '你好，我是Vantee！',
        '每个公式：一句话规则，一道快题，再加一个最容易丢分的陷阱。拿好笔！'],
)
SHEET = dict(  # 4 sheet scenes, one per group; the first carries the chapter
    en=['Here is the whole cheat sheet. Pause and take a screenshot.',
        'Page two: geometry.', 'Page three: counting and probability.', 'Page four: number theory.'],
    zh=['这就是完整的速查表，暂停截图吧！', '第二页：几何。', '第三页：计数与概率。', '第四页：数论。'],
)
OUTRO = dict(
    en=['Want the proof behind any formula? Each one has its own full lesson. Links are in the description.',
        'Which formula do you mix up most? Tell me in the comments. Good luck on the AMC 8!'],
    zh=['想看每个公式为什么成立？我们的AMC 8核心公式系列里，每个都有完整的讲解和证明。',
        '你最容易搞混哪个公式？在评论区告诉我。AMC 8加油！'],
)

# ───────────────────────────── Chinese numerals for TTS ─────────────────────────────
D = '零一二三四五六七八九'


def zh_num(n: int) -> str:
    assert 0 <= n < 10000
    if n < 100:
        return str(n)  # digits read fine below 100
    out, zero = '', False
    for v, u in ((1000, '千'), (100, '百'), (10, '十'), (1, '')):
        d = n // v % 10
        if d:
            if zero:
                out += '零'
            out += D[d] + u
            zero = False
        elif out:
            zero = True
    return out


def to_zh_say(caption: str) -> str:
    # numbers >= 100 (not inside a decimal like 0.36) -> Chinese numerals
    return re.sub(r'(?<![\d.])(\d{3,4})(?![\d.])', lambda m: zh_num(int(m.group(1))), caption)


def split_long(lines, limit):
    """Captions over ~2 rows: split at sentence ends (then at a colon), packing greedily up to limit chars."""
    out = []
    for line in lines:
        if len(line) <= limit:
            out.append(line)
            continue
        parts = re.findall(r'.+?(?:[.!?](?=\s)|[。！？]|$)\s*', line)
        if len(parts) == 1:
            parts = re.findall(r'.+?(?:[:：](?=\s|[^\s])|$)\s*', line)
        cur = ''
        for p in parts:
            if cur and len(cur) + len(p) > limit:
                out.append(cur.strip())
                cur = ''
            cur += p
        if cur.strip():
            out.append(cur.strip())
    return out


# ───────────────────────────── build ─────────────────────────────
def build(lang: str):
    zh = lang == 'zh'
    captions = {}

    def L(lines):
        lines = split_long(lines, 40 if zh else 100)
        if not zh:
            return lines
        out = []
        for c in lines:
            s = to_zh_say(c)
            if s != c:
                captions[s] = c
            out.append(s)
        return out

    gi = 1 if zh else 0
    scenes = [dict(id='intro', chapter='开场' if zh else 'Intro', lines=L(INTRO[lang]), hold=0.5,
                   data=dict(cards=[dict(key=x['key'], tex=x['tex'][0], group=x['group']) for x in F]))]
    for i, x in enumerate(F, 1):
        n = f'f{i:02d}'
        name = x['name'][gi]
        common = dict(num=i, total=len(F), key=x['key'], group=x['group'], group_name=GROUPS[x['group']][gi], name=name)
        lesson = x['lesson'] + ('-zh' if zh and (HERE.parent / (x['lesson'] + '-zh')).exists() else '')
        scenes.append(dict(id=n, chapter=f'{i}. {name}', lines=L(x['card'][lang]), hold=0.5,
                           data=dict(**common, tex=x['tex'], when=x['card']['when_' + lang], lesson=lesson)))
        scenes.append(dict(id=f'{n}-ex', lines=L(x['ex'][lang]), hold=1,
                           data=dict(**common, question=x['ex']['q_' + lang], rows=x['ex']['rows'], answer=x['ex']['answer'])))
        scenes.append(dict(id=f'{n}-trap', lines=L(x['trap'][lang]), hold=0.5,
                           data=dict(**common, wrong=x['trap']['wrong'], right=x['trap']['right'], why=x['trap']['why_' + lang],
                                     question=x['trap'].get('q_' + lang))))
    for j, (g, line) in enumerate(zip(GROUPS, SHEET[lang])):
        sc = dict(id=f'sheet-{g}', lines=L([line]), hold=6 if j == 0 else 5,
                  data=dict(group=g, group_name=GROUPS[g][gi], page=j + 1,
                            items=[dict(num=i, name=x['name'][gi], tex=x['tex']) for i, x in enumerate(F, 1) if x['group'] == g]))
        if j == 0:
            sc['chapter'] = '速查表' if zh else 'Cheat sheet'
        scenes.append(sc)
    scenes.append(dict(id='outro', lines=L(OUTRO[lang]), hold=2))

    doc = dict(title='AMC 8 必背公式：29个一次讲完' if zh else 'Every AMC 8 Formula in One Video', fps=30)
    if zh:
        doc.update(lang='zh', voice='Zephyr',
                   style='warm and encouraging, speaking standard Mainland China Mandarin (Putonghua) with a neutral '
                         'Beijing-standard broadcast accent, like a mainland primary school teacher, retroflex zh/ch/sh '
                         'and erhua-free, not a Taiwanese accent, at a relaxed pace, no laughing',
                   captions=captions)
    doc['scenes'] = scenes
    out = HERE.parent / (SLUG + ('-zh' if zh else '')) / 'narration.json'
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(doc, ensure_ascii=False, indent=1) + '\n')
    nl = sum(len(s['lines']) for s in scenes)
    print(out, len(scenes), 'scenes', nl, 'lines')


ROOT = HERE.parents[3]
META = {
    'en': dict(
        title='Every AMC 8 Formula in One Video (+ Cheat Sheet)',
        hook='All 29 formulas the AMC 8 keeps asking for, each with a quick example and the trap that costs points.',
        line3='AMC 8 formula sheet: every core formula for the AMC 8 math competition, from percent change and ratios '
              'to the Pythagorean theorem, combinations, inclusion-exclusion and divisor counting.',
        extra='Pause at the cheat sheet near the end and take a screenshot.',
        tags=['AMC 8', 'AMC 8 formulas', 'AMC 8 cheat sheet', 'AMC 8 formula sheet', 'math competition',
              'math formulas', 'Vantee', 'math for kids'],
        pinned='📄 Want the printable cheat sheet? All 29 formulas on 2 pages. Comment "SHEET" below 👇\n\n'
               'And tell us: which formula do you mix up most? (1 to 29)\n'
               'Quick look: the cheat sheet is at {sheet}. Every formula has its own full lesson with a proof (links in the description).',
    ),
    'zh': dict(
        title='AMC 8 必背29个公式，一个视频讲完（附速查表）',
        hook='AMC 8最常考的29个公式，每个都配一道快题和一个最容易丢分的陷阱。',
        line3='视频最后有4页速查表，记得暂停截图收藏。',
        tags=['AMC 8', 'AMC 8 公式', 'AMC 8 速查表', '数学竞赛', 'Vantee'],
        pinned='📄 想要高清打印版速查表？29个公式，2页A4。评论区回复「速查表」，私信发给你 👇\n\n'
               '也说说：你最容易搞混哪个公式？（1到29）\n速查表在 {sheet}，也可以暂停截图。',
    ),
}
FOOTER = ('Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.\n\n'
          'Sound effects: Freesound (CC0).')


def ts(frames, fps=30):
    s = int(frames / fps)
    return f'{s // 60}:{s % 60:02d}'


def write_meta(lang):
    zh = lang == 'zh'
    slug = SLUG + ('-zh' if zh else '')
    tl = json.loads((ROOT / 'studio/public' / slug / 'timeline.json').read_text())
    chapters = [(ts(sc['from']), sc['chapter']) for sc in tl['scenes'] if sc.get('chapter')]
    sheet = next(t for t, c in chapters if c in ('Cheat sheet', '速查表'))
    m = META[lang]
    path = ROOT / 'videos' / slug / 'meta.json'
    meta = json.loads(path.read_text()) if path.exists() else {}
    chap = '\n'.join(f'{t} {c}' for t, c in chapters)
    if zh:
        desc = f"{m['hook']}\n{m['line3']}\n\n{chap}\n\n音效：Freesound（CC0）。"
        meta.setdefault('cn', {'posts': []})
        meta['cn']['video'] = dict(title=m['title'], description=f"{m['hook']}\n{m['line3']}\n\n#AMC8 #数学竞赛 #数学公式 #小学数学")
    else:
        lessons = []
        for i, x in enumerate(F, 1):
            lm = json.loads((ROOT / 'videos' / x['lesson'] / 'meta.json').read_text())
            url = next((p['url'] for p in lm.get('posts', []) if p.get('platform') == 'YouTube'), None)
            if url:
                lessons.append(f"{i}. {x['name'][0]}: {url}")
        desc = (f"{m['hook']}\nFree AMC 8 skill check: https://vantee.ai/math-coach\n\n{m['line3']}\n{m['extra']}\n\n"
                f"{chap}\n\n" + (('Full lesson + proof for each formula:\n' + '\n'.join(lessons) + '\n\n') if lessons else '')
                + FOOTER)
    meta.update(title=m['title'], description=desc, created=meta.get('created', '2026-12-02'), contest='AMC 8',
                tags=m['tags'], pinned_comment=m['pinned'].format(sheet=sheet))
    meta.setdefault('posts', [])
    path.parent.mkdir(exist_ok=True)
    path.write_text(json.dumps(meta, ensure_ascii=False, indent=1) + '\n')
    print(path, len(desc), 'chars,', len(chapters), 'chapters, ends', ts(tl['durationInFrames']))


if __name__ == '__main__':
    import sys
    if sys.argv[1:] == ['meta']:  # after tts.py: chapters from timeline.json
        write_meta('en')
        write_meta('zh')
    else:
        build('en')
        build('zh')
