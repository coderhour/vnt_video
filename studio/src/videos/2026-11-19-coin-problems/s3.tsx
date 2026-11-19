import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import type { Scene, SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SFX, Sfx } from '../../lib/Short';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { AMB, Ans, BLU, Built, Carton, Chip, Chime, CheckBadge, Coin, Tag, TICK, Txt, VIO, cue, seq, tA, tB, tG, tK, tR } from './kit';

const Bl = ({ children }: { children: React.ReactNode }) => <span style={{ color: BLU }}>{children}</span>;
const Vi = ({ children }: { children: React.ReactNode }) => <span style={{ color: VIO }}>{children}</span>;

/** Row of choice chips. */
const Choices: React.FC<{ x: number; y: number; items: string[]; starts: number[]; size?: number; mark?: number }> = ({ x, y, items, starts, size = 46, mark }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {items.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, starts[i], 10), background: C.card, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', border: mark === i ? `5px solid ${C.green}` : '5px solid transparent' }}>
          <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const Header: React.FC<{ y?: number; start: number; color?: string; children: React.ReactNode }> = ({ y = 135, start, color = C.violet, children }) => (
  <Tag x={100} y={y} start={start} color={color} size={44}>{children}</Tag>
);

/** Vertical or horizontal ladder of values. */
const Ladder: React.FC<{ x: number; y: number; step: number; horiz?: boolean; vals: string[]; starts: number[]; label: string; color: string; size?: number; w?: number }> = ({ x, y, step, horiz, vals, starts, label, color, size = 46, w = 150 }) => (
  <>
    {vals.map((v, k) => {
      const px = horiz ? x + k * step : x;
      const py = horiz ? y : y + k * step;
      return (
        <div key={k}>
          <Chip x={px} y={py} start={starts[k]} color={k === 0 ? AMB : C.muted} size={size}>{v}</Chip>
          {k > 0 && (horiz ? (
            <Txt x={px - (step - w) / 2} y={py + 10} anchor="c" start={starts[k] - 4} size={48} color={color}>{label}</Txt>
          ) : (
            <Txt x={px - 130} y={py + 8} start={starts[k] - 4} size={48} color={color}>↓ {label}</Txt>
          ))}
        </div>
      );
    })}
  </>
);

// ---------------------------------------------------------------------------------- Example 1
export const Ex1: SceneComponent = ({ scene }) => (
  <>
    <Carton x={700} y={250} color={BLU} label="8" start={cue(scene, 0, 'eight and')} />
    <Carton x={1220} y={250} color={VIO} label="11" start={cue(scene, 0, 'eleven')} />
    <Txt x={960} y={420} anchor="c" w={1500} start={cue(scene, 0, 'Eggs come')} size={58}>Eggs come only in cartons of <Bl>8</Bl> and <Vi>11</Vi>.</Txt>
    <Txt x={960} y={510} anchor="c" w={1500} start={cue(scene, 0, 'What')} size={58}>Largest number you can <span style={{ color: C.red }}>NOT</span> buy?</Txt>
  </>
);

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, o: { end?: boolean; last?: boolean } = {}) => cue(scene, i, p, o);
  const pop69 = t(1, 'sixty-nine!', { last: true });
  return (
    <>
      <Chip x={120} y={150} start={t(0, 'Two sizes')} color={BLU} size={56}>a = 8</Chip>
      <Chip x={430} y={150} start={t(0, 'Two sizes') + 6} color={VIO} size={56}>b = 11</Chip>
      <Tag x={120} y={265} start={t(0, "They don't")} color={C.green} size={44}>no common factor ✓</Tag>
      <Built x={120} y={370} anchor="l" size={60} parts={[`${tA('8')}\\cdot${tB('11')} - ${tA('8')} - ${tB('11')}`, `= 88 - 8 - 11`, `= ${tG('69')}`]} starts={[t(1, 'Eight times'), t(1, 'eighty-eight', { end: true }) - 6, pop69 - 6]} />
      <Chip x={120} y={510} start={pop69} color={AMB} size={100}>69</Chip>
      <Chime at={t(1, 'sixty-nine!', { last: true, end: true })} />
    </>
  );
};

// ---------------------------------------------------------------------------------- Example 2
const Q2: React.FC<{ scene: Scene; show: boolean }> = ({ scene, show }) => {
  const s = (i: number, p: string) => (show ? cue(scene, i, p) : -100);
  return (
    <>
      <Header start={show ? 0 : -100}>AMC 10-style</Header>
      <Txt x={100} y={235} w={1220} start={show ? scene.lines[1].from : -100} size={58} weight={800}>
        Pay using <b>at least one</b> <Bl>5¢</Bl> coin and <b>at least one</b> <Vi>12¢</Vi> coin. No other coins.
      </Txt>
      <Txt x={100} y={430} w={1220} start={show ? scene.lines[2].from : -100} size={58} weight={800}>Largest amount that can't be paid?</Txt>
      <Choices x={100} y={570} size={54} items={['43', '55', '60', '61', '72']} starts={['43', '55', '60', '61', '72'].map((_, i) => (show ? seq(scene, 3, ['forty-three', 'fifty-five', 'sixty', 'sixty-one', 'seventy-two'])[i] : -100))} />
      <span style={{ display: 'none' }}>{s(0, 'Example')}</span>
    </>
  );
};
export const Ex2: SceneComponent = ({ scene }) => <Q2 scene={scene} show />;
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Q2 scene={scene} show={false} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string, o: { end?: boolean; last?: boolean } = {}) => cue(scene, i, p, o);
  const set = t(1, 'So set');
  const sl = ease(f, set + 6, 22);
  const l0 = t(4, 'sixty minus');
  const lad = [l0, l0 + 14, l0 + 28, l0 + 42, l0 + 56];
  const vals = ['60', '48', '36', '24', '12'];
  const none = t(4, 'never a multiple');
  const pop60 = t(3, 'sixty!', { last: true });
  return (
    <>
      <Tag x={120} y={140} start={t(0, 'Careful')} color={C.primary} light size={40}>formula: any number, even 0</Tag>
      <Tag x={800} y={140} start={t(0, 'Here')} color={C.red} size={40}>here: at least 1 of each</Tag>
      <div style={{ position: 'absolute', left: 120, top: 225, width: 520, height: 170, borderRadius: 28, border: `6px dashed ${C.muted}`, opacity: ease(f, set, 10) }} />
      <Txt x={150} y={236} start={set} size={40} color={C.ink}>set aside: <b>17¢</b></Txt>
      <Coin x={900 - 650 * sl + 0} y={340} r={46} color={BLU} label="5¢" start={set + 4} size={38} />
      <Coin x={1010 - 570 * sl} y={340} r={46} color={VIO} label="12¢" start={set + 8} size={34} />
      <Tag x={700} y={292} start={t(1, 'The rest')} color={C.primary} light size={38}>rest: any number of each</Tag>
      <Built x={120} y={420} anchor="l" size={60} parts={[`${tA('5')}\\cdot${tB('12')} - ${tA('5')} - ${tB('12')}`, `= 60 - 5 - 12`, `= ${tG('43')}`]} starts={[t(2, 'Largest free gap'), t(2, 'sixty,'), t(2, 'Forty-three')]} />
      <Txt x={1260} y={440} start={t(2, 'Largest free gap')} size={38} color={C.muted}>largest free gap</Txt>
      <Built x={120} y={520} anchor="l" size={60} parts={[`43 + 17`, `= ${tG('60')}`]} starts={[t(3, 'Add the'), pop60 - 8]} />
      <Ans x={1500} y={500} start={pop60} chime={t(3, 'sixty!', { last: true, end: true })} size={84}>C · 60</Ans>
      <Ladder x={100} y={650} step={262} horiz vals={vals} starts={lad} label="−12" color={VIO} size={48} w={120} />
      {vals.map((v, k) => (k === 0 ? null : <Tag key={k} x={100 + 262 * k} y={735} start={none - 2 + k * 8 - 8} color={C.red} light size={44}>÷ 5 ✗</Tag>))}
      <Built x={1400} y={650} anchor="l" size={52} parts={[`60 - ${tA('5')} \\cdot ${tB('12')} = ${tR('0')}`]} starts={[t(4, 'And five twelves')]} />
      <Tag x={1400} y={735} start={t(4, 'not allowed')} color={C.red} size={34}>0 fives ✗ not allowed</Tag>
    </>
  );
};

// ---------------------------------------------------------------------------------- wrong choices list
type WItem = { label: string; chipAt: number; greyAt?: number; green?: boolean; tag?: [string, number, string]; row?: [string, number]; ok?: [string, number]; note?: [string, number] };
const WrongList: React.FC<{ items: WItem[] }> = ({ items }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        const y = 140 + 112 * i;
        const grey = !it.green && f >= (it.greyAt ?? it.chipAt);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 100, top: y, minWidth: 230, ...fadeUp(f, it.chipAt, 10), background: it.green ? C.green : grey ? '#d9dce4' : C.card, color: it.green ? '#fff' : grey ? C.muted : C.ink, borderRadius: 20, padding: '8px 26px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>
              <span style={{ opacity: 0.6, fontSize: 40, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {it.label}
            </div>
            {it.tag && <Tag x={400} y={y + 8} start={it.tag[1]} color={it.tag[2]} size={40}>{it.tag[0]}</Tag>}
            {it.row && <Built x={400} y={y + 4} anchor="l" size={50} parts={[it.row[0]]} starts={[it.row[1]]} />}
            {it.note && <Tag x={900} y={y + 8} start={it.note[1]} color={C.red} size={38}>{it.note[0]}</Tag>}
            {it.ok && <Tag x={1230} y={y + 8} start={it.ok[1]} color={C.green} size={38}>{it.ok[0]}</Tag>}
          </div>
        );
      })}
    </>
  );
};

export const Ex2Wrong: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string) => cue(scene, i, p);
  return (
    <WrongList
      items={[
        { label: '43', chipAt: 0, greyAt: t(0, 'forty-three'), tag: ['forgot + 17', t(0, 'forget'), C.red] },
        { label: '55', chipAt: 0, greyAt: t(0, 'fifty-five'), row: [`43 + 12 = 55`, t(0, 'add back only')], note: ['added back only 12', t(0, 'only the twelve')] },
        { label: '60', chipAt: 0, green: true },
        { label: '61', chipAt: 0, greyAt: t(1, 'Sixty-one'), row: [`${tA('5')}\\cdot${tA('5')} + 3 \\cdot ${tB('12')} = 25 + 36 = 61`, t(1, 'five fives')], ok: ['✓ can be paid', t(1, 'CAN')] },
        { label: '72', chipAt: 0, greyAt: t(1, 'seventy-two'), row: [`${tB('12')}\\cdot${tA('5')} + 1 \\cdot ${tB('12')} = 60 + 12 = 72`, t(1, 'twelve fives')], ok: ['✓ can be paid', t(1, 'twelve fives') + 40] },
      ]}
    />
  );
};

// ---------------------------------------------------------------------------------- Example 3
const Q3: React.FC<{ scene: Scene; show: boolean }> = ({ scene, show }) => (
  <>
    <Header start={show ? 0 : -100} color={C.red}>Challenge</Header>
    <Txt x={100} y={235} w={1220} start={show ? scene.lines[1].from : -100} size={58}>
      Coin sizes <Bl>a</Bl> &lt; <Vi>b</Vi>, <Bl>a</Bl> + <Vi>b</Vi> = 24, no common factor.
    </Txt>
    <Txt x={100} y={400} w={1220} start={show ? scene.lines[2].from : -100} size={58}>
      Exactly <b style={{ color: AMB }}>60</b> positive amounts can't be made. Largest one?
    </Txt>
    <Choices x={100} y={580} size={52} items={['59', '107', '119', '120', '143']} starts={['fifty-nine', 'one hundred seven', 'one hundred nineteen', 'one hundred twenty', 'one hundred forty-three'].map((p) => (show ? cue(scene, 3, p) : -100))} />
  </>
);
export const Ex3: SceneComponent = ({ scene }) => <Q3 scene={scene} show />;
export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Q3 scene={scene} show={false} />
    <Countdown scene={scene} seconds={5} x={1650} y={540} tick={TICK} />
  </>
);

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, o: { end?: boolean; last?: boolean } = {}) => cue(scene, i, p, o);
  const hit = t(5, 'one hundred nineteen!', { last: true });
  const a1 = `(${tA('a')}-1)`;
  const b1 = `(${tB('b')}-1)`;
  return (
    <>
      <Tag x={1230} y={140} start={0} out={t(4, 'So a')} color={C.violet} light size={44}>a &lt; b · a + b = 24 · 60 gaps</Tag>
      <Built x={120} y={125} anchor="l" size={60} parts={[`\\dfrac{${a1}${b1}}{2}`, `= ${tG('60')}`]} starts={[t(0, 'a minus one'), t(0, 'sixty', { last: true }) - 6]} />
      <Built x={120} y={300} anchor="l" size={60} parts={[`${a1}${b1}`, `= 120`]} starts={[t(1, 'Double it'), t(1, 'one hundred twenty') - 6]} />
      <Built x={120} y={385} anchor="l" size={60} parts={[`${a1} + ${b1}`, `= 24 - 2`, `= 22`]} starts={[t(2, 'And a minus'), t(2, 'twenty-four'), t(2, 'twenty-two')]} />
      <div style={{ position: 'absolute', left: 120, top: 485, width: 470, height: 195, borderRadius: 26, border: `5px solid ${C.line}`, background: C.card, opacity: ease(useCurrentFrame(), t(3, 'Two numbers'), 10) }} />
      <div style={{ position: 'absolute', left: 660, top: 485, width: 520, height: 195, borderRadius: 26, border: `5px solid ${C.line}`, background: C.card, opacity: ease(useCurrentFrame(), t(3, 'multiply'), 10) }} />
      <Txt x={150} y={495} start={t(3, 'Two numbers')} size={44} color={C.muted}>sum <b style={{ color: C.ink }}>22</b></Txt>
      <Txt x={690} y={495} start={t(3, 'multiply')} size={44} color={C.muted}>product <b style={{ color: C.ink }}>120</b></Txt>
      <Built x={150} y={590} anchor="l" size={54} parts={[`10 + 12 = 22`]} starts={[t(3, 'ten and twelve')]} />
      <Built x={690} y={590} anchor="l" size={54} parts={[`10 \\times 12 = 120`]} starts={[t(3, 'ten and twelve') + 14]} />
      <CheckBadge x={560} y={630} start={t(3, 'ten and twelve') + 20} />
      <CheckBadge x={1150} y={630} start={t(3, 'ten and twelve') + 34} />
      <Built x={1250} y={150} anchor="l" size={52} parts={[`a - 1 = 10 \\Rightarrow ${tA('a')} = ${tA('11')}`]} starts={[t(4, 'So a')]} />
      <Built x={1250} y={240} anchor="l" size={52} parts={[`b - 1 = 12 \\Rightarrow ${tB('b')} = ${tB('13')}`]} starts={[t(4, 'and b')]} />
      <Tag x={1250} y={335} start={t(4, 'They share')} color={C.green} size={40}>no common factor ✓</Tag>
      <Built x={120} y={712} anchor="l" size={56} parts={[`${tA('11')}\\cdot${tB('13')} - ${tA('11')} - ${tB('13')}`, `= 143 - 11 - 13`, `= ${tG('119')}`]} starts={[t(5, 'Eleven times'), t(5, 'one hundred forty-three', { end: true }) - 6, hit - 10]} />
      <Sfx at={hit - 31} src={SFX.riser} volume={0.3} />
      <Ans x={1520} y={480} start={hit} chime={t(5, 'nineteen!', { last: true, end: true })} size={112}>C · 119</Ans>
      <Confetti x={1520} y={560} start={hit} seed={11} />
    </>
  );
};

export const Ex3Shortcut: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, o: { end?: boolean; last?: boolean } = {}) => cue(scene, i, p, o);
  const ex = seq(scene, 0, ['Expand', 'a times b', 'minus a', 'minus b', 'plus one']);
  const a1 = `(${tA('a')}-1)`;
  const b1 = `(${tB('b')}-1)`;
  return (
    <>
      <Built x={100} y={160} anchor="l" size={56} parts={[`${a1}${b1}`, `= ${tA('a')}${tB('b')}`, `- ${tA('a')}`, `- ${tB('b')}`, `+ 1`]} starts={ex} />
      <Built x={100} y={285} anchor="l" size={56} parts={[`${tA('a')}${tB('b')} - ${tA('a')} - ${tB('b')}`, `= ${a1}${b1} - 1`]} starts={[t(1, 'So the largest'), t(1, 'a minus one')]} />
      <Built x={100} y={390} anchor="l" size={56} parts={[`= 2 \\cdot \\#\\text{gaps} - 1`]} starts={[t(1, 'twice')]} />
      <Tag x={100} y={510} start={t(1, 'twice the count')} color={C.violet} size={42}>twice the count, minus one</Tag>
      <Built x={1160} y={170} anchor="l" size={44} parts={[`2 \\cdot ${tG('60')} - 1`, `= 120 - 1`, `= 119`, tK('\\checkmark')]} starts={[t(2, 'One hundred twenty'), t(2, 'One hundred twenty') + 10, t(2, 'one hundred nineteen'), t(2, 'one hundred nineteen') + 16]} />
    </>
  );
};

export const Ex3Wrong: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string) => cue(scene, i, p);
  return (
    <WrongList
      items={[
        { label: '59', chipAt: 0, greyAt: t(1, 'Fifty-nine'), row: [`2 \\cdot ${tB('13')} + 3 \\cdot ${tA('11')} = 26 + 33 = 59`, t(1, 'two thirteens')], ok: ['✓ can be made', t(1, 'two thirteens') + 40] },
        { label: '107', chipAt: 0, greyAt: t(1, 'one hundred seven'), row: [`4 \\cdot ${tB('13')} + 5 \\cdot ${tA('11')} = 52 + 55 = 107`, t(1, 'four thirteens')], ok: ['✓ can be made', t(1, 'four thirteens') + 40] },
        { label: '119', chipAt: 0, green: true },
        { label: '120', chipAt: 0, greyAt: t(0, 'one hundred twenty'), tag: ['forgot − 1', t(0, 'forget'), C.red] },
        { label: '143', chipAt: 0, greyAt: t(0, 'Choice E'), tag: ['just a × b', t(0, 'is just'), C.red] },
      ]}
    />
  );
};
void [range, Coin, Ex1];
