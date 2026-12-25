import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type Scene } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { ANN, BEN, BAG, Bar, Brk, CARA, CHIME, COLS, Card, Chime, ChoiceRow, Chip, Cross, Eq, Fig, GOLD, Guide, NEVER, OK, QBody, RED, Svg, TICK, Tick, Txt, lin, win } from './kit';

type S = { scene: Scene };
const BY = [220, 340, 460];
const BN = ['Ann', 'Ben', 'Cara'];
const BW = [750, 600, 480];
const QChip: React.FC<{ start: number }> = ({ start }) => (
  <Chip x={1380} y={96} start={start} color={GOLD} size={46}><Tex tex="q=4/5" size={52} color="#fff" /></Chip>
);
const Bars: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <>{BW.map((w, i) => <Bar key={i} y={BY[i]} w={w} color={COLS[i]} name={BN[i]} o={o} />)}</>
);

export const S1Gaps: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g0 = ease(f, L(0, 0.35), 12);
  const g1 = ease(f, L(1, 0.15), 12);
  const g2 = ease(f, L(1, 0.3), 12);
  const to50 = ease(f, L(1, 0.85), 10);
  const hi = win(f, L(3, 0.6), L(3, 0.95));
  return (
    <>
      <Svg>
        <Bars />
        <Guide x={1010} y1={304} y2={760} o={g0} />
        <Guide x={860} y1={424} y2={680} o={g0} />
        <Guide x={740} y1={544} y2={760} o={g0} />
        <Brk x1={860} x2={1010} y={610} dash o={g0} hi={hi} label={<><span style={{ opacity: 1 - to50, position: 'absolute' }}><Tex tex="?" size={56} /></span><span style={{ opacity: to50 }}><Tex tex="50" size={56} /></span></>} />
        <Brk x1={740} x2={860} y={610} o={g1} hi={hi} label={<Tex tex="40" size={56} />} />
        <Brk x1={740} x2={1010} y={710} o={g2} label={<Tex tex="90" size={56} />} />
      </Svg>
      <Eq y={215} tex="90-40=50" start={L(1, 0.5)} />
      <Eq y={290} tex="q\times\text{Ann}=\text{Ben}" start={L(2, 0.25)} color={BEN} />
      <Eq y={360} tex="q\times\text{Ben}=\text{Cara}" start={L(2, 0.6)} color={CARA} />
      <Eq y={430} tex="q\times(\text{Ann}-\text{Ben})" start={L(3, 0.05)} />
      <Eq y={495} tex="=\text{Ben}-\text{Cara}" start={L(3, 0.25)} />
      <Eq y={565} tex="50\times q=40" start={L(3, 0.65)} size={60} />
      <Eq y={670} tex="q=\dfrac{40}{50}=\dfrac45" start={L(4, 0.35)} size={60} color={C.green} />
      <QChip start={L(4, 0.55)} />
    </>
  );
};

export const S1Totals: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cut = ease(f, L(0, 0.15), 14);
  const five = ease(f, L(0, 0.55), 12);
  const nums = ease(f, L(1, 0.05), 12);
  const lab = (t: string, p: [number, number], s: number) => <Txt p={p} t={t} size={48} anchor="start" o={ease(f, s, 10)} />;
  return (
    <>
      <Svg>
        <Bars />
        <g opacity={cut}>
          {[410, 560, 710, 860].map((x) => <line key={x} x1={x} y1={BY[0]} x2={x} y2={BY[0] + 80} stroke="#fff" strokeWidth={6} />)}
        </g>
        <rect x={860} y={BY[0] - 6} width={150} height={92} rx={14} fill="none" stroke={GOLD} strokeWidth={8} opacity={five} />
        <Txt p={[935, BY[0] + 40]} t="50 g" color="#fff" size={40} o={five * (1 - nums)} />
        {[0, 1, 2, 3, 4].map((i) => <Txt key={i} p={[335 + 150 * i, BY[0] + 40]} t="50" color="#fff" size={44} o={nums} />)}
        {lab('250', [1030, BY[0] + 40], L(1, 0.5))}
        {lab('200', [880, BY[1] + 40], L(2, 0.3))}
        {lab('160', [760, BY[2] + 40], L(2, 0.75))}
      </Svg>
      <Eq x={1230} y={225} tex="5\times50=250" start={L(1, 0.45)} />
      <Eq x={1130} y={560} tex="250-50=200" start={L(2, 0.2)} color={BEN} />
      <Eq x={1130} y={650} tex="200-40=160" start={L(2, 0.65)} color={CARA} />
      <QChip start={0} />
    </>
  );
};

export const S1Answer: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const n = 6;
  const X = (i: number) => 300 + 190 * i;
  const H = (i: number) => 360 * Math.pow(0.8, i);
  const showCol = (i: number) => (i === 0 ? 1 : ease(f, L(0, 0.08 + 0.15 * (i - 1)), 12));
  const cols = 1 - ease(f, L(1, 0), 12);
  const p = ease(f, L(1, 0.2), 30);
  const segW = [500, 400, 320];
  const segX = [300, 300 + 500 * p, 300 + 900 * p];
  const segY = [220, 340, 460].map((y) => y + (400 - y) * p);
  const nm = ['Ann', 'Ben', 'Cara'];
  const segO = ease(f, L(1, 0.05), 10);
  const tot = ease(f, L(2, 0.05), 12);
  const end = L(2, 0.85);
  return (
    <>
      <Svg>
        <g opacity={cols}>
          {Array.from({ length: n }, (_, i) => (
            <g key={i} opacity={showCol(i)}>
              <rect x={X(i)} y={680 - H(i)} width={90} height={H(i)} rx={12} fill={BAG} />
              <Txt p={[X(i) + 45, 730]} t={nm[i % 3]} color={COLS[i % 3]} size={36} />
              {i < n - 1 && (
                <g opacity={showCol(i + 1)}>
                  <path d={`M ${X(i) + 45} ${670 - H(i) - 10} Q ${X(i) + 140} ${670 - H(i) - 90} ${X(i + 1) + 45} ${670 - H(i + 1) - 10}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
                  <foreignObject x={X(i) + 45} y={670 - H(i) - 175} width={190} height={110}><div style={{ display: 'flex', justifyContent: 'center' }}><Tex tex="\times 4/5" size={48} /></div></foreignObject>
                </g>
              )}
            </g>
          ))}
          <Txt p={[X(n - 1) + 160, 640]} t="…" size={64} o={showCol(n - 1)} />
        </g>
        {segW.map((w, i) => (
          <g key={i} opacity={segO}>
            <rect x={segX[i]} y={segY[i]} width={w} height={80} rx={14} fill={COLS[i]} />
            <Txt p={[segX[i] - 20, segY[i] + 40]} t={nm[i]} color={COLS[i]} size={46} anchor="end" o={1 - p} />
            <Txt p={[segX[i] + w / 2, segY[i] + 40]} t={['250', '200', '160'][i]} color="#fff" size={46} o={tot} />
          </g>
        ))}
        <g opacity={p}>
          <Brk x1={300} x2={1520} y={365} />
          <Txt p={[910, 315]} t="starting bag" size={48} />
        </g>
      </Svg>
      <Eq x={300} y={560} tex="250+200+160=610" start={L(2, 0.3)} size={84} color={C.green} />
      <Answer x={1640} y={640} value="610" start={L(2, 1)} chime={CHIME} />
      <ChoiceRow x={300} y={740} start={() => L(1, 0.3)} marks={{ 2: [end, 'green'] }} />
      <QChip start={0} />
    </>
  );
};

export const S2Setup: React.FC<S> = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={300} y={130} tex="\text{Ann}=x" start={L(0, 0.35)} size={76} color={ANN} />
      <Eq x={300} y={250} tex="\text{Ben}=xq" start={L(1, 0.15)} size={76} color={BEN} />
      <Eq x={300} y={370} tex="\text{Cara}=xq^2" start={L(1, 0.6)} size={76} color={CARA} />
      <Chip x={300} y={520} start={L(2, 0.05)} color={C.violet}>clue 1</Chip>
      <Eq x={520} y={505} tex="x-xq^2=90" start={L(2, 0.5)} size={76} />
      <Chip x={300} y={650} start={L(3, 0.05)} color={C.violet}>clue 2</Chip>
      <Eq x={520} y={635} tex="xq-xq^2=40" start={L(3, 0.5)} size={76} />
    </>
  );
};

export const S2Divide: React.FC<S> = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 300;
  return (
    <>
      <Eq x={X} y={120} tex="\dfrac{x-xq^2}{xq-xq^2}=\dfrac{90}{40}" start={L(0, 0.1)} out={L(0, 0.3)} size={66} />
      <Eq x={X} y={120} tex="\dfrac{x(1-q^2)}{x(q-q^2)}=\dfrac{90}{40}" start={L(0, 0.3)} out={L(0, 0.5)} size={66} />
      <Eq x={X} y={120} tex="\dfrac{\cancel{x}(1-q^2)}{\cancel{x}(q-q^2)}=\dfrac{90}{40}" start={L(0, 0.5)} out={L(0, 0.72)} size={66} />
      <Eq x={X} y={120} tex="\dfrac{1-q^2}{q-q^2}=\dfrac94" start={L(0, 0.72)} out={L(1, 0.05)} size={66} />
      <Eq x={X} y={120} tex="\dfrac{{\color{#ef4343}(1-q)}(1+q)}{q{\color{#ef4343}(1-q)}}=\dfrac94" start={L(1, 0.15)} out={L(2, 0.5)} size={66} />
      <Eq x={X} y={120} tex="\dfrac{\cancel{(1-q)}\;(1+q)}{q\;\;\cancel{(1-q)}}=\dfrac94" start={L(2, 0.5)} out={L(3, 0.05)} size={66} />
      <Chip x={1330} y={150} start={L(2, 0.05)} color={C.violet}><Tex tex="q\neq1" size={52} color="#fff" /></Chip>
      <Eq x={X} y={120} tex="\dfrac{1+q}{q}=\dfrac94" start={L(3, 0.15)} size={66} />
      <Eq x={X} y={320} tex="4(1+q)=9q" start={L(4, 0.05)} size={66} />
      <Eq x={X} y={410} tex="4+4q=9q" start={L(4, 0.28)} size={66} />
      <Eq x={X} y={500} tex="4=5q" start={L(4, 0.5)} size={66} />
      <Eq x={X} y={620} tex="q=\dfrac45" start={L(4, 0.75)} size={76} color={C.green} />
    </>
  );
};

export const S2Parts: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const N = [25, 20, 16];
  const RY = [400, 490, 580];
  const p = [0, 1, 2].map((i) => ease(f, L(0, 0.45 + 0.1 * i), 40));
  const hi = ease(f, L(1, 0.2), 12);
  return (
    <>
      <Svg>
        {N.map((n, r) =>
          Array.from({ length: n }, (_, j) => (j + 1 <= Math.ceil(n * p[r]) ? <rect key={r + '-' + j} x={260 + 30 * j} y={RY[r]} width={28} height={70} rx={5} fill={COLS[r]} /> : null))
        )}
        {BN.map((nm, r) => <Txt key={r} p={[240, RY[r] + 35]} t={nm} color={COLS[r]} size={44} anchor="end" />)}
        <rect x={260 + 30 * 16 - 4} y={RY[0] - 6} width={30 * 9 + 6} height={82} rx={10} fill="none" stroke={GOLD} strokeWidth={8} opacity={hi} />
      </Svg>
      <Eq x={300} y={100} tex="1:\dfrac45:\dfrac{16}{25}" start={L(0, 0.05)} size={64} />
      <Eq x={300} y={270} tex="\times25\;\Rightarrow\;25:20:16" start={L(0, 0.35)} size={64} color={C.violet} />
      <Eq x={1130} y={430} tex="25\times4/5=20" start={L(0, 0.55)} out={L(1, 0)} size={52} />
      <Eq x={1130} y={560} tex="20\times4/5=16" start={L(0, 0.8)} out={L(1, 0)} size={52} />
      <Eq x={1130} y={250} tex="25-16=9\text{ parts}=90\text{ g}" start={L(1, 0.3)} size={52} />
      <Eq x={1130} y={350} tex="1\text{ part}=10\text{ g}" start={L(1, 0.65)} size={56} />
      <Eq x={1130} y={480} tex="25+20+16=61\text{ parts}" start={L(2, 0.1)} size={56} />
      <Eq x={1130} y={580} tex="61\times10=610\text{ g}" start={L(2, 0.5)} size={60} color={C.green} />
      <div style={{ position: 'absolute', left: 1650, top: 575 }}><Tick s={70} o={ease(f, L(2, 0.7), 10)} /></div>
    </>
  );
};

export const S2When: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const gen = [450, 315, 220];
  return (
    <>
      <Card x={140} y={200} w={760} start={L(0, 0.1)} size={50}>
        <div style={{ fontWeight: 900, color: C.primary }}>Compare the gaps</div>
        <div style={{ fontSize: 42, fontWeight: 800, color: C.muted }}>faster</div>
      </Card>
      <Card x={1020} y={200} w={760} start={L(0, 0.5)} size={50}>
        <div style={{ fontWeight: 900, color: C.violet }}>Algebra</div>
        <div style={{ fontSize: 42, fontWeight: 800, color: C.muted }}>when the gaps are hard to spot</div>
      </Card>
      <Svg>
        <g opacity={ease(f, L(0, 0.2), 14)}>{gen.map((w, i) => <rect key={i} x={170} y={470 + 90 * i} width={w} height={60} rx={12} fill={COLS[i]} />)}</g>
      </Svg>
      <Eq x={1090} y={480} tex="x,\;xq,\;xq^2" start={L(0, 0.6)} size={72} />
    </>
  );
};

const Tok: React.FC<{ x: number; y: number; name: string; val: string; color: string; start: number; grey?: boolean; red?: boolean }> = ({ x, y, name, val, color, start, grey, red }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 230, textAlign: 'center', background: C.card, borderRadius: 24, padding: '10px 0 14px', border: `7px solid ${red ? RED : grey ? C.line : color}`, ...s, opacity: (s.opacity as number) * (grey ? 0.45 : 1) }}>
      <div style={{ fontSize: 36, fontWeight: 900, color }}>{name}</div>
      <Tex tex={val} size={64} color={red ? RED : C.ink} />
      {grey && <div style={{ fontSize: 30, fontWeight: 800, color: C.muted }}>left out</div>}
    </div>
  );
};

export const Traps: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const o = (i: number) => Math.max(0, fadeUpO(f, L(i, 0)) * (1 - ease(f, L(i + 1, 0), 10)));
  const last = ease(f, L(4, 0.0), 8);
  const T = (i: number, name: string, val: string, ci: number, k: number, extra?: { grey?: boolean; red?: boolean }) => (
    <div key={`${i}-${ci}`} style={{ opacity: i === 4 ? 0 : 1 }}><Tok x={170 + 280 * ci} y={300} name={name} val={val} color={COLS[ci]} start={L(i, 0.1 + 0.08 * k)} {...extra} /></div>
  );
  void T; void last;
  const card = (i: number, toks: [string, string, boolean?, boolean?][], eq: string, note?: string, noteAt = 0.8) => (
    <div style={{ opacity: o(i) }}>
      {toks.map((t, ci) => <Tok key={ci} x={170 + 280 * ci} y={290} name={t[0]} val={t[1]} color={COLS[ci]} start={L(i, 0.05 + 0.1 * ci)} grey={t[2]} red={t[3]} />)}
      <Eq x={170} y={520} tex={eq} start={L(i, 0.5)} size={72} color={C.ink} />
      {note && <Eq x={170} y={620} tex={note} start={L(i, noteAt)} size={60} color={RED} />}
    </div>
  );
  return (
    <>
      <ChoiceRow x={170} y={120} start={() => 0} marks={{ 0: [L(0, 0.05), 'red'], 1: [L(1, 0.05), 'red'], 3: [L(2, 0.05), 'red'], 4: [L(3, 0.05), 'red'], 2: [0, 'green'] }}  />
      {card(0, [['Ann', '250', true], ['Ben', '200'], ['Cara', '160']], '200+160=360')}
      {card(1, [['Ann', '250'], ['Ben', '200'], ['Cara', '160', true]], '250+200=450')}
      {card(2, [['Ann', '250'], ['Ben', '200'], ['Cara', '200', false, true]], '250+200+200=650', '200-200=0\\neq40')}
      {card(3, [['Ann', '290'], ['Ben', '240'], ['Cara', '200', false, true]], '290+240+200=730')}
      <div style={{ opacity: ease(f, L(4, 0), 10) }}>
        <Eq x={170} y={290} tex="290\to240\to200" start={L(4, 0.05)} size={72} />
        <Eq x={170} y={400} tex="290-240=50\quad240-200=40" start={L(4, 0.3)} size={60} />
        <div style={{ position: 'absolute', left: 1330, top: 400 }}><Tick s={64} o={ease(f, L(4, 0.35), 10)} /></div>
        <Eq x={170} y={500} tex="\dfrac{240}{290}\approx0.828" start={L(4, 0.55)} size={64} />
        <Eq x={800} y={500} tex="\dfrac{200}{240}\approx0.833" start={L(4, 0.65)} size={64} />
        <Eq x={170} y={690} tex="\text{not equal}" start={L(4, 0.8)} size={60} color={RED} />
        <div style={{ position: 'absolute', left: 520, top: 696 }}><Cross s={64} o={ease(f, L(4, 0.82), 10)} /></div>
      </div>
    </>
  );
};
const fadeUpO = (f: number, s: number) => ease(f, s, 10);

export const Variant: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const marks = { names: L(0, 0.3), forever: L(0, 0.8), frac: L(1, 0.5), gaps: L(2, 0.1), goal: L(3, 0.1) };
  return (
    <>
      <Fig f={f} cx={480} cy={480} names={['Dan', 'Eva', 'Finn']} jug start={L(0, 0.2)} per={55} maxK={3} tags={[{ text: '+250 mL', start: L(2, 0.25), sub: 'more than Finn' }, { text: '+100 mL', start: L(2, 0.6), sub: 'more than Finn' }]} />
      <Card y={112} start={0}><QBody jug m={marks} /></Card>
      <Chip x={860} y={640} start={L(3, 0.3)} color={C.primary} size={50}><Tex tex="\text{jug}=?\text{ mL}" size={56} color="#fff" /></Chip>
    </>
  );
};

export const Try2: React.FC<S> = ({ scene }) => (
  <>
    <Card x={100} y={135} w={1150} start={0}><QBody jug /></Card>
    <Countdown scene={scene} seconds={5} x={1560} y={440} tick={TICK} />
  </>
);

export const VariantSol: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const VW = [720, 480, 320];
  const VN = ['Dan', 'Eva', 'Finn'];
  const to150 = ease(f, L(0, 0.8), 10);
  const pieces = ease(f, L(2, 0.1), 14);
  const lab = (t: string, x: number, i: number, s: number) => <Txt p={[x, BY[i] + 40]} t={t} size={48} anchor="start" o={ease(f, s, 10)} />;
  return (
    <>
      <Svg>
        {VW.map((w, i) => <Bar key={i} y={BY[i]} w={w} color={COLS[i]} name={VN[i]} />)}
        <Guide x={980} y1={304} y2={760} />
        <Guide x={740} y1={424} y2={680} />
        <Guide x={580} y1={544} y2={760} />
        <Brk x1={740} x2={980} y={610} dash label={<><span style={{ opacity: 1 - to150, position: 'absolute' }}><Tex tex="?" size={56} /></span><span style={{ opacity: to150 }}><Tex tex="150" size={56} /></span></>} />
        <Brk x1={580} x2={740} y={610} label={<Tex tex="100" size={56} />} />
        <Brk x1={580} x2={980} y={710} label={<Tex tex="250" size={56} />} />
        <g opacity={pieces}>
          {[500, 740].map((x) => <line key={x} x1={x} y1={BY[0]} x2={x} y2={BY[0] + 80} stroke="#fff" strokeWidth={6} />)}
          {[380, 620, 860].map((x) => <Txt key={x} p={[x, BY[0] + 40]} t="150" color="#fff" size={44} />)}
        </g>
        {lab('450', 1000, 0, L(3, 0.0))}
        {lab('300', 760, 1, L(3, 0.3))}
        {lab('200', 600, 2, L(3, 0.75))}
      </Svg>
      <Eq x={1170} y={200} tex="250-100=150" start={L(0, 0.45)} />
      <Eq x={1170} y={270} tex="150\times q=100" start={L(1, 0.1)} />
      <Eq x={1170} y={360} tex="q=\dfrac{100}{150}=\dfrac23" start={L(1, 0.5)} color={C.green} size={46} />
      <Eq x={1170} y={505} tex="3\times150=450" start={L(2, 0.5)} />
      <Eq x={1170} y={580} tex="450-150=300" start={L(3, 0.1)} color={BEN} />
      <Eq x={1170} y={650} tex="300-100=200" start={L(3, 0.55)} color={CARA} />
      <Eq x={1150} y={725} tex="450+300+200=950\text{ mL}" start={L(4, 0.15)} color={C.green} size={50} />
      <Chime start={L(4, 0.85)} />
    </>
  );
};

export const Recap: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const gen = [700, 490, 343];
  const b = ease(f, 6, 14);
  return (
    <>
      <Svg>
        {gen.map((w, i) => <Bar key={i} y={250 + 150 * i} w={w * b} color={COLS[i]} name={BN[i]} o={b} />)}
      </Svg>
      <Eq x={1000} y={330} tex="\times q" start={L(0, 0.35)} size={64} />
      <Eq x={1000} y={480} tex="\times q" start={L(0, 0.65)} size={64} />
      <Eq x={1200} y={170} tex="q=\dfrac{\text{gap 2}}{\text{gap 1}}" start={L(1, 0.4)} size={64} color={C.violet} />
      <Card x={1200} y={380} w={650} start={L(1, 0.6)} size={38}>gap 1: first to second person</Card>
      <Card x={1200} y={480} w={650} start={L(1, 0.75)} size={38}>gap 2: second to third person</Card>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};
